const couponModel = require('../models/couponModel');

const couponController = {
  // Validate coupon
  async validate(req, res, next) {
    try {
      const { code, orderAmount } = req.body;

      if (!code) {
        return res.status(400).json({ message: 'Coupon code is required' });
      }

      if (!orderAmount || orderAmount <= 0) {
        return res.status(400).json({ message: 'Valid order amount is required' });
      }

      const result = await couponModel.validate(code, orderAmount);

      res.json({
        success: result.valid,
        message: result.message,
        ...(result.valid && {
          coupon: {
            code: result.coupon.code,
            description: result.coupon.description,
            discountType: result.coupon.discount_type,
            discountValue: result.coupon.discount_value
          },
          discount: result.discount
        })
      });
    } catch (error) {
      next(error);
    }
  },

  // Get active coupons
  async getActiveCoupons(req, res, next) {
    try {
      const coupons = await couponModel.getActiveCoupons();

      res.json({
        success: true,
        coupons
      });
    } catch (error) {
      next(error);
    }
  },

  // Get all coupons (admin)
  async getAllCoupons(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;

      const coupons = await couponModel.getAll(page, limit);

      res.json({
        success: true,
        coupons
      });
    } catch (error) {
      next(error);
    }
  },

  // Create coupon (admin)
  async createCoupon(req, res, next) {
    try {
      const coupon = await couponModel.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Coupon created successfully',
        coupon
      });
    } catch (error) {
      next(error);
    }
  },

  // Update coupon (admin)
  async updateCoupon(req, res, next) {
    try {
      const { id } = req.params;
      const coupon = await couponModel.update(id, req.body);

      if (!coupon) {
        return res.status(404).json({ message: 'Coupon not found' });
      }

      res.json({
        success: true,
        message: 'Coupon updated successfully',
        coupon
      });
    } catch (error) {
      next(error);
    }
  },

  // Delete coupon (admin)
  async deleteCoupon(req, res, next) {
    try {
      const { id } = req.params;
      const coupon = await couponModel.delete(id);

      if (!coupon) {
        return res.status(404).json({ message: 'Coupon not found' });
      }

      res.json({
        success: true,
        message: 'Coupon deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = couponController;