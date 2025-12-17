const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, './')));

// Database File Paths
const SUB_FILE = path.join(__dirname, 'submissions.json');
const SPONSOR_FILE = path.join(__dirname, 'sponsorships.json');

// Ensure DB files exist
if (!fs.existsSync(SUB_FILE)) fs.writeFileSync(SUB_FILE, JSON.stringify([]));
if (!fs.existsSync(SPONSOR_FILE)) fs.writeFileSync(SPONSOR_FILE, JSON.stringify([]));

// Routes
app.post('/api/subscribe', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    try {
        const data = JSON.parse(fs.readFileSync(SUB_FILE, 'utf8'));
        data.push({ email, timestamp: new Date().toISOString() });
        fs.writeFileSync(SUB_FILE, JSON.stringify(data, null, 2));
        res.status(200).json({ message: 'Subscribed successfully!' });
    } catch (err) {
        res.status(500).json({ error: 'Failed' });
    }
});

app.post('/api/sponsorship', (req, res) => {
    const { name, org, email, message } = req.body;
    if (!name || !org || !email) return res.status(400).json({ error: 'All fields are required' });

    try {
        const data = JSON.parse(fs.readFileSync(SPONSOR_FILE, 'utf8'));
        data.push({ name, org, email, message, timestamp: new Date().toISOString() });
        fs.writeFileSync(SPONSOR_FILE, JSON.stringify(data, null, 2));
        res.status(200).json({ message: 'Sponsorship application received!' });
    } catch (err) {
        res.status(500).json({ error: 'Submission failed' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
