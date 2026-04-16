const db = require('../config/db');

const wishlistModel = {
  // Add item to wishlist
  async addItem(userId, productId) {
    const result = await db.query(
      `INSERT INTO wishlists (user_id, product_id) 
       VALUES ($1, $2) 
       ON CONFLICT (user_id, product_id) DO NOTHING 
       RETURNING *`,
      [userId, productId]
    );
    return result.rows[0];
  },

  // Remove item from wishlist
  async removeItem(userId, productId) {
    const result = await db.query(
      'DELETE FROM wishlists WHERE user_id = $1 AND product_id = $2 RETURNING id',
      [userId, productId]
    );
    return result.rows[0];
  },

  // Get user's wishlist with product details
  async getWishlist(userId, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const result = await db.query(
      `SELECT w.*, p.name, p.brand, p.price, p.original_price, 
              p.image_front, p.image_back, p.rating, p.review_count
       FROM wishlists w
       JOIN products p ON w.product_id = p.id
       WHERE w.user_id = $1 AND p.is_active = true
       ORDER BY w.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return result.rows;
  },

  // Check if product is in wishlist
  async isInWishlist(userId, productId) {
    const result = await db.query(
      'SELECT id FROM wishlists WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );
    return result.rows.length > 0;
  },

  // Get wishlist count
  async getWishlistCount(userId) {
    const result = await db.query(
      'SELECT COUNT(*) as count FROM wishlists WHERE user_id = $1',
      [userId]
    );
    return parseInt(result.rows[0].count);
  },

  // Clear user's wishlist
  async clearWishlist(userId) {
    await db.query('DELETE FROM wishlists WHERE user_id = $1', [userId]);
    return true;
  },
};

module.exports = wishlistModel;