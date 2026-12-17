const express = require('express');
const pool = require('../db');
const { requireAdmin } = require('../middleware/auth');
const createMapper = require('../utils/mapper');
const { validationError } = require('../utils/validate');

// Builds GET / and PUT / for a table that holds exactly one row (id = 1),
// such as the website texts or the company settings.
// GET is public; PUT requires an admin login.
// validate (optional): function(body) -> { field: 'error' } for values that must be refused
function createSingletonRouter({ table, fields, validate = null }) {
  const router = express.Router();
  const { toApi, fromApi } = createMapper(fields);

  router.get('/', async (req, res) => {
    const result = await pool.query(`SELECT * FROM ${table} WHERE id = 1`);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(toApi(result.rows[0], Boolean(req.admin)));
  });

  // PUT saves the fields that were sent. The row is created if it does not exist yet
  // (INSERT ... ON CONFLICT = "insert, or update if it is already there").
  router.put('/', requireAdmin, async (req, res) => {
    const errors = validate ? validate(req.body ?? {}) : {};
    if (Object.keys(errors).length) return validationError(res, errors);
    const { columns, values } = fromApi(req.body ?? {});
    if (columns.length === 0) return res.status(400).json({ message: 'Nothing to update' });
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const sets = columns.map((col) => `${col} = EXCLUDED.${col}`).join(', ');
    const result = await pool.query(
      `INSERT INTO ${table} (id, ${columns.join(', ')}) VALUES (1, ${placeholders})
       ON CONFLICT (id) DO UPDATE SET ${sets}, updated_at = now()
       RETURNING *`,
      values
    );
    res.json(toApi(result.rows[0]));
  });

  return router;
}

module.exports = createSingletonRouter;
