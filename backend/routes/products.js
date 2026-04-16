const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Public routes
router.get('/', productController.getAll);
router.get('/featured', productController.getFeatured);
router.get('/category/:category', productController.getByCategory);
router.get('/filters', productController.getFilters);
router.get('/:id', productController.getOne);

// Admin routes
router.post('/', authenticateToken, requireAdmin, productController.create);
router.put('/:id', authenticateToken, requireAdmin, productController.update);
router.delete('/:id', authenticateToken, requireAdmin, productController.delete);
router.get('/admin/all', authenticateToken, requireAdmin, productController.getAllAdmin);

module.exports = router;