const db = require('../config/db');

const reviewModel = {
  // Create a review
  async create(reviewData) {
    const { productId, userId, rating, title, comment } = reviewData;
    
    const result = await db.query(
      `INSERT INTO reviews (product_id, user_id, rating, title, comment) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [productId, userId, rating, title, comment]
    );

    // Update product rating
    await this.updateProductRating(productId);

    return result.rows[0];
  },

  // Get reviews by product ID
  async getByProductId(productId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const result = await db.query(
      `SELECT r.*, u.name as user_name, u.avatar as user_avatar
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC
       LIMIT $2 OFFSET $3`,
      [productId, limit, offset]
    );
    return result.rows;
  },

  // Get reviews by user ID
  async getByUserId(userId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const result = await db.query(
      `SELECT r.*, p.name as product_name, p.image_front
       FROM reviews r
       JOIN products p ON r.product_id = p.id
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return result.rows;
  },

  // Update review
  async update(reviewId, userId, reviewData) {
    const { rating, title, comment } = reviewData;
    
    const result = await db.query(
      `UPDATE reviews 
       SET rating = COALESCE($1, rating), title = COALESCE($2, title), comment = COALESCE($3, comment)
       WHERE id = $4 AND user_id = $5 
       RETURNING *`,
      [rating, title, comment, reviewId, userId]
    );

    if (result.rows.length > 0) {
      await this.updateProductRating(result.rows[0].product_id);
    }

    return result.rows[0];
  },

  // Delete review
  async delete(reviewId, userId) {
    const result = await db.query(
      'DELETE FROM reviews WHERE id = $1 AND user_id = $2 RETURNING product_id',
      [reviewId, userId]
    );

    if (result.rows.length > 0) {
      await this.updateProductRating(result.rows[0].product_id);
    }

    return result.rows[0];
  },

  // Update product rating after review change
  async updateProductRating(productId) {
    const result = await db.query(
      `SELECT AVG(rating) as avg_rating, COUNT(*) as count 
       FROM reviews 
       WHERE product_id = $1`,
      [productId]
    );

    await db.query(
      `UPDATE products 
       SET rating = $1, review_count = $2 
       WHERE id = $3`,
      [result.rows[0].avg_rating || 0, result.rows[0].count, productId]
    );
  },

  // Check if user already reviewed product
  async hasReviewed(userId, productId) {
    const result = await db.query(
      'SELECT id FROM reviews WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );
    return result.rows.length > 0;
  },

  // Get all reviews (admin)
  async getAll(filters = {}) {
    let query = `SELECT r.*, u.name as user_name, u.email as user_email, p.name as product_name
                 FROM reviews r
                 JOIN users u ON r.user_id = u.id
                 JOIN products p ON r.product_id = p.id`;
    const params = [];
    let paramIndex = 1;

    if (filters.productId) {
      query += ` WHERE r.product_id = $${paramIndex++}`;
      params.push(filters.productId);
    }

    if (filters.rating) {
      query += params.length > 0 ? ' AND' : ' WHERE';
      query += ` r.rating = $${paramIndex++}`;
      params.push(filters.rating);
    }

    query += ' ORDER BY r.created_at DESC';

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await db.query(query, params);
    return result.rows;
  },

  // Get review stats for a product
  async getProductStats(productId) {
    const result = await db.query(
      `SELECT 
        COUNT(*) as total_reviews,
        AVG(rating) as average_rating,
        COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
        COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
        COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
        COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
        COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
       FROM reviews 
       WHERE product_id = $1`,
      [productId]
    );
    return result.rows[0];
  },
};

module.exports = reviewModel;