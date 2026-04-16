const pool = require('../config/db');

const getStats = async (req, res) => {
  try {
    // Get total sales
    const salesResult = await pool.query(
      "SELECT COALESCE(SUM(total_amount), 0) as total_sales FROM orders WHERE status != 'cancelled'"
    );
    const totalSales = parseFloat(salesResult.rows[0]?.total_sales || 0);

    // Get total orders
    const ordersResult = await pool.query("SELECT COUNT(*) as total FROM orders");
    const totalOrders = parseInt(ordersResult.rows[0]?.total || 0);

    // Get total products
    const productsResult = await pool.query("SELECT COUNT(*) as total FROM products WHERE is_active = true");
    const totalProducts = parseInt(productsResult.rows[0]?.total || 0);

    // Get total users
    const usersResult = await pool.query("SELECT COUNT(*) as total FROM users WHERE role = 'user'");
    const totalUsers = parseInt(usersResult.rows[0]?.total || 0);

    // Get recent orders
    const recentOrdersResult = await pool.query(
      `SELECT o.id, o.total_amount, o.status, o.created_at, u.name as user_name
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT 5`
    );
    const recentOrders = recentOrdersResult.rows.map(row => ({
      id: row.id,
      totalAmount: parseFloat(row.total_amount),
      status: row.status,
      createdAt: row.created_at,
      userName: row.user_name
    }));

    // Get top products
    const topProductsResult = await pool.query(
      `SELECT p.id, p.name, p.price, p.image, COUNT(oi.id) as sold
       FROM products p
       JOIN order_items oi ON p.id = oi.product_id
       GROUP BY p.id
       ORDER BY sold DESC
       LIMIT 4`
    );
    const topProducts = topProductsResult.rows.map(row => ({
      id: row.id,
      name: row.name,
      price: parseFloat(row.price),
      image: row.image,
      sold: parseInt(row.sold)
    }));

    res.json({
      success: true,
      stats: {
        totalSales,
        totalOrders,
        totalProducts,
        totalUsers,
        recentOrders,
        topProducts
      }
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getStats };