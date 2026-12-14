// Where uploaded website images are stored.
//
// - With CLOUDINARY_URL in .env: images go to Cloudinary (cloud storage + CDN).
//   This is required in production, because hosts like Render wipe local files on every deploy.
// - Without it (local development): images are saved in backend/uploads/images
//   and served by this server at /uploads/images/<name>.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const LOCAL_DIR = path.join(__dirname, '..', 'uploads', 'images');
const useCloudinary = Boolean(process.env.CLOUDINARY_URL);

let cloudinary = null;
if (useCloudinary) {
  // The SDK reads CLOUDINARY_URL (cloudinary://key:secret@cloud_name) from the environment
  cloudinary = require('cloudinary').v2;
  cloudinary.config({ secure: true });
} else {
  fs.mkdirSync(LOCAL_DIR, { recursive: true });
}

const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// The type the browser sends can be faked, so we also check the file's first bytes
// ("magic numbers") to make sure it really is a JPG, PNG or WebP image
function isRealImage(buffer) {
  const hex = buffer.subarray(0, 12).toString('hex');
  return (
    hex.startsWith('ffd8ff') ||                                  // JPG
    hex.startsWith('89504e470d0a1a0a') ||                        // PNG
    (hex.startsWith('52494646') && hex.slice(16, 24) === '57454250') // WebP: "RIFF....WEBP"
  );
}

// Saves one image (multer memory file) and returns its public URL
async function saveImage(file, baseUrl) {
  if (useCloudinary) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        // Big photos are scaled down to max 2400px wide on upload to save storage
        { folder: 'vitrea', resource_type: 'image', transformation: [{ width: 2400, crop: 'limit' }] },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });
    return result.secure_url;
  }

  const name = `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`;
  await fs.promises.writeFile(path.join(LOCAL_DIR, name), file.buffer);
  return `${baseUrl}/uploads/images/${name}`;
}

module.exports = { saveImage, isRealImage, LOCAL_DIR, useCloudinary, ALLOWED_TYPES: Object.keys(EXTENSIONS) };
