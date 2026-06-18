const db = require('../config/db');

class Property {
  static async create(propertyData) {
    const {
      landlord_id, title, description, price, location, 
      property_type_id, bedrooms, bathrooms, size_sqm,
      availability_status, image_urls
    } = propertyData;

    const result = await db.query(
      `INSERT INTO properties (
        landlord_id, title, description, price, location,
        property_type_id, bedrooms, bathrooms, size_sqm,
        availability_status, image_urls
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        landlord_id, title, description, price, location,
        property_type_id, bedrooms, bathrooms, size_sqm,
        availability_status || 'available', image_urls || []
      ]
    );
    
    return result.rows[0];
  }

  static async findAll(filters = {}) {
    let query = 'SELECT * FROM properties WHERE 1=1';
    const values = [];
    let index = 1;

    if (filters.location) {
      query += ` AND location ILIKE $${index}`;
      values.push(`%${filters.location}%`);
      index++;
    }

    if (filters.minPrice) {
      query += ` AND price >= $${index}`;
      values.push(filters.minPrice);
      index++;
    }

    if (filters.maxPrice) {
      query += ` AND price <= $${index}`;
      values.push(filters.maxPrice);
      index++;
    }

    if (filters.property_type_id) {
      query += ` AND property_type_id = $${index}`;
      values.push(filters.property_type_id);
      index++;
    }

    if (filters.bedrooms) {
      query += ` AND bedrooms >= $${index}`;
      values.push(filters.bedrooms);
      index++;
    }

    query += ` AND availability_status = 'available' ORDER BY created_at DESC`;

    const result = await db.query(query, values);
    return result.rows;
  }

  static async findById(id) {
    const result = await db.query(
      `SELECT p.*, u.name as landlord_name, u.email as landlord_email, u.phone as landlord_phone,
       pt.name as property_type_name
       FROM properties p
       JOIN users u ON p.landlord_id = u.id
       JOIN property_types pt ON p.property_type_id = pt.id
       WHERE p.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findByLandlord(landlordId) {
    const result = await db.query(
      'SELECT * FROM properties WHERE landlord_id = $1 ORDER BY created_at DESC',
      [landlordId]
    );
    return result.rows;
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];
    let index = 1;

    const allowedFields = [
      'title', 'description', 'price', 'location',
      'property_type_id', 'bedrooms', 'bathrooms', 
      'size_sqm', 'availability_status', 'image_urls'
    ];

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        fields.push(`${field} = $${index}`);
        values.push(updates[field]);
        index++;
      }
    }

    if (fields.length === 0) {
      return null;
    }

    values.push(id);
    const result = await db.query(
      `UPDATE properties SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${index} RETURNING *`,
      values
    );
    
    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query('DELETE FROM properties WHERE id = $1 RETURNING id', [id]);
    return result.rows[0];
  }

  static async search(searchTerm) {
    const result = await db.query(
      `SELECT * FROM properties 
       WHERE availability_status = 'available' 
       AND (title ILIKE $1 OR description ILIKE $1 OR location ILIKE $1)
       ORDER BY created_at DESC`,
      [`%${searchTerm}%`]
    );
    return result.rows;
  }
}

module.exports = Property;