const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticateToken } = require('../middleware/auth');

// All cart routes require authentication
router.get('/', authenticateToken, cartController.getCart);
router.get('/count', authenticateToken, cartController.getCartCount);
router.post('/add', authenticateToken, cartController.addToCart);
router.put('/item/:itemId', authenticateToken, cartController.updateQuantity);
router.delete('/item/:itemId', authenticateToken, cartController.removeFromCart);
router.delete('/clear', authenticateToken, cartController.clearCart);

module.exports = router;