const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const { getStats } = require('../controllers/adminController');

// All admin routes require admin authentication
router.use(requireAdmin);

// Get admin dashboard stats
router.get('/stats', getStats);

module.exports = router;