// Server-side validation helpers.
// The frontend validates too, but anyone can send requests directly to the API,
// so the server must check everything again. Rules match frontend/src/utils/validation.ts.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s()-]{7,20}$/;

// Any value -> trimmed string, cut to a maximum length (protects the database from huge inputs)
function text(value, max = 500) {
  return String(value ?? '').trim().slice(0, max);
}

const isEmail = (value) => EMAIL_RE.test(value);
const isPhone = (value) => PHONE_RE.test(value);

// Number check for "between min and max" (the form sends numbers as strings)
function inRange(value, min, max) {
  const n = Number(value);
  return value !== '' && Number.isFinite(n) && n >= min && n <= max;
}

// Sends 400 with the list of invalid fields, so the frontend can show what is wrong
function validationError(res, errors) {
  return res.status(400).json({ message: 'Invalid form data', errors });
}

module.exports = { text, isEmail, isPhone, inRange, validationError };
