import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  User, Package, Heart, CreditCard, MapPin, 
  Settings, LogOut, ShoppingBag, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/useStore';

const UserDashboard = () => {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  
  const menuItems = [
    { path: '/dashboard', icon: User, label: 'Profile', exact: true },
    { path: '/dashboard/orders', icon: Package, label: 'My Orders' },
    { path: '/dashboard/wishlist', icon: Heart, label: 'Wishlist' },
    { path: '/dashboard/addresses', icon: MapPin, label: 'Addresses' },
  ];

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  return (
    <div className="pt-24 min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container-custom py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 h-fit"
          >
            <div className="flex items-center gap-4 pb-6 border-b mb-6">
              <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center">
                <User size={28} className="text-primary-500" />
              </div>
              <div>
                <h3 className="font-bold">{user?.name}</h3>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>

            <nav className="space-y-2">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive(item)
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </Link>
              ))}
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 w-full"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </nav>
          </motion.div>

          {/* Content */}
          <div className="lg:col-span-3">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;