require('dotenv').config();
const { Pool } = require('pg');

// Pool = a set of ready database connections, reused instead of opening a new one per request
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;