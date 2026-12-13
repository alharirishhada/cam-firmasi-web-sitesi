// Creates an admin account, or changes the password if the email already exists.
// Usage: npm run create-admin -- admin@example.com "a-strong-password"
const bcrypt = require('bcryptjs');
const pool = require('../db');

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password) {
    console.error('Usage: npm run create-admin -- <email> <password>');
    process.exitCode = 1;
    return;
  }
  if (password.length < 10) {
    console.error('Password must be at least 10 characters');
    process.exitCode = 1;
    return;
  }

  // bcrypt hashes the password with a random salt; 12 rounds makes guessing slow
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO admins (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [email.trim().toLowerCase(), hash]
  );
  console.log(`Admin saved: ${email.trim().toLowerCase()}`);
}

main()
  .catch((err) => {
    console.error('Error:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
