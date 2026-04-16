const db = require('../config/db');
const bcrypt = require('bcryptjs');

const userModel = {
  // Create a new user
  async create(userData) {
    const { name, email, password, phone } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await db.query(
      `INSERT INTO users (name, email, password, phone) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, name, email, role, avatar, created_at`,
      [name, email, hashedPassword, phone]
    );
    return result.rows[0];
  },

  // Find user by email
  async findByEmail(email) {
    const result = await db.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  },

  // Find user by ID
  async findById(id) {
    const result = await db.query(
      'SELECT id, name, email, phone, avatar, role, created_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  // Update user
  async update(id, userData) {
    const { name, phone, avatar } = userData;
    const result = await db.query(
      `UPDATE users 
       SET name = COALESCE($1, name), phone = COALESCE($2, phone), avatar = COALESCE($3, avatar), updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 
       RETURNING id, name, email, phone, avatar, role`,
      [name, phone, avatar, id]
    );
    return result.rows[0];
  },

  // Update password
  async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const result = await db.query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id',
      [hashedPassword, id]
    );
    return result.rows[0];
  },

  // Check password
  async checkPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  },

  // Get all users (admin)
  async getAll(page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const result = await db.query(
      `SELECT id, name, email, phone, role, avatar, created_at 
       FROM users 
       ORDER BY created_at DESC 
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  },

  // Get total users count
  async getCount() {
    const result = await db.query('SELECT COUNT(*) as count FROM users');
    return parseInt(result.rows[0].count);
  },

  // Delete user (admin)
  async delete(id) {
    const result = await db.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0];
  },
};

module.exports = userModel;