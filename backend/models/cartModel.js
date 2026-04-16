const db = require('../config/db');

const cartModel = {
  // Get or create cart for user
  async getOrCreateCart(userId) {
    let result = await db.query(
      'SELECT * FROM carts WHERE user_id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      result = await db.query(
        'INSERT INTO carts (user_id) VALUES ($1) RETURNING *',
        [userId]
      );
    }

    return result.rows[0];
  },

  // Get cart items with product details
  async getCartItems(cartId) {
    const result = await db.query(
      `SELECT ci.*, p.name, p.brand, p.price as product_price, p.image_front, p.image_back, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.cart_id = $1`,
      [cartId]
    );
    return result.rows;
  },

  // Get cart by user ID
  async getCartByUserId(userId) {
    const cart = await this.getOrCreateCart(userId);
    const items = await this.getCartItems(cart.id);
    return { cart, items };
  },

  // Add item to cart
  async addItem(cartId, productId, quantity = 1, size = null, color = null) {
    // Check if item already exists
    const existingItem = await db.query(
      'SELECT * FROM cart_items WHERE cart_id = $1 AND product_id = $2 AND size = $3 AND color = $4',
      [cartId, productId, size, color]
    );

    if (existingItem.rows.length > 0) {
      // Update quantity
      const result = await db.query(
        'UPDATE cart_items SET quantity = quantity + $1 WHERE id = $2 RETURNING *',
        [quantity, existingItem.rows[0].id]
      );
      return result.rows[0];
    }

    // Insert new item
    const result = await db.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity, size, color) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [cartId, productId, quantity, size, color]
    );
    return result.rows[0];
  },

  // Update item quantity
  async updateItemQuantity(cartItemId, quantity) {
    if (quantity <= 0) {
      return this.removeItem(cartItemId);
    }

    const result = await db.query(
      'UPDATE cart_items SET quantity = $1 WHERE id = $2 RETURNING *',
      [quantity, cartItemId]
    );
    return result.rows[0];
  },

  // Remove item from cart
  async removeItem(cartItemId) {
    const result = await db.query(
      'DELETE FROM cart_items WHERE id = $1 RETURNING id',
      [cartItemId]
    );
    return result.rows[0];
  },

  // Clear cart
  async clearCart(cartId) {
    await db.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);
    return true;
  },

  // Get cart item count
  async getCartItemCount(cartId) {
    const result = await db.query(
      'SELECT SUM(quantity) as count FROM cart_items WHERE cart_id = $1',
      [cartId]
    );
    return parseInt(result.rows[0].count) || 0;
  },

  // Get cart total
  async getCartTotal(cartId) {
    const result = await db.query(
      `SELECT SUM(ci.quantity * p.price) as total
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.cart_id = $1`,
      [cartId]
    );
    return parseFloat(result.rows[0].total) || 0;
  },
};

module.exports = cartModel;