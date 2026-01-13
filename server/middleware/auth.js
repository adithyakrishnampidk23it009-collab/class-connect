const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const SECRET = process.env.JWT_SECRET || 'dev-secret';

function authRequired(req, res, next) {
  const h = req.headers.authorization;
  if (!h) return res.status(401).json({ error: 'No token' });
  const token = h.split(' ')[1];
  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    const u = req.user;
    if (!u) return res.status(401).json({ error: 'Unauthorized' });
    if (u.role !== role && u.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    return next();
  };
}

module.exports = { authRequired, requireRole, SECRET };
