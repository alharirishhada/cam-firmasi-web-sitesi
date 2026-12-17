const express = require('express');
const { rateLimit } = require('express-rate-limit');
const pool = require('../db');
const createCrudRouter = require('./crud');
const { text, isEmail, isPhone, validationError } = require('../utils/validate');
const { notifyNewMessage } = require('../utils/notify');

const FIELDS = {
  name:    { column: 'name', readOnly: true },
  email:   { column: 'email', readOnly: true },
  phone:   { column: 'phone', readOnly: true },
  subject: { column: 'subject', readOnly: true },
  message: { column: 'message', readOnly: true },
  status:  { column: 'status' },               // the only field the admin can change
};

const router = express.Router();

// Spam protection: at most 5 messages per 10 minutes from one IP
const submitLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  message: { message: 'Too many messages, try again later' },
});

// POST /api/messages  -> public contact form
router.post('/', submitLimiter, async (req, res) => {
  const body = req.body ?? {};
  const input = {
    name: text(body.name, 120),
    email: text(body.email, 200).toLowerCase(),
    phone: text(body.phone, 30),
    subject: text(body.subject, 120),
    message: text(body.message, 5000),
  };

  const errors = {};
  if (!input.name) errors.name = 'required';
  if (!isEmail(input.email)) errors.email = 'email';
  if (input.phone && !isPhone(input.phone)) errors.phone = 'phone';
  if (!input.subject) errors.subject = 'required';
  if (input.message.length < 10) errors.message = 'minLength';
  if (Object.keys(errors).length) return validationError(res, errors);

  // status is not taken from the visitor: every new message starts as 'unread'
  const result = await pool.query(
    `INSERT INTO messages (name, email, phone, subject, message)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [input.name, input.email, input.phone, input.subject, input.message]
  );
  const m = result.rows[0];
  notifyNewMessage(m); // background email to the admin
  res.status(201).json({
    id: m.id, name: m.name, email: m.email, phone: m.phone, subject: m.subject,
    message: m.message, status: m.status, createdAt: m.created_at, updatedAt: m.updated_at,
  });
});

// Admin inbox: list, read, change status, delete (login required for all of them)
router.use(
  createCrudRouter({
    table: 'messages',
    fields: FIELDS,
    hasSlug: false,
    allowCreate: false,
    adminOnly: true,
  })
);

module.exports = router;
