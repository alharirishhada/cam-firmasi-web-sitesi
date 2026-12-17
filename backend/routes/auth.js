const express = require('express');
const bcrypt = require('bcryptjs');
const { rateLimit } = require('express-rate-limit');
const pool = require('../db');
const { COOKIE_NAME, cookieOptions, signToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Brute-force protection: at most 10 login attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: 'Too many login attempts, try again later' },
});

// Used when the email does not exist, so the response takes the same time
// either way and an attacker cannot tell which emails are registered
// It must use the same cost (12 rounds) as real hashes from create-admin.js
const DUMMY_HASH = bcrypt.hashSync('dummy-password', 12);

// POST /api/auth/login  { email, password }
router.post('/login', loginLimiter, async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const result = await pool.query('SELECT id, email, password_hash FROM admins WHERE email = $1', [email]);
  const admin = result.rows[0];
  const valid = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH);

  // Same message for wrong email and wrong password
  if (!admin || !valid) return res.status(401).json({ message: 'Invalid email or password' });

  res.cookie(COOKIE_NAME, signToken(admin), cookieOptions);
  res.json({ id: admin.id, email: admin.email });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  const { maxAge, ...options } = cookieOptions; // clearCookie must not get maxAge
  res.clearCookie(COOKIE_NAME, options);
  res.status(204).end();
});

// GET /api/auth/me  -> who is logged in (the frontend calls this on page load)
router.get('/me', requireAdmin, (req, res) => {
  res.json(req.admin);
});

module.exports = router;
