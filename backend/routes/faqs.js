const express = require('express');
const pool = require('../db');

const router = express.Router();

// GET /api/faqs  -> public list of questions, in display order
// (the admin panel has no FAQ editor, so only reading is needed)
router.get('/', async (req, res) => {
  const result = await pool.query('SELECT id, grp, question, answer FROM faqs ORDER BY sort_order');
  res.json(
    result.rows.map((row) => ({
      id: row.id,
      group: row.grp, // "group" is a reserved word in SQL, so the column is called grp
      question: row.question,
      answer: row.answer,
    }))
  );
});

module.exports = router;
