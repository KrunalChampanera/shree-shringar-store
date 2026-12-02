const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'shree_shringar_jwt_secret_2026';
const JWT_EXPIRY = '30d';
const ADMIN_JWT_EXPIRY = '7d';

function generateToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

function generateAdminToken(username) {
  return jwt.sign(
    { username, role: 'admin', type: 'admin_panel' },
    JWT_SECRET,
    { expiresIn: ADMIN_JWT_EXPIRY }
  );
}

async function protect(req, res, next) {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ error: 'User not found' });
    }
    next();
  } catch {
    return res.status(401).json({ error: 'Not authorized, token invalid' });
  }
}

async function adminProtect(req, res, next) {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Admin login required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type === 'admin_panel' && decoded.role === 'admin') {
      req.admin = { username: decoded.username, role: 'admin' };
      return next();
    }

    if (decoded.id) {
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.role === 'admin') {
        req.admin = { id: String(user._id), username: user.name, role: 'admin' };
        return next();
      }
    }

    return res.status(403).json({ error: 'Admin access required' });
  } catch {
    return res.status(401).json({ error: 'Admin session expired or invalid' });
  }
}

function adminOnly(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ error: 'Admin access required' });
}

module.exports = { generateToken, generateAdminToken, protect, adminProtect, adminOnly };
