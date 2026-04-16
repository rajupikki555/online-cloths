const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');
const couponModel = require('../models/couponModel');

const orderController = {
  // Create order
  async create(req, res, next) {
    try {
      const { 
        paymentMethod, shippingName, shippingPhone, shippingAddress,
        shippingCity, shippingState, shippingPincode, notes, couponCode 
      } = req.body;

      // Get cart items
      const { cart, items } = await cartModel.getCartByUserId(req.user.id);

      if (items.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
      }

      // Calculate totals
      let subtotal = 0;
      const orderItems = [];

      for (const item of items) {
        subtotal += item.quantity * item.product_price;
        orderItems.push({
          productId: item.product_id,
          productName: item.name,
          productBrand: item.brand,
          productImage: item.image_front,
          price: item.product_price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          totalPrice: item.quantity * item.product_price
        });
      }

      // Apply coupon if provided
      let discountAmount = 0;
      if (couponCode) {
        const couponResult = await couponModel.validate(couponCode, subtotal);
        if (couponResult.valid) {
          discountAmount = couponResult.discount;
          await couponModel.apply(couponCode);
        }
      }

      // Calculate shipping charge (free above ₹499)
      const shippingCharge = subtotal - discountAmount >= 499 ? 0 : 50;

      // Calculate final amount
      const finalAmount = subtotal - discountAmount + shippingCharge;

      // Create order
      const order = await orderModel.create(
        {
          userId: req.user.id,
          totalAmount: subtotal,
          discountAmount,
          shippingCharge,
          finalAmount,
          paymentMethod,
          shippingName,
          shippingPhone,
          shippingAddress,
          shippingCity,
          shippingState,
          shippingPincode,
          notes
        },
        orderItems
      );

      // Clear cart
      await cartModel.clearCart(cart.id);

      // For COD, update payment status
      if (paymentMethod === 'cod') {
        await orderModel.updatePaymentStatus(order.id, 'paid');
        await orderModel.updateStatus(order.id, 'confirmed');
      }

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        order: {
          id: order.id,
          orderNumber: order.order_number,
          totalAmount: order.total_amount,
          discountAmount: order.discount_amount,
          shippingCharge: order.shipping_charge,
          finalAmount: order.final_amount,
          status: order.status,
          paymentMethod: order.payment_method
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Get user's orders
  async getMyOrders(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;

      const orders = await orderModel.getByUserId(req.user.id, page, limit);
      const total = await orderModel.getCount({ userId: req.user.id });

      res.json({
        success: true,
        orders,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Get single order
  async getOrder(req, res, next) {
    try {
      const { orderId } = req.params;
      const order = await orderModel.findById(orderId);

      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      // Check if user owns this order or is admin
      if (order.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied' });
      }

      res.json({
        success: true,
        order
      });
    } catch (error) {
      next(error);
    }
  },

  // Get all orders (admin)
  async getAllOrders(req, res, next) {
    try {
      const { status, search, page, limit } = req.query;

      const orders = await orderModel.getAll({
        status,
        search,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20
      });

      const total = await orderModel.getCount({ status });

      res.json({
        success: true,
        orders,
        pagination: {
          page: parseInt(page) || 1,
          limit: parseInt(limit) || 20,
          total,
          pages: Math.ceil(total / (parseInt(limit) || 20))
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Update order status (admin)
  async updateStatus(req, res, next) {
    try {
      const { orderId } = req.params;
      const { status } = req.body;

      const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const order = await orderModel.updateStatus(orderId, status);

      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      res.json({
        success: true,
        message: 'Order status updated',
        order
      });
    } catch (error) {
      next(error);
    }
  },

  // Get order by order number (for tracking)
  async getByOrderNumber(req, res, next) {
    try {
      const { orderNumber } = req.params;
      const order = await orderModel.findByOrderNumber(orderNumber);

      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      res.json({
        success: true,
        order
      });
    } catch (error) {
      next(error);
    }
  },

  // Get dashboard stats (admin)
  async getDashboardStats(req, res, next) {
    try {
      const days = parseInt(req.query.days) || 30;

      const salesStats = await orderModel.getSalesStats(days);
      const recentOrders = await orderModel.getRecent(5);
      const dailySales = await orderModel.getDailySales(days);

      res.json({
        success: true,
        stats: {
          totalOrders: parseInt(salesStats.total_orders) || 0,
          totalRevenue: parseFloat(salesStats.total_revenue) || 0,
          averageOrderValue: parseFloat(salesStats.average_order_value) || 0,
          recentOrders,
          dailySales
        }
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = orderController;