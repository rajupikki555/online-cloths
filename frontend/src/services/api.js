import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
};

// Product APIs
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getFeatured: (limit) => api.get('/products/featured', { params: { limit } }),
  getByCategory: (category, limit) => api.get(`/products/category/${category}`, { params: { limit } }),
  getFilters: () => api.get('/products/filters'),
  getOne: (id) => api.get(`/products/${id}`),
  getAllAdmin: (params) => api.get('/products/admin/all', { params }),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// Cart APIs
export const cartAPI = {
  getCart: () => api.get('/cart'),
  getCartCount: () => api.get('/cart/count'),
  addToCart: (data) => api.post('/cart/add', data),
  updateQuantity: (itemId, quantity) => api.put(`/cart/item/${itemId}`, { quantity }),
  removeFromCart: (itemId) => api.delete(`/cart/item/${itemId}`),
  clearCart: () => api.delete('/cart/clear'),
};

// Order APIs
export const orderAPI = {
  create: (data) => api.post('/orders/create', data),
  getUserOrders: () => api.get('/orders/my-orders'),
  getById: (orderId) => api.get(`/orders/${orderId}`),
  getMyOrders: (params) => api.get('/orders/my-orders', { params }),
  getOrder: (orderId) => api.get(`/orders/${orderId}`),
  getByOrderNumber: (orderNumber) => api.get(`/orders/track/${orderNumber}`),
  getAllOrders: (params) => api.get('/orders/admin/all', { params }),
  updateStatus: (orderId, status) => api.put(`/orders/${orderId}/status`, { status }),
  getDashboardStats: (days) => api.get('/orders/admin/stats', { params: { days } }),
};

// Wishlist APIs
export const wishlistAPI = {
  getWishlist: (params) => api.get('/wishlist', { params }),
  addToWishlist: (productId) => api.post('/wishlist/add', { productId }),
  removeFromWishlist: (productId) => api.delete(`/wishlist/remove/${productId}`),
  checkWishlist: (productId) => api.get(`/wishlist/check/${productId}`),
  clearWishlist: () => api.delete('/wishlist/clear'),
};

// Review APIs
export const reviewAPI = {
  create: (data) => api.post('/reviews', data),
  getProductReviews: (productId, params) => api.get(`/reviews/product/${productId}`, { params }),
  getMyReviews: (params) => api.get('/reviews/my-reviews', { params }),
  update: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
  delete: (reviewId) => api.delete(`/reviews/${reviewId}`),
  getAll: (params) => api.get('/reviews/admin/all', { params }),
};

// Coupon APIs
export const couponAPI = {
  validate: (data) => api.post('/coupons/validate', data),
  getActiveCoupons: () => api.get('/coupons/active'),
  getAllCoupons: (params) => api.get('/coupons/admin/all', { params }),
  createCoupon: (data) => api.post('/coupons/admin/create', data),
  updateCoupon: (id, data) => api.put(`/coupons/admin/${id}`, data),
  deleteCoupon: (id) => api.delete(`/coupons/admin/${id}`),
};

// User APIs
export const userAPI = {
  updateProfile: (data) => api.put('/auth/profile', data),
  getAll: (params) => api.get('/users/admin/all', { params }),
  getById: (id) => api.get(`/users/${id}`),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  delete: (id) => api.delete(`/users/${id}`),
};

// Admin APIs
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAllOrders: (params) => api.get('/orders/admin/all', { params }),
  updateOrderStatus: (orderId, data) => api.put(`/orders/${orderId}/status`, data),
  getAllCoupons: (params) => api.get('/coupons/admin/all', { params }),
  createCoupon: (data) => api.post('/coupons/admin/create', data),
  updateCoupon: (id, data) => api.put(`/coupons/admin/${id}`, data),
  deleteCoupon: (id) => api.delete(`/coupons/admin/${id}`),
  getAllUsers: (params) => api.get('/users/admin/all', { params }),
};

export default api;