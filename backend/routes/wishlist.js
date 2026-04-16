const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { authenticateToken } = require('../middleware/auth');

// All wishlist routes require authentication
router.get('/', authenticateToken, wishlistController.getWishlist);
router.post('/add', authenticateToken, wishlistController.addToWishlist);
router.delete('/remove/:productId', authenticateToken, wishlistController.removeFromWishlist);
router.get('/check/:productId', authenticateToken, wishlistController.checkWishlist);
router.delete('/clear', authenticateToken, wishlistController.clearWishlist);

module.exports = router;