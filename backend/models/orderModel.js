const db = require('../config/db');

const orderModel = {
  // Generate order number
  generateOrderNumber() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `SK${timestamp}${random}`;
  },

  // Create order
  async create(orderData, orderItems) {
    const client = await db.pool.connect();
    
    try {
      await client.query('BEGIN');

      // Create order
      const orderResult = await client.query(
        `INSERT INTO orders (
          user_id, order_number, total_amount, discount_amount, shipping_charge, 
          final_amount, status, payment_method, payment_status,
          shipping_name, shipping_phone, shipping_address, shipping_city, 
          shipping_state, shipping_pincode, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
        RETURNING *`,
        [
          orderData.userId, this.generateOrderNumber(),
          orderData.totalAmount, orderData.discountAmount || 0,
          orderData.shippingCharge || 0, orderData.finalAmount,
          'pending', orderData.paymentMethod, 'pending',
          orderData.shippingName, orderData.shippingPhone,
          orderData.shippingAddress, orderData.shippingCity,
          orderData.shippingState, orderData.shippingPincode,
          orderData.notes
        ]
      );

      const order = orderResult.rows[0];

      // Create order items
      for (const item of orderItems) {
        await client.query(
          `INSERT INTO order_items (
            order_id, product_id, product_name, product_brand,
            product_image, price, quantity, size, color, total_price
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            order.id, item.productId, item.productName,
            item.productBrand, item.productImage, item.price,
            item.quantity, item.size, item.color, item.totalPrice
          ]
        );
      }

      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  // Get orders by user ID
  async getByUserId(userId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const result = await db.query(
      `SELECT * FROM orders 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    
    // Get items for each order
    const ordersWithItems = await Promise.all(
      result.rows.map(async (order) => {
        const itemsResult = await db.query(
          'SELECT * FROM order_items WHERE order_id = $1',
          [order.id]
        );
        // Map to frontend expected format
        const items = itemsResult.rows.map(item => ({
          id: item.id,
          image: item.product_image,
          name: item.product_name,
          brand: item.product_brand,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          totalPrice: item.total_price
        }));
        return {
          ...order,
          items
        };
      })
    );
    
    return ordersWithItems;
  },

  // Get order by ID
  async findById(orderId) {
    const orderResult = await db.query(
      'SELECT * FROM orders WHERE id = $1',
      [orderId]
    );

    if (orderResult.rows.length === 0) return null;

    const itemsResult = await db.query(
      'SELECT * FROM order_items WHERE order_id = $1',
      [orderId]
    );

    return {
      ...orderResult.rows[0],
      items: itemsResult.rows
    };
  },

  // Get order by order number
  async findByOrderNumber(orderNumber) {
    const orderResult = await db.query(
      'SELECT * FROM orders WHERE order_number = $1',
      [orderNumber]
    );

    if (orderResult.rows.length === 0) return null;

    const itemsResult = await db.query(
      'SELECT * FROM order_items WHERE order_id = $1',
      [orderResult.rows[0].id]
    );

    return {
      ...orderResult.rows[0],
      items: itemsResult.rows
    };
  },

  // Update order status
  async updateStatus(orderId, status) {
    const result = await db.query(
      `UPDATE orders 
       SET status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING *`,
      [status, orderId]
    );
    return result.rows[0];
  },

  // Update payment status
  async updatePaymentStatus(orderId, paymentStatus) {
    const result = await db.query(
      `UPDATE orders 
       SET payment_status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING *`,
      [paymentStatus, orderId]
    );
    return result.rows[0];
  },

  // Get all orders (admin)
  async getAll(filters = {}) {
    let query = 'SELECT * FROM orders';
    const params = [];
    let paramIndex = 1;

    if (filters.status) {
      query += ` WHERE status = $${paramIndex++}`;
      params.push(filters.status);
    }

    if (filters.search) {
      query += params.length > 0 ? ' AND' : ' WHERE';
      query += ` (order_number ILIKE $${paramIndex} OR shipping_name ILIKE $${paramIndex})`;
      params.push(`%${filters.search}%`);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC';

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await db.query(query, params);
    return result.rows;
  },

  // Get orders count
  async getCount(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM orders';
    const params = [];
    let paramIndex = 1;

    if (filters.status) {
      query += ` WHERE status = $${paramIndex++}`;
      params.push(filters.status);
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  },

  // Get recent orders for dashboard
  async getRecent(limit = 5) {
    const result = await db.query(
      `SELECT o.*, u.name as user_name, u.email as user_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  },

  // Get sales stats for dashboard
  async getSalesStats(days = 30) {
    const result = await db.query(
      `SELECT 
        COUNT(*) as total_orders,
        SUM(final_amount) as total_revenue,
        AVG(final_amount) as average_order_value
       FROM orders 
       WHERE created_at >= NOW() - INTERVAL '${days} days'
         AND payment_status = 'paid'
         AND status != 'cancelled'`
    );
    return result.rows[0];
  },

  // Get daily sales for chart
  async getDailySales(days = 30) {
    const result = await db.query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as orders,
        SUM(final_amount) as revenue
       FROM orders
       WHERE created_at >= NOW() - INTERVAL '${days} days'
         AND payment_status = 'paid'
         AND status != 'cancelled'
       GROUP BY DATE(created_at)
       ORDER BY date`
    );
    return result.rows;
  },
};

module.exports = orderModel;