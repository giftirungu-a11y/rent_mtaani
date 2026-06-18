const db = require('../config/db');

class Verification {
  static async createCode(userId, type) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    const result = await db.query(
      `INSERT INTO verification_codes (user_id, code_type, code, expires_at) 
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP + INTERVAL '10 minutes') 
       RETURNING id, code, code_type, expires_at`,
      [userId, type, code]
    );
    
    return result.rows[0];
  }

  static async verifyCode(userId, type, code) {
    const result = await db.query(
      `SELECT * FROM verification_codes 
       WHERE user_id = $1 AND code_type = $2 AND code = $3 
       AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP 
       ORDER BY created_at DESC LIMIT 1`,
      [userId, type, code]
    );

    if (result.rows.length === 0) {
      return null;
    }

    // Mark as used
    await db.query('UPDATE verification_codes SET used_at = CURRENT_TIMESTAMP WHERE id = $1', [result.rows[0].id]);
    
    return result.rows[0];
  }

  static async getValidCode(userId, type) {
    const result = await db.query(
      `SELECT * FROM verification_codes 
       WHERE user_id = $1 AND code_type = $2 
       AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP 
       ORDER BY created_at DESC LIMIT 1`,
      [userId, type]
    );
    return result.rows[0];
  }
}

module.exports = Verification;