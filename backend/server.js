const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const pool = require('./db');
const { loadAdmin } = require('./middleware/auth');
const { LOCAL_DIR } = require('./utils/storage');

const app = express();
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Do not announce "X-Powered-By: Express" to attackers
app.disable('x-powered-by');

// In production the app runs behind the host's proxy (Render/Railway);
// this makes req.ip the visitor's real IP, which the rate limiters rely on
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

// Allow only our frontend; credentials: true is required because apiClient sends credentials: 'include'
app.use(cors({ origin: CLIENT_URL, credentials: true }));

// CSRF protection: CORS only stops other websites from READING our answers, not from
// SENDING a form (e.g. an image upload) with the admin's cookie. Browsers add an Origin
// header to such requests, so any write coming from another website is refused.
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || !origin || origin === CLIENT_URL) return next();
  res.status(403).json({ message: 'Request from another website is not allowed' });
});
app.use(express.json()); // parse JSON request bodies
app.use(cookieParser());  // read cookies (the login token lives in one)
app.use(loadAdmin);       // sets req.admin when a valid login token is present

// The API has no web page: point visitors of the root URL to the website and the API base
app.get('/', (req, res) => {
  res.json({
    message: 'This is the API server. The website runs on the frontend address.',
    website: CLIENT_URL,
    api: '/api',
  });
});

// health check: confirms the server and database are running
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ status: 'ok', time: result.rows[0].now });
  } catch (err) {
    console.error('Health check failed:', err.message);
    // The real error stays in the server log: it can contain database details
    res.status(500).json({ status: 'error', message: 'Database unavailable' });
  }
});

// Locally stored website images (only used when Cloudinary is not configured).
// Only the images folder is public: quote attachments stay private.
// nosniff: the browser must trust the file type we send and never guess another one.
app.use('/uploads/images', express.static(LOCAL_DIR, {
  setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
}));

// ---- API routes ----
app.use('/api/products', require('./routes/products'));
app.use('/api/accessories', require('./routes/accessories'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/services', require('./routes/services'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/content', require('./routes/content'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/faqs', require('./routes/faqs'));
app.use('/api/quotes', require('./routes/quotes'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/uploads', require('./routes/uploads'));

// Unknown API paths get JSON instead of Express's HTML page
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// ---- Error handler (must come after the routes) ----
// Express 5 forwards errors thrown in async handlers here automatically.
// Known Postgres error codes become clear 4xx responses instead of a generic 500.
const PG_ERRORS = {
  '23505': [409, 'Already exists (duplicate value)'],
  '23503': [409, 'Related record is missing or still in use'],
  '23514': [400, 'Invalid value'],
  '23502': [400, 'Missing required field'],
  '22P02': [400, 'Invalid data format'],
};

// Upload problems (file too large, too many files...) are the visitor's mistake: 400
const UPLOAD_ERRORS = {
  LIMIT_FILE_SIZE: 'File is too large (max 10 MB)',
  LIMIT_FILE_COUNT: 'Too many files (max 5)',
  LIMIT_UNEXPECTED_FILE: 'Unexpected file field',
};

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: UPLOAD_ERRORS[err.code] || 'Upload error' });
  }
  // Errors we created on purpose (status set), or invalid JSON in the request body
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: err.expose === false ? 'Bad request' : err.message });
  }
  const known = PG_ERRORS[err.code];
  if (known) {
    // Only key-related details are safe to show; others (e.g. CHECK) would expose the whole row
    const detail = err.code === '23505' || err.code === '23503' ? err.detail : err.constraint;
    return res.status(known[0]).json({ message: known[1], detail });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5000;
// Express 5 passes listen errors (e.g. port already in use) to this callback instead of throwing
app.listen(PORT, (err) => {
  if (err) {
    console.error(`Could not start server on port ${PORT}: ${err.message}`);
    process.exit(1);
  }
  console.log(`Server running at http://localhost:${PORT}`);
});