const express = require('express');
const pool = require('../db');
const { requireAdmin } = require('../middleware/auth');
const createMapper = require('../utils/mapper');

// Builds the 5 standard CRUD endpoints for one table.
//
// fields: { apiName: { column, json, readOnly } }, described in utils/mapper.js.
// Options:
//   hasSlug      - the table has a slug column, so GET /:id also accepts a slug
//   allowCreate  - add POST / (tables with their own public POST turn this off)
//   publicFilter - SQL condition applied to visitors who are not logged in (e.g. hide drafts)
//   adminOnly    - reading also requires login (inbox tables: quotes, messages)
//   onDelete     - optional function called with the deleted row (quotes use it to remove files)
// Writes (POST, PATCH, DELETE) always require an admin login.
function createCrudRouter({
  table,
  fields,
  extra = {},
  orderBy = 'created_at DESC',
  hasSlug = true,
  allowCreate = true,
  publicFilter = null,
  adminOnly = false,
  onDelete = null,
}) {
  const router = express.Router();

  if (adminOnly) router.use(requireAdmin);

  // Row <-> API conversion (see utils/mapper.js)
  const { toApi, fromApi } = createMapper(fields, extra);

  // Extra WHERE condition for visitors (admins see everything)
  const visibility = (req) => (publicFilter && !req.admin ? ` AND (${publicFilter})` : '');

  // List all rows
  router.get('/', async (req, res) => {
    const result = await pool.query(
      `SELECT * FROM ${table} WHERE true${visibility(req)} ORDER BY ${orderBy}`
    );
    res.json(result.rows.map((row) => toApi(row, Boolean(req.admin))));
  });

  // One row, by id (or by slug when the table has one)
  router.get('/:id', async (req, res) => {
    const match = hasSlug ? '(id::text = $1 OR slug = $1)' : 'id::text = $1';
    const result = await pool.query(
      `SELECT * FROM ${table} WHERE ${match}${visibility(req)}`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(toApi(result.rows[0], Boolean(req.admin)));
  });

  // Create
  if (allowCreate) {
    router.post('/', requireAdmin, async (req, res) => {
      const { columns, values } = fromApi(req.body ?? {});
      if (columns.length === 0) return res.status(400).json({ message: 'Empty body' });
      const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
      const result = await pool.query(
        `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders}) RETURNING *`,
        values
      );
      res.status(201).json(toApi(result.rows[0]));
    });
  }

  // Partial update: only the fields that were sent
  router.patch('/:id', requireAdmin, async (req, res) => {
    const { columns, values } = fromApi(req.body ?? {});
    if (columns.length === 0) return res.status(400).json({ message: 'Nothing to update' });
    const sets = columns.map((col, i) => `${col} = $${i + 1}`).join(', ');
    values.push(req.params.id);
    const result = await pool.query(
      `UPDATE ${table} SET ${sets}, updated_at = now()
       WHERE id::text = $${values.length} RETURNING *`,
      values
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(toApi(result.rows[0]));
  });

  // Delete
  router.delete('/:id', requireAdmin, async (req, res) => {
    const result = await pool.query(`DELETE FROM ${table} WHERE id::text = $1 RETURNING *`, [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ message: 'Not found' });
    res.status(204).end();
    if (onDelete) onDelete(result.rows[0]);
  });

  return router;
}

module.exports = createCrudRouter;
