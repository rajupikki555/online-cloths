const wishlistModel = require('../models/wishlistModel');

const wishlistController = {
  // Get user's wishlist
  async getWishlist(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;

      const items = await wishlistModel.getWishlist(req.user.id, page, limit);
      const count = await wishlistModel.getWishlistCount(req.user.id);

      res.json({
        success: true,
        wishlist: items.map(item => ({
          id: item.id,
          productId: item.product_id,
          name: item.name,
          brand: item.brand,
          price: item.price,
          originalPrice: item.original_price,
          image: item.image_front,
          rating: item.rating,
          reviewCount: item.review_count,
          addedAt: item.created_at
        })),
        count,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Add to wishlist
  async addToWishlist(req, res, next) {
    try {
      const { productId } = req.body;

      await wishlistModel.addItem(req.user.id, productId);
      const count = await wishlistModel.getWishlistCount(req.user.id);

      res.json({
        success: true,
        message: 'Added to wishlist',
        count
      });
    } catch (error) {
      next(error);
    }
  },

  // Remove from wishlist
  async removeFromWishlist(req, res, next) {
    try {
      const { productId } = req.params;

      await wishlistModel.removeItem(req.user.id, productId);
      const count = await wishlistModel.getWishlistCount(req.user.id);

      res.json({
        success: true,
        message: 'Removed from wishlist',
        count
      });
    } catch (error) {
      next(error);
    }
  },

  // Check if product is in wishlist
  async checkWishlist(req, res, next) {
    try {
      const { productId } = req.params;

      const isInWishlist = await wishlistModel.isInWishlist(req.user.id, productId);

      res.json({
        success: true,
        isInWishlist
      });
    } catch (error) {
      next(error);
    }
  },

  // Clear wishlist
  async clearWishlist(req, res, next) {
    try {
      await wishlistModel.clearWishlist(req.user.id);

      res.json({
        success: true,
        message: 'Wishlist cleared'
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = wishlistController;