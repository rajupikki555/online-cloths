const cartModel = require('../models/cartModel');

const cartController = {
  // Get cart
  async getCart(req, res, next) {
    try {
      const { cart, items } = await cartModel.getCartByUserId(req.user.id);

      // Calculate totals
      let subtotal = 0;
      items.forEach(item => {
        subtotal += item.quantity * item.product_price;
      });

      res.json({
        success: true,
        cart: {
          id: cart.id,
          items: items.map(item => ({
            id: item.id,
            productId: item.product_id,
            name: item.name,
            brand: item.brand,
            price: item.product_price,
            image: item.image_front,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
            stock: item.stock
          })),
          subtotal,
          itemCount: items.reduce((sum, item) => sum + item.quantity, 0)
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Add to cart
  async addToCart(req, res, next) {
    try {
      const { productId, quantity = 1, size, color } = req.body;

      const cart = await cartModel.getOrCreateCart(req.user.id);
      await cartModel.addItem(cart.id, productId, quantity, size, color);

      const items = await cartModel.getCartItems(cart.id);
      const itemCount = await cartModel.getCartItemCount(cart.id);

      res.json({
        success: true,
        message: 'Item added to cart',
        itemCount
      });
    } catch (error) {
      next(error);
    }
  },

  // Update cart item quantity
  async updateQuantity(req, res, next) {
    try {
      const { itemId } = req.params;
      const { quantity } = req.body;

      const item = await cartModel.updateItemQuantity(itemId, parseInt(quantity));

      const cart = await cartModel.getOrCreateCart(req.user.id);
      const items = await cartModel.getCartItems(cart.id);

      let subtotal = 0;
      items.forEach(item => {
        subtotal += item.quantity * item.product_price;
      });

      res.json({
        success: true,
        message: 'Cart updated',
        cart: {
          items: items.map(item => ({
            id: item.id,
            productId: item.product_id,
            name: item.name,
            brand: item.brand,
            price: item.product_price,
            image: item.image_front,
            quantity: item.quantity,
            size: item.size,
            color: item.color
          })),
          subtotal,
          itemCount: items.reduce((sum, item) => sum + item.quantity, 0)
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Remove from cart
  async removeFromCart(req, res, next) {
    try {
      const { itemId } = req.params;

      await cartModel.removeItem(itemId);

      const cart = await cartModel.getOrCreateCart(req.user.id);
      const items = await cartModel.getCartItems(cart.id);

      let subtotal = 0;
      items.forEach(item => {
        subtotal += item.quantity * item.product_price;
      });

      res.json({
        success: true,
        message: 'Item removed from cart',
        cart: {
          items: items.map(item => ({
            id: item.id,
            productId: item.product_id,
            name: item.name,
            brand: item.brand,
            price: item.product_price,
            image: item.image_front,
            quantity: item.quantity,
            size: item.size,
            color: item.color
          })),
          subtotal,
          itemCount: items.reduce((sum, item) => sum + item.quantity, 0)
        }
      });
    } catch (error) {
      next(error);
    }
  },

  // Clear cart
  async clearCart(req, res, next) {
    try {
      const cart = await cartModel.getOrCreateCart(req.user.id);
      await cartModel.clearCart(cart.id);

      res.json({
        success: true,
        message: 'Cart cleared'
      });
    } catch (error) {
      next(error);
    }
  },

  // Get cart item count (for header)
  async getCartCount(req, res, next) {
    try {
      const cart = await cartModel.getOrCreateCart(req.user.id);
      const count = await cartModel.getCartItemCount(cart.id);

      res.json({
        success: true,
        count
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = cartController;