const db = require('../config/db');

const couponModel = {
  // Validate coupon
  async validate(code, orderAmount) {
    const result = await db.query(
      `SELECT * FROM coupons 
       WHERE code = $1 AND is_active = true 
         AND (valid_from IS NULL OR valid_from <= CURRENT_DATE)
         AND (valid_until IS NULL OR valid_until >= CURRENT_DATE)
         AND (usage_limit IS NULL OR usage_count < usage_limit)`,
      [code]
    );

    if (result.rows.length === 0) {
      return { valid: false, message: 'Invalid or expired coupon' };
    }

    const coupon = result.rows[0];

    // Check minimum order amount
    if (coupon.min_order_amount && orderAmount < coupon.min_order_amount) {
      return { 
        valid: false, 
        message: `Minimum order amount of ₹${coupon.min_order_amount} required` 
      };
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (orderAmount * coupon.discount_value) / 100;
      if (coupon.max_discount_amount && discount > coupon.max_discount_amount) {
        discount = coupon.max_discount_amount;
      }
    } else {
      discount = coupon.discount_value;
    }

    return {
      valid: true,
      coupon: coupon,
      discount: discount,
      message: 'Coupon applied successfully'
    };
  },

  // Apply coupon (increment usage count)
  async apply(code) {
    const result = await db.query(
      'UPDATE coupons SET usage_count = usage_count + 1 WHERE code = $1 RETURNING *',
      [code]
    );
    return result.rows[0];
  },

  // Get all coupons (admin)
  async getAll(page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const result = await db.query(
      'SELECT * FROM coupons ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    return result.rows;
  },

  // Get active coupons for users
  async getActiveCoupons() {
    const result = await db.query(
      `SELECT * FROM coupons 
       WHERE is_active = true 
         AND (valid_from IS NULL OR valid_from <= CURRENT_DATE)
         AND (valid_until IS NULL OR valid_until >= CURRENT_DATE)
         AND (usage_limit IS NULL OR usage_count < usage_limit)
       ORDER BY created_at DESC`
    );
    return result.rows;
  },

  // Create coupon (admin)
  async create(couponData) {
    const { code, description, discount_type, discount_value, min_order_amount, 
            max_discount_amount, usage_limit, valid_from, valid_until } = couponData;

    const result = await db.query(
      `INSERT INTO coupons (code, description, discount_type, discount_value, 
                           min_order_amount, max_discount_amount, usage_limit, 
                           valid_from, valid_until) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [code, description, discount_type, discount_value, min_order_amount,
       max_discount_amount, usage_limit, valid_from, valid_until]
    );
    return result.rows[0];
  },

  // Update coupon (admin)
  async update(id, couponData) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = [
      'code', 'description', 'discount_type', 'discount_value', 'min_order_amount',
      'max_discount_amount', 'usage_limit', 'valid_from', 'valid_until', 'is_active'
    ];

    for (const [key, value] of Object.entries(couponData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await db.query(
      `UPDATE coupons SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0];
  },

  // Delete coupon (admin)
  async delete(id) {
    const result = await db.query(
      'DELETE FROM coupons WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0];
  },
};

module.exports = couponModel;