const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Public routes
router.get('/product/:productId', reviewController.getProductReviews);

// User routes
router.post('/', authenticateToken, reviewController.create);
router.get('/my-reviews', authenticateToken, reviewController.getMyReviews);
router.put('/:reviewId', authenticateToken, reviewController.update);
router.delete('/:reviewId', authenticateToken, reviewController.delete);

// Admin routes
router.get('/admin/all', authenticateToken, requireAdmin, reviewController.getAllReviews);

module.exports = router;