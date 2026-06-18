const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.PG_HOST,
  port: process.env.PG_PORT,
  database: process.env.PG_DATABASE,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
});

async function hashAllPasswords() {
  try {
    // Get all users with plain text passwords (not starting with $2)
    const result = await pool.query(
      "SELECT id, name, email, password_hash FROM users WHERE password_hash NOT LIKE '$2%' OR password_hash IS NULL"
    );
    
    console.log(`Found ${result.rows.length} users with plain text passwords`);
    
    for (const user of result.rows) {
      if (user.password_hash && !user.password_hash.startsWith('$2')) {
        const hashedPassword = await bcrypt.hash(user.password_hash, 10);
        await pool.query(
          'UPDATE users SET password_hash = $1 WHERE id = $2',
          [hashedPassword, user.id]
        );
        console.log(`✅ Hashed password for: ${user.name} (${user.email})`);
      }
    }
    
    console.log('✅ All passwords have been hashed!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

hashAllPasswords();