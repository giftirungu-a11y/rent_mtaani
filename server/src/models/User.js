const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
  static async findByEmail(email) {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    return result.rows[0];
  }

  static async findByPhone(phone) {
    const result = await db.query('SELECT * FROM users WHERE phone = $1', [phone]);
    return result.rows[0];
  }

  static async findById(id) {
    const result = await db.query('SELECT id, name, email, phone, role, phone_verified, email_verified, created_at FROM users WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async create(userData) {
    const { name, email, phone, password, role } = userData;
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const result = await db.query(
      `INSERT INTO users (name, email, phone, password_hash, role) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, name, email, phone, role, created_at`,
      [name, email.toLowerCase(), phone, passwordHash, role || 'student']
    );
    
    return result.rows[0];
  }

  static async updateVerification(userId, type) {
    const field = type === 'phone' ? 'phone_verified' : 'email_verified';
    const result = await db.query(
      `UPDATE users SET ${field} = TRUE WHERE id = $1 RETURNING id, name, email, phone, role, phone_verified, email_verified`,
      [userId]
    );
    return result.rows[0];
  }

  static async updateProfile(userId, updates) {
    const { name, email, phone } = updates;
    const result = await db.query(
      `UPDATE users SET name = $1, email = $2, phone = $3, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $4 
       RETURNING id, name, email, phone, role`,
      [name, email.toLowerCase(), phone, userId]
    );
    return result.rows[0];
  }

  static async changePassword(userId, newPassword) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);
    
    await db.query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [passwordHash, userId]
    );
    return true;
  }
}

module.exports = User;