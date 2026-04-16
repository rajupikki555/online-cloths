import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, ChevronRight, Eye } from 'lucide-react';
import { orderAPI } from '../../services/api';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await orderAPI.getUserOrders();
        if (response.data.success) {
          setOrders(response.data.orders);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700',
      processing: 'bg-blue-100 text-blue-700',
      shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status?.toLowerCase()] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center"
      >
        <Package size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-bold mb-2">No orders yet</h3>
        <p className="text-gray-500 mb-4">You haven't placed any orders yet.</p>
        <Link to="/products" className="btn-primary inline-block">
          Start Shopping
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <h2 className="text-xl font-bold mb-6">My Orders</h2>

      {orders.map((order, index) => (
        <motion.div
          key={order.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-500">Order ID</p>
              <p className="font-bold">#{order.id}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
          </div>

          <div className="border-t border-b py-4 my-4">
            <div className="flex gap-4 overflow-x-auto">
              {order.items?.slice(0, 4).map((item, idx) => (
                <img
                  key={idx}
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-20 object-cover rounded-lg"
                />
              ))}
              {order.items?.length > 4 && (
                <div className="w-16 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-sm">
                  +{order.items.length - 4}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Amount</p>
              <p className="text-xl font-bold">₹{order.totalAmount?.toLocaleString()}</p>
            </div>
            <Link
              to={`/order/${order.id}`}
              className="flex items-center gap-2 text-primary-500 hover:underline"
            >
              View Details <ChevronRight size={18} />
            </Link>
          </div>

          <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm text-gray-500">
            <span>Placed on {new Date(order.createdAt).toLocaleDateString()}</span>
            <span>{order.items?.length || 0} items</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default OrderHistory;