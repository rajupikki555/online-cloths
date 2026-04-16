import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, 
  ChevronDown, Package, LogOut, LayoutDashboard 
} from 'lucide-react';
import { useAuthStore, useCartStore, useWishlistStore, useUIStore } from '../store/useStore';

const categories = [
  { name: 'Men', subcategories: ['Shirts', 'T-Shirts', 'Jeans', 'Jackets', 'Kurta'] },
  { name: 'Women', subcategories: ['Sarees', 'Kurtas', 'Lehengas', 'Tops', 'Jeans'] },
  { name: 'Kids', subcategories: ['Boys', 'Girls', 'Infants', 'Toys'] },
  { name: 'Footwear', subcategories: ['Shoes', 'Sandals', 'Flip Flops'] },
  { name: 'Accessories', subcategories: ['Watches', 'Bags', 'Belts', 'Wallets'] },
];

const Navbar = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { cartCount } = useCartStore();
  const { wishlistCount } = useWishlistStore();
  const { isDarkMode, toggleDarkMode, isMobileMenuOpen, toggleMobileMenu } = useUIStore();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowUserMenu(false);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/95 dark:bg-gray-900/95 shadow-md backdrop-blur-md' : 'bg-white dark:bg-gray-900'
    }`}>
      {/* Top Bar */}
      <div className="bg-primary-500 text-white text-center py-1 text-sm">
        <p>Free shipping on orders above ₹499 | Use code WELCOME10 for 10% off</p>
      </div>

      <div className="container-custom">
        {/* Main Nav */}
        <div className="flex items-center justify-between py-4 gap-4">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <h1 className="text-2xl font-bold text-primary-500 font-display">
              Style<span className="text-secondary-500">Kart</span>
            </h1>
          </Link>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search for products, brands and more..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-12 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600"
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-primary-500">
                <Search size={20} />
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Dark Mode Toggle */}
            <button onClick={toggleDarkMode} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
              {isDarkMode ? <span className="text-xl">☀️</span> : <span className="text-xl">🌙</span>}
            </button>

            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
              <Heart size={22} className={isDarkMode ? 'text-white' : 'text-gray-700'} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
              <ShoppingBag size={22} className={isDarkMode ? 'text-white' : 'text-gray-700'} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button 
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
                >
                  <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                </button>
                
                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border dark:border-gray-700"
                    >
                      <div className="p-4 border-b dark:border-gray-700">
                        <p className="font-medium">{user?.name}</p>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                      </div>
                      <div className="p-2">
                        <Link to="/dashboard" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                          <User size={18} />
                          <span>My Account</span>
                        </Link>
                        <Link to="/orders" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                          <Package size={18} />
                          <span>Orders</span>
                        </Link>
                        {user?.role === 'admin' && (
                          <Link to="/admin" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                            <LayoutDashboard size={18} />
                            <span>Admin Panel</span>
                          </Link>
                        )}
                        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2 w-full text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-red-500">
                          <LogOut size={18} />
                          <span>Logout</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn-primary py-2 px-4 text-sm">
                Sign In
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button onClick={toggleMobileMenu} className="md:hidden p-2">
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Categories Bar - Desktop */}
        <div className="hidden md:flex items-center gap-6 pb-3 border-t dark:border-gray-700">
          {categories.map((category) => (
            <div 
              key={category.name}
              className="relative"
              onMouseEnter={() => setShowCategories(true)}
            >
              <Link 
                to={`/products/${category.name.toLowerCase()}`}
                className="flex items-center gap-1 text-gray-700 dark:text-gray-200 hover:text-primary-500 font-medium"
              >
                {category.name}
                <ChevronDown size={16} />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-gray-900 border-t dark:border-gray-700"
          >
            <div className="container-custom py-4">
              <form onSubmit={handleSearch} className="mb-4">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600"
                />
              </form>
              {categories.map((category) => (
                <Link 
                  key={category.name}
                  to={`/products/${category.name.toLowerCase()}`}
                  className="block py-2 text-gray-700 dark:text-gray-200 hover:text-primary-500"
                  onClick={toggleMobileMenu}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;