const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { rateLimit } = require('express-rate-limit');
const pool = require('../db');
const createCrudRouter = require('./crud');
const { requireAdmin } = require('../middleware/auth');
const { text, isEmail, isPhone, inRange, validationError } = require('../utils/validate');
const { notifyNewQuote } = require('../utils/notify');

// ---------- File upload settings (same limits as the frontend FileDropzone) ----------
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'quotes');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const EXTENSIONS = ['.pdf', '.dwg', '.dxf', '.jpg', '.jpeg', '.png', '.webp'];

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // Never use the visitor's file name on disk: a random name avoids collisions
    // and tricks like "../../server.js"
    filename: (req, file, cb) => {
      cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
    },
  }),
  limits: { fileSize: MAX_SIZE, files: MAX_FILES, fields: 5, fieldSize: 200 * 1024 },
  fileFilter: (req, file, cb) => {
    if (EXTENSIONS.includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
    const err = new Error(`Unsupported file type: ${file.originalname}`);
    err.status = 400;
    cb(err);
  },
});

// Browsers send file names as UTF-8 but multer reads them as latin1; fix Arabic/Turkish names
const fileName = (file) => Buffer.from(file.originalname, 'latin1').toString('utf8');

// Removes uploaded files (used when the form is invalid or a quote is deleted)
function removeFiles(names) {
  for (const name of names) {
    fs.unlink(path.join(UPLOAD_DIR, path.basename(name)), () => {});
  }
}

// ---------- Form data ----------
// Only these text fields are kept from the payload, each with a maximum length
const TEXT_FIELDS = {
  glassType: 100, thickness: 50, color: 50, finish: 50, edge: 50,
  width: 10, height: 10, quantity: 10, installation: 20, city: 100, timeline: 100,
  notes: 3000, name: 120, company: 120, email: 200, phone: 30, contactMethod: 20,
};
const INSTALLATION = ['supply', 'install', 'survey'];
const CONTACT_METHODS = ['email', 'phone', 'whatsapp'];

// Cleans the items the visitor added from the catalog ("quote list")
function cleanItems(items) {
  if (!Array.isArray(items)) return [];
  return items.slice(0, 50).map((item) => {
    const image = text(item?.image, 1000);
    return {
      id: text(item?.id, 100),
      kind: item?.kind === 'accessory' ? 'accessory' : 'product',
      slug: text(item?.slug, 200),
      name: { en: text(item?.name?.en, 200), tr: text(item?.name?.tr, 200), ar: text(item?.name?.ar, 200) },
      image: image.startsWith('data:') ? '' : image, // skip inline images, they can be huge
      quantity: inRange(item?.quantity, 1, 9999) ? Number(item.quantity) : 1,
      note: text(item?.note, 500),
    };
  });
}

// Returns { data, errors } from the raw payload; rules match the frontend QuoteWizard
function readPayload(raw) {
  let payload;
  try {
    payload = JSON.parse(raw ?? '');
  } catch {
    return { errors: { payload: 'invalid' } };
  }

  const data = {};
  for (const [key, max] of Object.entries(TEXT_FIELDS)) data[key] = text(payload?.[key], max);
  data.email = data.email.toLowerCase();
  data.items = cleanItems(payload?.items);

  const errors = {};
  for (const key of ['glassType', 'thickness', 'color', 'finish', 'edge', 'name']) {
    if (!data[key]) errors[key] = 'required';
  }
  if (!inRange(data.width, 100, 6000)) errors.width = 'invalid';
  if (!inRange(data.height, 100, 6000)) errors.height = 'invalid';
  if (!inRange(data.quantity, 1, 9999) || !Number.isInteger(Number(data.quantity))) errors.quantity = 'invalid';
  if (!INSTALLATION.includes(data.installation)) errors.installation = 'required';
  if (data.installation && data.installation !== 'supply' && !data.city) errors.city = 'required';
  if (!isEmail(data.email)) errors.email = 'email';
  if (!isPhone(data.phone)) errors.phone = 'phone';
  if (!CONTACT_METHODS.includes(data.contactMethod)) data.contactMethod = 'email';

  return { data, errors };
}

const router = express.Router();

// Spam protection: at most 5 quote requests per 10 minutes from one IP
const submitLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  message: { message: 'Too many requests, try again later' },
});

// POST /api/quotes  -> public quote form (multipart: "payload" JSON + "attachments" files)
router.post('/', submitLimiter, upload.array('attachments', MAX_FILES), async (req, res) => {
  const files = req.files ?? [];
  const { data, errors } = readPayload(req.body?.payload);
  if (Object.keys(errors).length) {
    removeFiles(files.map((f) => f.filename));
    return validationError(res, errors);
  }

  // File details are taken from the real upload, not from what the browser claims
  data.attachments = files.map((f) => ({
    name: fileName(f),
    size: f.size,
    type: f.mimetype,
    file: f.filename, // stored name on disk, used for the admin download link
  }));

  try {
    // Reference like VQ-2026-0001; the sequence guarantees no two quotes get the same number
    const seq = await pool.query(`SELECT nextval('quote_ref_seq') AS n`);
    const reference = `VQ-${new Date().getFullYear()}-${String(seq.rows[0].n).padStart(4, '0')}`;

    const result = await pool.query(
      `INSERT INTO quotes (reference, data) VALUES ($1, $2) RETURNING *`,
      [reference, JSON.stringify(data)]
    );
    const q = result.rows[0];
    // Email the admin in the background: the visitor does not wait for it
    notifyNewQuote(q);
    res.status(201).json({
      id: q.id, reference: q.reference, status: q.status, data: q.data,
      internalNote: q.internal_note, createdAt: q.created_at, updatedAt: q.updated_at,
    });
  } catch (err) {
    removeFiles(files.map((f) => f.filename)); // do not keep files of a quote that was not saved
    throw err;
  }
});

// GET /api/quotes/:id/attachments/:file  -> admin downloads a customer file
router.get('/:id/attachments/:file', requireAdmin, async (req, res) => {
  const result = await pool.query('SELECT data FROM quotes WHERE id::text = $1', [req.params.id]);
  const attachment = result.rows[0]?.data?.attachments?.find((a) => a.file === req.params.file);
  // Only files listed in this quote can be downloaded (no access to other files on disk)
  if (!attachment) return res.status(404).json({ message: 'Not found' });
  res.download(path.join(UPLOAD_DIR, path.basename(attachment.file)), attachment.name);
});

// Admin inbox: list, read, change status / internal note, delete
router.use(
  createCrudRouter({
    table: 'quotes',
    fields: {
      reference:    { column: 'reference', readOnly: true },
      status:       { column: 'status' },
      data:         { column: 'data', json: true, readOnly: true },
      internalNote: { column: 'internal_note' },
    },
    hasSlug: false,
    allowCreate: false,
    adminOnly: true,
    onDelete: (row) => removeFiles((row.data?.attachments ?? []).map((a) => a.file).filter(Boolean)),
  })
);

module.exports = router;
