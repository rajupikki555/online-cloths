const productModel = require('../models/productModel');

const productController = {
  // Get all products with filters
  async getAll(req, res, next) {
    try {
      const { 
        category, brand, minPrice, maxPrice, color, size, 
        search, sort, page, limit 
      } = req.query;

      const filters = {
        category,
        brand,
        minPrice: minPrice && parseFloat(minPrice),
        maxPrice: maxPrice && parseFloat(maxPrice),
        color,
        size,
        search,
        sort,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20
      };

      const products = await productModel.getAll(filters);
      const total = await productModel.getCount(filters);

      res.json({
        success: true,
        products,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total,
          pages: Math.ceil(total / filters.limit)
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Get featured products
  async getFeatured(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const products = await productModel.getFeatured(limit);

      res.json({
        success: true,
        products
      });
    } catch (error) {
      next(error);
    }
  },

  // Get products by category
  async getByCategory(req, res, next) {
    try {
      const { category } = req.params;
      const limit = parseInt(req.query.limit) || 20;
      const products = await productModel.getByCategory(category, limit);

      res.json({
        success: true,
        products
      });
    } catch (error) {
      next(error);
    }
  },

  // Get single product
  async getOne(req, res, next) {
    try {
      const { id } = req.params;
      const product = await productModel.findByIdWithReviews(id);

      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      res.json({
        success: true,
        product
      });
    } catch (error) {
      next(error);
    }
  },

  // Create product (admin)
  async create(req, res, next) {
    try {
      const product = await productModel.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        product
      });
    } catch (error) {
      next(error);
    }
  },

  // Update product (admin)
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const product = await productModel.update(id, req.body);

      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      res.json({
        success: true,
        message: 'Product updated successfully',
        product
      });
    } catch (error) {
      next(error);
    }
  },

  // Delete product (admin)
  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const product = await productModel.delete(id);

      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // Get filter options
  async getFilters(req, res, next) {
    try {
      const brands = await productModel.getBrands();
      const categories = await productModel.getCategories();
      const colors = await productModel.getColors();
      const sizes = await productModel.getSizes();

      res.json({
        success: true,
        filters: {
          brands,
          categories,
          colors,
          sizes
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Get all products for admin
  async getAllAdmin(req, res, next) {
    try {
      const { search, page, limit } = req.query;
      
      const products = await productModel.getAllAdmin({
        search,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20
      });

      res.json({
        success: true,
        products
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = productController;