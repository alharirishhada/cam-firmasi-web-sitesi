const express = require('express');
const multer = require('multer');
const { requireAdmin } = require('../middleware/auth');
const { saveImage, isRealImage, ALLOWED_TYPES } = require('../utils/storage');

const MAX_FILES = 10;
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB per image

// Files are kept in memory only until they are saved (to Cloudinary or disk)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: MAX_FILES },
  fileFilter: (req, file, cb) => {
    // SVG is not accepted: an SVG can contain JavaScript, which is unsafe to serve to the admin
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    const err = new Error('Only JPG, PNG and WebP images are allowed');
    err.status = 400;
    cb(err);
  },
});

const router = express.Router();

// POST /api/uploads  (multipart, field "images")  -> { urls: [...] }
// Used by the admin image picker; the returned URLs are then saved in the product/project.
router.post('/', requireAdmin, upload.array('images', MAX_FILES), async (req, res) => {
  const files = req.files ?? [];
  if (files.length === 0) return res.status(400).json({ message: 'No images received' });
  if (!files.every((file) => isRealImage(file.buffer))) {
    return res.status(400).json({ message: 'File is not a valid image' });
  }

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const urls = [];
  for (const file of files) urls.push(await saveImage(file, baseUrl));
  res.status(201).json({ urls });
});

module.exports = router;
