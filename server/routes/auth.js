const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const { readJSON, writeJSON } = require('../utils/storage');
const { SECRET } = require('../middleware/auth');

const usersFile = path.join(__dirname, '..', 'data', 'users.json');

router.post('/register-faculty', async (req, res) => {
  const { username, name } = req.body;
  if (!username || !name) return res.status(400).json({ error: 'username and name required' });
  const users = readJSON(usersFile);
  if (users.find(u => u.username === username)) return res.status(409).json({ error: 'username exists' });
  const hashed = await bcrypt.hash('faculty-default', 10);
  const faculty = { id: uuidv4(), username, name, role: 'faculty', password: hashed, active: false };
  users.push(faculty);
  writeJSON(usersFile, users);
  res.json({ ok: true, faculty: { id: faculty.id, username, name } });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const users = readJSON(usersFile);
  const u = users.find(x => x.username === username && x.active !== false);
  if (!u) return res.status(401).json({ error: 'Invalid credentials or inactive account' });
  const ok = await bcrypt.compare(password, u.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: u.id, username: u.username, role: u.role }, SECRET, { expiresIn: '12h' });
  res.json({ token, user: { id: u.id, username: u.username, role: u.role } });
});

// Create class representative account (faculty-only action)
router.post('/create-cr', async (req, res) => {
  const { facultyId, name, className } = req.body;
  if (!facultyId || !name || !className) return res.status(400).json({ error: 'facultyId, name, className required' });
  const users = readJSON(usersFile);
  const faculty = users.find(u => u.id === facultyId && u.role === 'faculty');
  if (!faculty) return res.status(403).json({ error: 'Only faculty can create CR accounts' });
  const uid = 'CR-' + uuidv4().slice(0, 8);
  const defaultPassword = 'cr-' + Math.random().toString(36).slice(2, 8);
  const hashed = await bcrypt.hash(defaultPassword, 10);
  const cr = { id: uid, username: uid, name, role: 'cr', password: hashed, active: true, className };
  users.push(cr);
  writeJSON(usersFile, users);
  res.json({ ok: true, cr: { id: uid, username: uid, name, className, defaultPassword } });
});

// List CR accounts
router.get('/cr-accounts', (req, res) => {
  const users = readJSON(usersFile);
  const crs = users.filter(u => u.role === 'cr');
  res.json({ crs });
});

// Deactivate or delete CR
router.post('/cr/:id/deactivate', (req, res) => {
  const id = req.params.id;
  const users = readJSON(usersFile);
  const idx = users.findIndex(u => u.id === id && u.role === 'cr');
  if (idx === -1) return res.status(404).json({ error: 'CR not found' });
  users[idx].active = false;
  writeJSON(usersFile, users);
  res.json({ ok: true });
});

router.delete('/cr/:id', (req, res) => {
  const id = req.params.id;
  const users = readJSON(usersFile);
  const filtered = users.filter(u => !(u.id === id && u.role === 'cr'));
  writeJSON(usersFile, filtered);
  res.json({ ok: true });
});

module.exports = router;
