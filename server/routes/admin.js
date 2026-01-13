const express = require('express');
const router = express.Router();
const path = require('path');
const { readJSON, writeJSON } = require('../utils/storage');
const { authRequired, requireRole } = require('../middleware/auth');

const usersFile = path.join(__dirname, '..', 'data', 'users.json');
const collegesFile = path.join(__dirname, '..', 'data', 'colleges.json');
const deptsFile = path.join(__dirname, '..', 'data', 'departments.json');

// Admin-only: validate (activate) a faculty account
router.post('/validate-faculty', authRequired, requireRole('admin'), (req, res) => {
  const { facultyId } = req.body;
  const users = readJSON(usersFile);
  const u = users.find(x => x.id === facultyId && x.role === 'faculty');
  if (!u) return res.status(404).json({ error: 'Faculty not found' });
  u.active = true;
  writeJSON(usersFile, users);
  res.json({ ok: true });
});

// Add college
router.post('/colleges', authRequired, requireRole('admin'), (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const cols = readJSON(collegesFile);
  if (cols.find(c => c.name === name)) return res.status(409).json({ error: 'exists' });
  cols.push({ id: Date.now(), name });
  writeJSON(collegesFile, cols);
  res.json({ ok: true });
});

// Add department
router.post('/departments', authRequired, requireRole('admin'), (req, res) => {
  const { name, collegeId } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const depts = readJSON(deptsFile);
  depts.push({ id: Date.now(), name, collegeId: collegeId || null });
  writeJSON(deptsFile, depts);
  res.json({ ok: true });
});

module.exports = router;
