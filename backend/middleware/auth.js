const jwt = require('jsonwebtoken');
const pool = require('../db');

const COOKIE_NAME = 'token';
const TOKEN_LIFETIME_HOURS = 8;

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing in .env');
}

// Cookie settings for the login token.
// httpOnly: JavaScript in the browser cannot read it (protects against XSS stealing it).
// In production the frontend and API live on different domains, so the cookie
// must be SameSite=None + Secure (HTTPS only) to be sent with API requests.
const isProduction = process.env.NODE_ENV === 'production';
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  maxAge: TOKEN_LIFETIME_HOURS * 60 * 60 * 1000,
  path: '/',
};

// Creates a signed token that proves who the admin is
function signToken(admin) {
  return jwt.sign({ sub: admin.id, email: admin.email }, process.env.JWT_SECRET, {
    expiresIn: `${TOKEN_LIFETIME_HOURS}h`,
  });
}

// Runs on every request: if a valid token cookie exists, sets req.admin.
// It never blocks the request; requireAdmin decides that.
async function loadAdmin(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next();
  let payload;
  try {
    // Only HS256 is accepted, so a token cannot choose a weaker algorithm (e.g. "none")
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return next(); // expired or forged token: treat the visitor as not logged in
  }
  // The token alone is not enough: the account must still exist.
  // Without this, a deleted admin could keep working until the token expires.
  const result = await pool.query('SELECT id, email FROM admins WHERE id::text = $1', [payload.sub]);
  if (result.rows[0]) req.admin = { id: result.rows[0].id, email: result.rows[0].email };
  next();
}

// Blocks the request with 401 unless an admin is logged in
function requireAdmin(req, res, next) {
  if (!req.admin) return res.status(401).json({ message: 'Login required' });
  next();
}

module.exports = { COOKIE_NAME, cookieOptions, signToken, loadAdmin, requireAdmin };
