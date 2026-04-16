import { create } from 'zustand';
import { authAPI, cartAPI, wishlistAPI } from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await authAPI.login({ email, password });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const response = await authAPI.register(data);
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.response?.data?.message || 'Registration failed' };
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (userData) => {
    const user = { ...get().user, ...userData };
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },
}));

export const useCartStore = create((set, get) => ({
  cart: null,
  cartCount: 0,
  isLoading: false,

  fetchCart: async () => {
    try {
      const response = await cartAPI.getCart();
      set({ cart: response.data.cart, cartCount: response.data.cart?.itemCount || 0 });
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  },

  addToCart: async (productId, quantity = 1, size, color) => {
    try {
      const response = await cartAPI.addToCart({ productId, quantity, size, color });
      set({ cartCount: response.data.itemCount });
      await get().fetchCart();
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to add to cart' };
    }
  },

  updateQuantity: async (itemId, quantity) => {
    try {
      await cartAPI.updateQuantity(itemId, quantity);
      await get().fetchCart();
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to update' };
    }
  },

  removeFromCart: async (itemId) => {
    try {
      await cartAPI.removeFromCart(itemId);
      await get().fetchCart();
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to remove' };
    }
  },

  clearCart: async () => {
    try {
      await cartAPI.clearCart();
      set({ cart: null, cartCount: 0 });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to clear cart' };
    }
  },
}));

export const useWishlistStore = create((set, get) => ({
  wishlist: [],
  wishlistCount: 0,
  isLoading: false,

  fetchWishlist: async () => {
    try {
      const response = await wishlistAPI.getWishlist();
      set({ wishlist: response.data.wishlist, wishlistCount: response.data.count });
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    }
  },

  addToWishlist: async (productId) => {
    try {
      const response = await wishlistAPI.addToWishlist(productId);
      set({ wishlistCount: response.data.count });
      await get().fetchWishlist();
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to add to wishlist' };
    }
  },

  removeFromWishlist: async (productId) => {
    try {
      const response = await wishlistAPI.removeFromWishlist(productId);
      set({ wishlistCount: response.data.count });
      await get().fetchWishlist();
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to remove from wishlist' };
    }
  },

  checkWishlist: async (productId) => {
    try {
      const response = await wishlistAPI.checkWishlist(productId);
      return response.data.isInWishlist;
    } catch (error) {
      return false;
    }
  },
}));

export const useUIStore = create((set) => ({
  isDarkMode: localStorage.getItem('darkMode') === 'true',
  isMobileMenuOpen: false,
  isSearchOpen: false,

  toggleDarkMode: () => {
    const newMode = !useUIStore.getState().isDarkMode;
    localStorage.setItem('darkMode', newMode);
    set({ isDarkMode: newMode });
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
}));