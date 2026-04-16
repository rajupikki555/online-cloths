import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';

const banners = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200',
    title: 'New Season Arrivals',
    subtitle: 'Up to 50% Off',
    link: '/products?sort=newest'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200',
    title: 'Summer Collection',
    subtitle: 'Fresh Styles Available',
    link: '/products?category=women'
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200',
    title: 'Men\'s Essentials',
    subtitle: 'Classic Styles',
    link: '/products?category=men'
  }
];

const categories = [
  { name: 'Men', image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400', link: '/products?category=men' },
  { name: 'Women', image: 'https://images.unsplash.com/photo-1485968579169-a6d3f3b76b8e?w=400', link: '/products?category=women' },
  { name: 'Kids', image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=400', link: '/products?category=kids' },
  { name: 'Footwear', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', link: '/products?category=footwear' },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=400', link: '/products?category=accessories' },
];

const brands = ['Nike', 'Puma', 'Adidas', 'Levi\'s', 'Raymond', 'Van Heusen', 'Peter England', 'UCB'];

const Home = () => {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const response = await productAPI.getFeatured(8);
        setFeaturedProducts(response.data.products || []);
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedProducts();
  }, []);

  const nextBanner = () => {
    setCurrentBanner((prev) => (prev + 1) % banners.length);
  };

  const prevBanner = () => {
    setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length);
  };

  return (
    <div className="pt-20">
      {/* Hero Banner Carousel */}
      <div className="relative h-[500px] md:h-[600px] overflow-hidden">
        {banners.map((banner, index) => (
          <motion.div
            key={banner.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: index === currentBanner ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <div 
              className="w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${banner.image})` }}
            >
              <div className="absolute inset-0 bg-black/40" />
              <div className="container-custom h-full flex items-center">
                <motion.div
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: index === currentBanner ? 0 : -50, opacity: index === currentBanner ? 1 : 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-white"
                >
                  <h1 className="text-4xl md:text-6xl font-bold mb-2">{banner.title}</h1>
                  <p className="text-xl md:text-2xl mb-6">{banner.subtitle}</p>
                  <Link to={banner.link} className="btn-primary inline-flex items-center gap-2">
                    Shop Now <ArrowRight size={20} />
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        ))}
        
        {/* Banner Controls */}
        <button 
          onClick={prevBanner}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 p-2 rounded-full text-white"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={nextBanner}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 p-2 rounded-full text-white"
        >
          <ChevronRight size={24} />
        </button>
        
        {/* Banner Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBanner(index)}
              className={`w-3 h-3 rounded-full transition ${index === currentBanner ? 'bg-white' : 'bg-white/50'}`}
            />
          ))}
        </div>
      </div>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-800">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-center mb-12">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Link to={category.link} className="group block">
                  <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
                    <img 
                      src={category.image} 
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-white text-lg font-semibold">{category.name}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <Link to="/products" className="text-primary-500 hover:underline flex items-center gap-1">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-gray-200 rounded-xl mb-3" />
                  <div className="h-4 bg-gray-200 rounded mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featuredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Brands Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-800">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-center mb-8">Popular Brands</h2>
          <div className="flex flex-wrap justify-center gap-8">
            {brands.map((brand, index) => (
              <motion.div
                key={brand}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                viewport={{ once: true }}
                className="px-6 py-3 bg-white dark:bg-gray-700 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition"
              >
                <span className="font-semibold text-gray-700 dark:text-gray-200">{brand}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Promo Section */}
      <section className="py-16">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative rounded-2xl overflow-hidden"
            >
              <img 
                src="https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600"
                alt="Men's Fashion"
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent flex items-center p-8">
                <div className="text-white">
                  <h3 className="text-2xl font-bold mb-2">Men's Collection</h3>
                  <p className="mb-4">Explore the latest trends in men's fashion</p>
                  <Link to="/products?category=men" className="btn-primary">Shop Now</Link>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative rounded-2xl overflow-hidden"
            >
              <img 
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600"
                alt="Women's Fashion"
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent flex items-center p-8">
                <div className="text-white">
                  <h3 className="text-2xl font-bold mb-2">Women's Collection</h3>
                  <p className="mb-4">Discover elegant styles for women</p>
                  <Link to="/products?category=women" className="btn-primary">Shop Now</Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-primary-500 text-white">
        <div className="container-custom text-center">
          <h2 className="text-3xl font-bold mb-4">Subscribe to Our Newsletter</h2>
          <p className="mb-6 max-w-xl mx-auto">Get the latest updates on new products and upcoming sales</p>
          <form className="flex max-w-md mx-auto gap-2">
            <input 
              type="email" 
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900"
            />
            <button type="submit" className="px-6 py-3 bg-secondary-500 hover:bg-secondary-600 rounded-lg font-medium">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Home;