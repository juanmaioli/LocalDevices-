const express = require('express');
const https = require('https');
const { Database } = require('bun:sqlite');
const findDevices = require('local-devices');
const cors = require('cors');
const path = require('path');
const os = require('os');
const fs = require('fs');
const { execSync } = require('child_process');

const app = express();
const dataDir = path.join(__dirname, 'data');
const certsDir = path.join(__dirname, 'certs');

console.log('-------------------------------------------');
console.log('🚀 INICIANDO LOCALDEVICES v1.8.0');
console.log('📂 RUTA DB:', path.join(dataDir, 'database.sqlite'));
console.log('-------------------------------------------');

// Asegurar que la carpeta de datos exista
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const DB_PATH = process.env.DATABASE_URL || path.join(dataDir, 'database.sqlite');
const db = new Database(DB_PATH);
const PORT = process.env.PORT || 8082;

// --- Configuración de SSL/HTTPS ---
let server;
const certPath = path.join(certsDir, 'apache.crt');
const keyPath = path.join(certsDir, 'apache.key');

if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    const options = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath)
    };
    server = https.createServer(options, app);
    console.log('🔐 SSL Detectado: Iniciando en modo HTTPS');
} else {
    server = app;
    console.log('⚠️ SSL No detectado: Iniciando en modo HTTP');
}

// --- Inicialización de Base de Datos ---
db.exec(`
  CREATE TABLE IF NOT EXISTS localdevices (
    ld_id INTEGER PRIMARY KEY AUTOINCREMENT,
    ld_ip TEXT NOT NULL,
    ld_hostname TEXT,
    ld_name TEXT,
    ld_mac TEXT UNIQUE,
    ld_status TEXT,
    ld_icon TEXT,
    ld_group INTEGER,
    ld_vendor TEXT,
    ld_model TEXT,
    ld_first_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
    ld_last_seen DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS mac_brands (
    mb_prefix TEXT PRIMARY KEY,
    mb_brand TEXT NOT NULL
  );
`);

process.env.PATH = process.env.PATH + ':/usr/sbin:/sbin:/usr/bin:/bin';

app.use(cors());
app.use(express.json());
app.use(express.static('client'));

// --- Sentencias Preparadas ---
const selectBrandStmt = db.prepare('SELECT mb_brand FROM mac_brands WHERE mb_prefix = ?');
const selectDeviceStmt = db.prepare('SELECT ld_mac, ld_hostname FROM localdevices WHERE ld_mac = ?');
const updateDeviceStmt = db.prepare(`
    UPDATE localdevices 
    SET ld_ip = ?, ld_hostname = ?, ld_last_seen = CURRENT_TIMESTAMP, ld_vendor = ?, ld_status = ?
    WHERE ld_mac = ?
`);
const insertDeviceStmt = db.prepare(`
    INSERT INTO localdevices (ld_ip, ld_hostname, ld_name, ld_icon, ld_mac, ld_vendor, ld_status, ld_first_seen, ld_last_seen)
    VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
`);
const markAllOfflineStmt = db.prepare("UPDATE localdevices SET ld_status = 'offline'");

const getVendor = (mac) => {
    if (!mac) return 'Desconocido';
    const prefix = mac.replace(/:/g, '').substring(0, 6).toUpperCase();
    const row = selectBrandStmt.get(prefix);
    return row ? row.mb_brand : 'Desconocido';
};

const getNetworkRanges = () => {
    const interfaces = os.networkInterfaces();
    const ranges = [];
    const virtualPrefixes = ['docker', 'veth', 'br-', 'lo', 'vboxnet', 'vmnet'];

    for (const name in interfaces) {
        if (virtualPrefixes.some(prefix => name.startsWith(prefix))) continue;
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                const parts = iface.address.split('.');
                parts[3] = '0/24'; 
                ranges.push(parts.join('.'));
            }
        }
    }
    return [...new Set(ranges)];
};

const getGatewayForced = () => {
    try {
        const routeOut = execSync('ip route show default').toString();
        const gwIpMatch = routeOut.match(/default via ([\d.]+)/);
        if (!gwIpMatch) return null;
        const ip = gwIpMatch[1];
        try { execSync(`ping -c 1 -W 1 ${ip}`); } catch(e) {}
        const neighOut = execSync(`ip neighbor show ${ip}`).toString();
        const macMatch = neighOut.match(/lladdr ([:a-fA-F\d]+)/);
        if (!macMatch) return { ip, mac: null, name: 'Gateway (Router)' };
        return { ip, mac: macMatch[1], name: 'Gateway (Router)' };
    } catch (e) { return null; }
};

