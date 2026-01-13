const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const { readJSON, writeJSON } = require('../utils/storage');
const { authRequired, requireRole } = require('../middleware/auth');
const createCsvWriter = require('csv-writer').createObjectCsvStringifier;
const fs = require('fs');
const csvParse = require('csv-parse/lib/sync');

const studentsFile = path.join(__dirname, '..', 'data', 'students.json');
const usersFile = path.join(__dirname, '..', 'data', 'users.json');

// Download CSV template
router.get('/template', authRequired, requireRole('faculty'), (req, res) => {
  const header = ['roll', 'name', 'email', 'department', 'className'];
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=students-template.csv');
  res.send(header.join(',') + '\n');
});

// Upload CSV
router.post('/upload', authRequired, requireRole('faculty'), upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'file required' });
  const txt = fs.readFileSync(req.file.path, 'utf8');
  const records = csvParse(txt, { columns: true, skip_empty_lines: true });
  const students = readJSON(studentsFile);
  const users = readJSON(usersFile);
  const results = { added: 0, skipped: [] };
  records.forEach(r => {
    const duplicate = students.find(s => s.roll === r.roll) || users.find(u => u.username === r.email);
    if (duplicate) {
      results.skipped.push({ row: r, reason: 'duplicate' });
      return;
    }
    const s = { id: 'S-' + Date.now() + Math.random().toString(36).slice(2,6), roll: r.roll, name: r.name, email: r.email, department: r.department || null, className: r.className || null };
    students.push(s);
    results.added++;
  });
  writeJSON(studentsFile, students);
  res.json(results);
});

// CRUD students
router.get('/', authRequired, (req, res) => {
  const students = readJSON(studentsFile);
  res.json({ students });
});

router.post('/', authRequired, requireRole('faculty'), (req, res) => {
  const { roll, name, email, department, className } = req.body;
  const students = readJSON(studentsFile);
  if (students.find(s => s.roll === roll || s.email === email)) return res.status(409).json({ error: 'duplicate' });
  const s = { id: 'S-' + Date.now(), roll, name, email, department: department || null, className: className || null };
  students.push(s);
  writeJSON(studentsFile, students);
  res.json({ ok: true, student: s });
});

router.put('/:id', authRequired, requireRole('faculty'), (req, res) => {
  const id = req.params.id;
  const students = readJSON(studentsFile);
  const idx = students.findIndex(s => s.id === id);
  if (idx === -1) return res.status(404).json({ error: 'not found' });
  Object.assign(students[idx], req.body);
  writeJSON(studentsFile, students);
  res.json({ ok: true, student: students[idx] });
});

router.delete('/:id', authRequired, requireRole('faculty'), (req, res) => {
  const id = req.params.id;
  let students = readJSON(studentsFile);
  students = students.filter(s => s.id !== id);
  writeJSON(studentsFile, students);
  res.json({ ok: true });
});

// Assign student as class representative
router.post('/:id/assign-cr', authRequired, requireRole('faculty'), (req, res) => {
  const id = req.params.id;
  const students = readJSON(studentsFile);
  const s = students.find(x => x.id === id);
  if (!s) return res.status(404).json({ error: 'student not found' });
  // create/update a CR user
  const users = readJSON(usersFile);
  // remove existing CR for the class
  users.forEach(u => { if (u.role === 'cr' && u.className === s.className) u.role = 'student'; });
  const uid = 'CR-' + Math.random().toString(36).slice(2,8);
  const defaultPassword = 'cr-' + Math.random().toString(36).slice(2,8);
  const hashed = require('bcrypt').hashSync(defaultPassword, 10);
  const cr = { id: uid, username: uid, name: s.name, role: 'cr', password: hashed, active: true, className: s.className, linkedStudentId: s.id };
  users.push(cr);
  writeJSON(usersFile, users);
  s.role = 'cr';
  writeJSON(studentsFile, students);
  res.json({ ok: true, cr: { id: uid, username: uid, defaultPassword } });
});

module.exports = router;
