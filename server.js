const express = require('express');
const Database = require('better-sqlite3');
const findDevices = require('local-devices');
const cors = require('cors');
const path = require('path');

const app = express();
const db = new Database('database.sqlite');
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('client'));

// --- Lógica de Base de Datos ---

const getVendor = (mac) => {
    if (!mac) return 'Desconocido';
    const prefix = mac.replace(/:/g, '').substring(0, 6).toUpperCase();
    const row = db.prepare('SELECT mb_brand FROM mac_brands WHERE mb_prefix = ?').get(prefix);
    return row ? row.mb_brand : 'Desconocido';
};

const upsertDevice = (device) => {
    const vendor = getVendor(device.mac);
    const existing = db.prepare('SELECT ld_mac FROM localdevices WHERE ld_mac = ?').get(device.mac);

    if (existing) {
        db.prepare(`
            UPDATE localdevices 
            SET ld_ip = ?, ld_hostname = ?, ld_last_seen = CURRENT_TIMESTAMP, ld_vendor = ?
            WHERE ld_mac = ?
        `).run(device.ip, device.name, vendor, device.mac);
    } else {
        db.prepare(`
            INSERT INTO localdevices (ld_ip, ld_hostname, ld_mac, ld_vendor, ld_first_seen, ld_last_seen)
            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `).run(device.ip, device.name, device.mac, vendor);
    }
};

// --- Endpoints ---

// Obtener todos los dispositivos
app.get('/api/devices', (req, res) => {
    try {
        const devices = db.prepare('SELECT * FROM localdevices ORDER BY ld_last_seen DESC').all();
        res.json(devices);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Realizar escaneo
app.post('/api/scan', async (req, res) => {
    console.log('Iniciando escaneo de red...');
    try {
        const devices = await findDevices();
        console.log(`Escaneo finalizado. Se encontraron ${devices.length} dispositivos.`);
        
        const transaction = db.transaction((devs) => {
            for (const d of devs) upsertDevice(d);
        });
        
        transaction(devices);
        
        res.json({ 
            message: 'Escaneo completado', 
            count: devices.length 
        });
    } catch (error) {
        console.error('Error en el escaneo:', error);
        res.status(500).json({ error: 'Fallo al escanear la red' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
