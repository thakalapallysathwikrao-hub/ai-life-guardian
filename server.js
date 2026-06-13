const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database Path setup
const dbPath = path.join(__dirname, 'guardian.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Database connection failed: ', err.message);
    } else {
        console.log('Connected to SQLite Database: guardian.db');
    }
});

// Create evidence logs folder if missing
const evidenceFolder = path.join(__dirname, 'evidence_logs');
if (!fs.existsSync(evidenceFolder)) {
    fs.mkdirSync(evidenceFolder);
}

// Database tables initialization
db.serialize(() => {
    // 1. Settings Table
    db.run(`
        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY,
            contact_email TEXT,
            contact_phone TEXT,
            security_pin TEXT,
            sensitivity TEXT
        )
    `, (err) => {
        if (err) console.error('Failed to create settings table: ', err.message);
    });

    // Seed default settings row
    db.run(`
        INSERT OR IGNORE INTO settings (id, contact_email, contact_phone, security_pin, sensitivity)
        VALUES (1, 'guardian.responder@safety.net', '+1 (555) 019-2831', '1234', 'medium')
    `);

    // 2. Incident logs Table
    db.run(`
        CREATE TABLE IF NOT EXISTS incidents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            type TEXT,
            max_gforce REAL,
            max_decibel INTEGER,
            latitude REAL,
            longitude REAL,
            evidence_logs TEXT
        )
    `, (err) => {
        if (err) console.error('Failed to create incidents table: ', err.message);
    });
});

// REST API ENDPOINTS

// 1. GET settings profiles
app.get('/api/settings', (req, res) => {
    db.get('SELECT * FROM settings WHERE id = 1', [], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(row || { contact_email: '', contact_phone: '', security_pin: '1234', sensitivity: 'medium' });
    });
});

// 2. POST updates settings profiles
app.post('/api/settings', (req, res) => {
    const { contact_email, contact_phone, security_pin, sensitivity } = req.body;
    
    db.run(`
        UPDATE settings 
        SET contact_email = ?, contact_phone = ?, security_pin = ?, sensitivity = ?
        WHERE id = 1
    `, [contact_email, contact_phone, security_pin, sensitivity], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Settings saved successfully' });
    });
});

// 3. GET historical incident records
app.get('/api/incidents', (req, res) => {
    db.all('SELECT * FROM incidents ORDER BY id DESC', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// 4. POST archives a new emergency incident
app.post('/api/incidents', (req, res) => {
    const { timestamp, type, max_gforce, max_decibel, latitude, longitude, evidence_logs } = req.body;
    
    db.run(`
        INSERT INTO incidents (timestamp, type, max_gforce, max_decibel, latitude, longitude, evidence_logs)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [timestamp, type, max_gforce, max_decibel, latitude, longitude, evidence_logs], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        const incidentId = this.lastID;
        
        // Backup writing on server side evidence logs folder
        const logFileName = `incident_${incidentId}_${type.replace(/\s+/g, '_').toLowerCase()}.txt`;
        const logFilePath = path.join(evidenceFolder, logFileName);
        const logContent = `
========================================
AI LIFE GUARDIAN EMERGENCY DISPATCH LOG
========================================
Incident ID: ${incidentId}
Timestamp: ${timestamp}
Incident Type: ${type}
Maximum Kinematics Load: ${max_gforce} G
Acoustic Wave Peak: ${max_decibel} dB
Location Coordinate: Lat ${latitude}, Lng ${longitude}

----------------------------------------
SYSTEM CHRONOLOGY & EVOLUTIONS:
----------------------------------------
${evidence_logs}
========================================
`;
        fs.writeFile(logFilePath, logContent, (err) => {
            if (err) console.error('Failed to write backup evidence text log: ', err.message);
        });

        res.json({ message: 'Incident archived and dispatched successfully', incidentId: incidentId });
    });
});

// 5. POST securely validates cancellation PIN code
app.post('/api/verify-pin', (req, res) => {
    const { pin } = req.body;
    
    db.get('SELECT security_pin FROM settings WHERE id = 1', [], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        const valid = row && row.security_pin === pin;
        res.json({ valid: valid });
    });
});

// Default catch-all routes to serve HTML
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`AI Life Guardian server running at http://localhost:${PORT}`);
    console.log(`==================================================`);
});
