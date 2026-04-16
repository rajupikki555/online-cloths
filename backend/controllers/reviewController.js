const reviewModel = require('../models/reviewModel');
const productModel = require('../models/productModel');

const reviewController = {
  // Create review
  async create(req, res, next) {
    try {
      const { productId, rating, title, comment } = req.body;

      // Check if product exists
      const product = await productModel.findById(productId);
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      // Check if user already reviewed
      const hasReviewed = await reviewModel.hasReviewed(req.user.id, productId);
      if (hasReviewed) {
        return res.status(400).json({ message: 'You have already reviewed this product' });
      }

      const review = await reviewModel.create({
        productId,
        userId: req.user.id,
        rating,
        title,
        comment
      });

      res.status(201).json({
        success: true,
        message: 'Review submitted successfully',
        review
      });
    } catch (error) {
      next(error);
    }
  },

  // Get product reviews
  async getProductReviews(req, res, next) {
    try {
      const { productId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;

      const reviews = await reviewModel.getByProductId(productId, page, limit);
      const stats = await reviewModel.getProductStats(productId);

      res.json({
        success: true,
        reviews,
        stats
      });
    } catch (error) {
      next(error);
    }
  },

  // Get user's reviews
  async getMyReviews(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;

      const reviews = await reviewModel.getByUserId(req.user.id, page, limit);

      res.json({
        success: true,
        reviews
      });
    } catch (error) {
      next(error);
    }
  },

  // Update review
  async update(req, res, next) {
    try {
      const { reviewId } = req.params;
      const { rating, title, comment } = req.body;

      const review = await reviewModel.update(reviewId, req.user.id, { rating, title, comment });

      if (!review) {
        return res.status(404).json({ message: 'Review not found' });
      }

      res.json({
        success: true,
        message: 'Review updated successfully',
        review
      });
    } catch (error) {
      next(error);
    }
  },

  // Delete review
  async delete(req, res, next) {
    try {
      const { reviewId } = req.params;

      const review = await reviewModel.delete(reviewId, req.user.id);

      if (!review) {
        return res.status(404).json({ message: 'Review not found' });
      }

      res.json({
        success: true,
        message: 'Review deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },

  // Get all reviews (admin)
  async getAllReviews(req, res, next) {
    try {
      const { productId, rating, page, limit } = req.query;

      const reviews = await reviewModel.getAll({
        productId,
        rating,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20
      });

      res.json({
        success: true,
        reviews
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = reviewController;