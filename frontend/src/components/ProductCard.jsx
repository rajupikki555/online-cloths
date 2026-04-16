import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartStore, useWishlistStore } from '../store/useStore';

const ProductCard = ({ product, index = 0 }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { addToCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, checkWishlist } = useWishlistStore();

  useEffect(() => {
    if (product?.id) {
      checkWishlist(product.id).then(setIsWishlisted);
    }
  }, [product?.id]);

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isWishlisted) {
      await removeFromWishlist(product.id);
      toast.success('Removed from wishlist');
    } else {
      await addToWishlist(product.id);
      toast.success('Added to wishlist');
    }
    setIsWishlisted(!isWishlisted);
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const result = await addToCart(product.id, 1);
    if (result.success) {
      toast.success('Added to cart');
    } else {
      toast.error(result.message || 'Failed to add to cart');
    }
  };

  if (!product) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
    >
      <Link 
        to={`/product/${product.id}`}
        className="group block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden">
          {/* Image */}
          <div className="aspect-[3/4] relative overflow-hidden">
            <img 
              src={isHovered && product.image_back ? product.image_back : (product.image_front || 'https://via.placeholder.com/400x600')}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            
            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {product.original_price && product.original_price > product.price && (
                <span className="bg-primary-500 text-white text-xs px-2 py-1 rounded">
                  {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                </span>
              )}
              {product.is_featured && (
                <span className="bg-secondary-500 text-white text-xs px-2 py-1 rounded">
                  Best Seller
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className={`absolute right-3 top-3 flex flex-col gap-2 transition-all duration-300 ${
              isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
            }`}>
              <button 
                onClick={handleWishlistToggle}
                className={`p-2 rounded-full bg-white shadow-lg hover:scale-110 transition ${
                  isWishlisted ? 'text-red-500' : 'text-gray-600'
                }`}
              >
                <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
              <button 
                onClick={handleAddToCart}
                className="p-2 rounded-full bg-white shadow-lg text-gray-600 hover:text-primary-500 hover:scale-110 transition"
              >
                <ShoppingBag size={18} />
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="p-4">
            <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
            <h3 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 mb-2">
              {product.name}
            </h3>
            
            {/* Rating */}
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={12} 
                    className={i < Math.floor(product.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                  />
                ))}
              </div>
              <span className="text-xs text-gray-500">({product.review_count || 0})</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                ₹{product.price?.toLocaleString()}
              </span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-sm text-gray-500 line-through">
                  ₹{product.original_price?.toLocaleString()}
                </span>
              )}
            </div>

            {/* Colors Preview */}
            {product.colors && product.colors.length > 0 && (
              <div className="flex gap-1 mt-2">
                {product.colors.slice(0, 4).map((color, i) => (
                  <span 
                    key={i}
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: color.toLowerCase() }}
                  />
                ))}
                {product.colors.length > 4 && (
                  <span className="text-xs text-gray-500">+{product.colors.length - 4}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;