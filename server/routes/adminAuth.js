const express = require('express');
const crypto = require('crypto');
const { generateAdminToken, adminProtect } = require('../middleware/auth');

const router = express.Router();

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'krunal';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Krunal123';

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// POST /api/admin/login
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const normalizedUser = String(username).trim().toLowerCase();
  const expectedUser = ADMIN_USERNAME.trim().toLowerCase();

  if (!safeEqual(normalizedUser, expectedUser) || !safeEqual(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Invalid admin username or password' });
  }

  const token = generateAdminToken(ADMIN_USERNAME);
  return res.json({
    admin: { username: ADMIN_USERNAME, role: 'admin' },
    token
  });
});

// GET /api/admin/me
router.get('/me', adminProtect, (req, res) => {
  res.json({ admin: req.admin });
});

// POST /api/admin/logout
router.post('/logout', (_req, res) => {
  res.json({ ok: true });
});

module.exports = router;
