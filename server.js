const express = require('express');
const Database = require('better-sqlite3');
const findDevices = require('local-devices');
const cors = require('cors');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const app = express();
const db = new Database('database.sqlite');
const PORT = process.env.PORT || 3000;

// Asegurar que el PATH incluya rutas de sistema para encontrar 'arp'
process.env.PATH = process.env.PATH + ':/usr/sbin:/sbin:/usr/bin:/bin';

app.use(cors());
app.use(express.json());
app.use(express.static('client'));

// --- Sentencias Preparadas (Optimizadas fuera del loop) ---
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

// --- Lógica de Base de Datos ---

const getVendor = (mac) => {
    if (!mac) return 'Desconocido';
    const prefix = mac.replace(/:/g, '').substring(0, 6).toUpperCase();
    const row = selectBrandStmt.get(prefix);
    return row ? row.mb_brand : 'Desconocido';
};

// --- Utilidades de Red ---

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
    } catch (e) {
        return null;
    }
};

// --- Endpoints ---

app.get('/api/devices', (req, res) => {
    try {
        const devices = db.prepare('SELECT * FROM localdevices ORDER BY ld_last_seen DESC').all();
        res.json(devices);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/scan', async (req, res) => {
    console.log('Iniciando escaneo optimizado...');
    try {
        markAllOfflineStmt.run();

        const ranges = getNetworkRanges();
        let allDevices = [];
        
        // Escaneo secuencial de rangos para no saturar procesos
        for (const range of ranges) {
            try {
                const found = await findDevices({ address: range, timeout: 5 }); 
                allDevices = allDevices.concat(found);
            } catch (e) {
                console.error(`Error en rango ${range}:`, e.message);
            }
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
                    
                    // Si ya tenemos un hostname real y el nuevo es '?', mantenemos el viejo
                    if (existing.ld_hostname && existing.ld_hostname !== '?' && hostnameToUpdate === '?') {
                        hostnameToUpdate = existing.ld_hostname;
                    }
                    
                    updateDeviceStmt.run(d.ip, hostnameToUpdate, vendor, 'online', d.mac);
                } else {
                    const normalizedHost = d.name ? d.name.toLowerCase() : d.name;
                    insertDeviceStmt.run(d.ip, normalizedHost, normalizedHost, '📺', d.mac, vendor, 'nuevo');
                }
            }
        });
        
        transaction(uniqueDevices);
        res.json({ message: 'Escaneo completado', count: uniqueDevices.length });
    } catch (error) {
        res.status(500).json({ error: 'Fallo al escanear' });
    }
});

app.put('/api/devices/:mac', (req, res) => {
    const { mac } = req.params;
    const { ld_ip, ld_hostname, ld_name, ld_vendor, ld_model, ld_status, ld_group, ld_icon } = req.body;
    try {
        db.prepare(`
            UPDATE localdevices 
            SET ld_ip = ?, ld_hostname = ?, ld_name = ?, ld_vendor = ?, ld_model = ?, ld_status = ?, ld_group = ?, ld_icon = ?
            WHERE ld_mac = ?
        `).run(ld_ip, ld_hostname, ld_name, ld_vendor, ld_model, ld_status, ld_group, ld_icon, mac);
        res.json({ message: 'Actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/devices/:mac', (req, res) => {
    try {
        db.prepare('DELETE FROM localdevices WHERE ld_mac = ?').run(req.params.mac);
        res.json({ message: 'Eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Ejecutar Nmap sobre un dispositivo
app.post('/api/nmap', (req, res) => {
    const { ip } = req.body;
    if (!ip) return res.status(400).json({ error: 'IP requerida' });

    console.log(`Ejecutando Nmap sobre ${ip}...`);
    try {
        // Ejecutamos nmap -T4 (rápido) para escanear puertos comunes
        const result = execSync(`nmap -T4 ${ip}`).toString();
        res.json({ output: result });
    } catch (error) {
        console.error('Error al ejecutar Nmap:', error.message);
        res.status(500).json({ error: 'Fallo al ejecutar Nmap. Asegúrate de que esté instalado.' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor optimizado en http://localhost:${PORT}`);
});
