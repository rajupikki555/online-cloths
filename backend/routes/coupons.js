const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Public routes
router.post('/validate', couponController.validate);
router.get('/active', couponController.getActiveCoupons);

// Admin routes
router.get('/admin/all', authenticateToken, requireAdmin, couponController.getAllCoupons);
router.post('/admin/create', authenticateToken, requireAdmin, couponController.createCoupon);
router.put('/admin/:id', authenticateToken, requireAdmin, couponController.updateCoupon);
router.delete('/admin/:id', authenticateToken, requireAdmin, couponController.deleteCoupon);

module.exports = router;