const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// User routes
router.post('/create', authenticateToken, orderController.create);
router.get('/my-orders', authenticateToken, orderController.getMyOrders);
router.get('/:orderId', authenticateToken, orderController.getOrder);
router.get('/track/:orderNumber', orderController.getByOrderNumber);

// Admin routes
router.get('/admin/all', authenticateToken, requireAdmin, orderController.getAllOrders);
router.put('/:orderId/status', authenticateToken, requireAdmin, orderController.updateStatus);
router.get('/admin/stats', authenticateToken, requireAdmin, orderController.getDashboardStats);

module.exports = router;