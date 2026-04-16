const db = require('../config/db');

const productModel = {
  // Create a new product
  async create(productData) {
    const {
      name, brand, description, price, original_price, category, subcategory,
      sizes, colors, image_front, image_back, images, stock, is_featured
    } = productData;

    const result = await db.query(
      `INSERT INTO products (
        name, brand, description, price, original_price, category, subcategory,
        sizes, colors, image_front, image_back, images, stock, is_featured
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        name, brand, description, price, original_price, category, subcategory,
        sizes, colors, image_front, image_back, images, stock, is_featured
      ]
    );
    return result.rows[0];
  },

  // Get all products with filters and pagination
  async getAll(filters = {}) {
    let query = 'SELECT * FROM products WHERE is_active = true';
    const params = [];
    let paramIndex = 1;

    const { category, brand, minPrice, maxPrice, color, size, search, sort, page, limit } = filters;

    if (category) {
      query += ` AND category = $${paramIndex++}`;
      params.push(category);
    }

    if (brand) {
      query += ` AND brand = $${paramIndex++}`;
      params.push(brand);
    }

    if (minPrice) {
      query += ` AND price >= $${paramIndex++}`;
      params.push(minPrice);
    }

    if (maxPrice) {
      query += ` AND price <= $${paramIndex++}`;
      params.push(maxPrice);
    }

    if (color) {
      query += ` AND $${paramIndex++} = ANY(colors)`;
      params.push(color);
    }

    if (size) {
      query += ` AND $${paramIndex++} = ANY(sizes)`;
      params.push(size);
    }

    if (search) {
      query += ` AND (name ILIKE $${paramIndex} OR brand ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        query += ' ORDER BY price ASC';
        break;
      case 'price_desc':
        query += ' ORDER BY price DESC';
        break;
      case 'newest':
        query += ' ORDER BY created_at DESC';
        break;
      case 'rating':
        query += ' ORDER BY rating DESC';
        break;
      case 'popular':
        query += ' ORDER BY review_count DESC';
        break;
      default:
        query += ' ORDER BY created_at DESC';
    }

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;
    const offset = (pageNum - 1) * limitNum;

    query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limitNum, offset);

    const result = await db.query(query, params);
    return result.rows;
  },

  // Get featured products
  async getFeatured(limit = 10) {
    const result = await db.query(
      `SELECT * FROM products 
       WHERE is_active = true AND is_featured = true 
       ORDER BY created_at DESC 
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  },

  // Get products by category
  async getByCategory(category, limit = 20) {
    const result = await db.query(
      `SELECT * FROM products 
       WHERE is_active = true AND category = $1 
       ORDER BY created_at DESC 
       LIMIT $2`,
      [category, limit]
    );
    return result.rows;
  },

  // Get product by ID
  async findById(id) {
    const result = await db.query(
      'SELECT * FROM products WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  // Get product by ID with reviews
  async findByIdWithReviews(id) {
    const productResult = await db.query(
      'SELECT * FROM products WHERE id = $1',
      [id]
    );
    
    if (productResult.rows.length === 0) return null;

    const reviewsResult = await db.query(
      `SELECT r.*, u.name as user_name, u.avatar as user_avatar
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC
       LIMIT 10`,
      [id]
    );

    return {
      ...productResult.rows[0],
      reviews: reviewsResult.rows
    };
  },

  // Update product
  async update(id, productData) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = [
      'name', 'brand', 'description', 'price', 'original_price', 'category', 'subcategory',
      'sizes', 'colors', 'image_front', 'image_back', 'images', 'stock', 'is_featured', 'is_active'
    ];

    for (const [key, value] of Object.entries(productData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await db.query(
      `UPDATE products SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0];
  },

  // Delete product
  async delete(id) {
    const result = await db.query(
      'UPDATE products SET is_active = false WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0];
  },

  // Hard delete product (admin)
  async hardDelete(id) {
    const result = await db.query(
      'DELETE FROM products WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rows[0];
  },

  // Get total products count
  async getCount(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM products WHERE is_active = true';
    const params = [];
    let paramIndex = 1;

    if (filters.category) {
      query += ` AND category = $${paramIndex++}`;
      params.push(filters.category);
    }

    if (filters.brand) {
      query += ` AND brand = $${paramIndex++}`;
      params.push(filters.brand);
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  },

  // Get all brands
  async getBrands() {
    const result = await db.query(
      'SELECT DISTINCT brand FROM products WHERE is_active = true ORDER BY brand'
    );
    return result.rows.map(row => row.brand);
  },

  // Get all categories
  async getCategories() {
    const result = await db.query(
      'SELECT DISTINCT category FROM products WHERE is_active = true ORDER BY category'
    );
    return result.rows.map(row => row.category);
  },

  // Get all colors
  async getColors() {
    const result = await db.query(
      'SELECT DISTINCT unnest(colors) as color FROM products WHERE is_active = true ORDER BY color'
    );
    return result.rows.map(row => row.color);
  },

  // Get all sizes
  async getSizes() {
    const result = await db.query(
      'SELECT DISTINCT unnest(sizes) as size FROM products WHERE is_active = true ORDER BY size'
    );
    return result.rows.map(row => row.size);
  },

  // Get products for admin
  async getAllAdmin(filters = {}) {
    let query = 'SELECT * FROM products';
    const params = [];
    let paramIndex = 1;

    if (filters.search) {
      query += ` WHERE name ILIKE $${paramIndex++} OR brand ILIKE $${paramIndex++}`;
      params.push(`%${filters.search}%`, `%${filters.search}%`);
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
};

module.exports = productModel;