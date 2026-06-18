const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.PG_HOST,
  port: process.env.PG_PORT,
  database: process.env.PG_DATABASE,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
});

// REGULAR LOGIN - BLOCKS ADMIN
const login = async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, role, password_hash FROM users WHERE email = $1 OR phone = $1',
      [email]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    const user = result.rows[0];
    
    // ⛔ BLOCK ADMIN FROM REGULAR LOGIN
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Admins must use admin portal' });
    }
    
    let isValid = false;
    const isHashed = user.password_hash && user.password_hash.startsWith('$2');
    
    if (isHashed) {
      isValid = await bcrypt.compare(password, user.password_hash);
    } else {
      isValid = (password === user.password_hash);
      if (isValid && user.password_hash) {
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
          'UPDATE users SET password_hash = $1 WHERE id = $2',
          [hashedPassword, user.id]
        );
      }
    }
    
    if (isValid) {
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '7d' }
      );
      
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.created_at,
        token
      });
    } else {
      res.status(401).json({ message: 'Wrong password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ADMIN LOGIN - SEPARATE ENDPOINT
const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, role, password_hash FROM users WHERE email = $1 AND role = $2',
      [email, 'admin']
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Admin not found' });
    }
    
    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);
    
    if (!isValid) {
      return res.status(401).json({ message: 'Wrong password' });
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// SIGNUP - PREVENTS ADMIN CREATION
const signup = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    
    // ⛔ BLOCK SIGNUP AS ADMIN
    if (role === 'admin') {
      return res.status(403).json({ message: 'Cannot create admin account' });
    }
    
    const checkUser = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR phone = $2',
      [email, phone]
    );
    
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role',
      [name, email, phone, hashedPassword, role || 'student']
    );
    
    res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Placeholders
const generateOtp = async (req, res) => {
  res.json({ message: 'OTP generated' });
};

const verifyPhone = async (req, res) => {
  res.json({ message: 'Phone verified' });
};

module.exports = { login, signup, generateOtp, verifyPhone, adminLogin };