const db = require('../config/db');

class Inquiry {
  static async create(inquiryData) {
    const { property_id, student_id, message, preferred_contact } = inquiryData;
    
    const result = await db.query(
      `INSERT INTO inquiries (property_id, student_id, message, preferred_contact) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [property_id, student_id, message, preferred_contact || 'email']
    );
    
    return result.rows[0];
  }

  static async findByStudent(studentId) {
    const result = await db.query(
      `SELECT i.*, p.title as property_title, p.location, u.name as landlord_name
       FROM inquiries i
       JOIN properties p ON i.property_id = p.id
       JOIN users u ON p.landlord_id = u.id
       WHERE i.student_id = $1
       ORDER BY i.created_at DESC`,
      [studentId]
    );
    return result.rows;
  }

  static async findByLandlord(landlordId) {
    const result = await db.query(
      `SELECT i.*, p.title as property_title, p.location, s.name as student_name, s.email as student_email, s.phone as student_phone
       FROM inquiries i
       JOIN properties p ON i.property_id = p.id
       JOIN users s ON i.student_id = s.id
       WHERE p.landlord_id = $1
       ORDER BY i.created_at DESC`,
      [landlordId]
    );
    return result.rows;
  }

  static async findById(id) {
    const result = await db.query(
      `SELECT i.*, p.title as property_title, p.location, s.name as student_name, s.email as student_email, s.phone as student_phone
       FROM inquiries i
       JOIN properties p ON i.property_id = p.id
       JOIN users s ON i.student_id = s.id
       WHERE i.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async updateStatus(id, status) {
    const result = await db.query(
      `UPDATE inquiries SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [status, id]
    );
    return result.rows[0];
  }

  static async getStats(studentId) {
    const result = await db.query(
      `SELECT status, COUNT(*) as count FROM inquiries WHERE student_id = $1 GROUP BY status`,
      [studentId]
    );
    return result.rows;
  }
}

module.exports = Inquiry;