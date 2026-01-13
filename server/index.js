const express = require('express');
const bodyParser = require('express').json;
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/students');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(bodyParser());

// Ensure data folder exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/students', studentRoutes);

app.get('/', (req, res) => res.json({ ok: true, msg: 'LearningRN server running' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server running on port', PORT));