app.get('/api/devices', (req, res) => {
    try {
        const devices = db.prepare('SELECT * FROM localdevices ORDER BY ld_last_seen DESC').all();
        res.json(devices);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/scan', async (req, res) => {
    try {
        markAllOfflineStmt.run();
        const ranges = getNetworkRanges();
        let allDevices = [];
        for (const range of ranges) {
            try {
                const found = await findDevices({ address: range, timeout: 5 }); 
                allDevices = allDevices.concat(found);
            } catch (e) {}
        }
        const forcedGw = getGatewayForced();
        if (forcedGw && forcedGw.mac) {
            if (!allDevices.some(d => d.mac && d.mac.toLowerCase() === forcedGw.mac.toLowerCase())) {
                allDevices.push(forcedGw);
            }
        }
        const uniqueDevices = Array.from(new Map(allDevices.filter(d => d.mac).map(d => [d.mac.toLowerCase(), d])).values());
        const transaction = db.transaction((devs) => {
            for (const d of devs) {
                const vendor = getVendor(d.mac);
                const existing = selectDeviceStmt.get(d.mac);
                if (existing) {
                    let hostnameToUpdate = d.name ? d.name.toLowerCase() : d.name;
                    if (existing.ld_hostname && existing.ld_hostname !== '?' && hostnameToUpdate === '?') {
                        hostnameToUpdate = existing.ld_hostname;
                    }
                    updateDeviceStmt.run(d.ip, hostnameToUpdate ?? null, vendor, 'online', d.mac);
                } else {
                    const normalizedHost = d.name ? d.name.toLowerCase() : null;
                    insertDeviceStmt.run(d.ip, normalizedHost, normalizedHost, '📺', d.mac, vendor, 'nuevo');
                }
            }
        });
        transaction(uniqueDevices);
        res.json({ message: 'Escaneo completado', count: uniqueDevices.length });
    } catch (error) { res.status(500).json({ error: 'Fallo al escanear' }); }
});

app.post('/api/nmap', (req, res) => {
    const { ip } = req.body;
    if (!ip) return res.status(400).json({ error: 'IP requerida' });
    try {
        const result = execSync(`nmap -T4 ${ip}`).toString();
        res.json({ output: result });
    } catch (error) { res.status(500).json({ error: 'Fallo al ejecutar Nmap' }); }
});

app.put('/api/devices/:mac', (req, res) => {
    const { mac } = req.params;
    const { ld_ip, ld_hostname, ld_name, ld_vendor, ld_model, ld_status, ld_group, ld_icon } = req.body;
    try {
        db.prepare(`
            UPDATE localdevices 
            SET ld_ip = ?, ld_hostname = ?, ld_name = ?, ld_vendor = ?, ld_model = ?, ld_status = ?, ld_group = ?, ld_icon = ?
            WHERE ld_mac = ?
        `).run(
            ld_ip ?? null,
            ld_hostname ?? null,
            ld_name ?? null,
            ld_vendor ?? null,
            ld_model ?? null,
            ld_status ?? null,
            ld_group ?? null,
            ld_icon ?? null,
            mac
        );
        res.json({ message: 'Actualizado' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/devices/:mac', (req, res) => {
    try {
        db.prepare('DELETE FROM localdevices WHERE ld_mac = ?').run(req.params.mac);
        res.json({ message: 'Eliminado' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

process.on('uncaughtException', (err) => {
    console.error('💥 ERROR NO CONTROLADO:', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 PROMESA RECHAZADA NO CONTROLADA:', reason);
});

process.on('exit', (code) => {
    console.log(`🛑 EL PROCESO ESTÁ SALIENDO CON CÓDIGO: ${code}`);
});

server.listen(PORT, () => {
    const protocol = (typeof https !== 'undefined' && server instanceof https.Server) ? 'https' : 'http';
    const host = protocol === 'https' ? 'drawers.docker' : 'localhost';
    console.log(`🚀 Servidor optimizado en ${protocol}://${host}:${PORT}`);
});
