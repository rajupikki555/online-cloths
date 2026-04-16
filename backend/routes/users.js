const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const { getAllUsers, updateUserRole, deleteUser } = require('../controllers/userController');

// Admin routes - get all users
router.get('/admin/all', requireAdmin, getAllUsers);

// Get single user
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin - update user role
router.put('/:id/role', requireAdmin, updateUserRole);

// Admin - delete user
router.delete('/:id', requireAdmin, deleteUser);

module.exports = router;