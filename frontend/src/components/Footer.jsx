import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer */}
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h2 className="text-2xl font-bold text-primary-500 font-display mb-4">
              Style<span className="text-secondary-500">Kart</span>
            </h2>
            <p className="text-gray-400 mb-4">
              Your premier online fashion destination. Discover the latest trends in clothing, footwear, and accessories.
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-primary-500 transition">
                <Facebook size={18} />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-primary-500 transition">
                <Instagram size={18} />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-primary-500 transition">
                <Twitter size={18} />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-primary-500 transition">
                <Youtube size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-gray-400 hover:text-primary-500">All Products</Link></li>
              <li><Link to="/products?category=men" className="text-gray-400 hover:text-primary-500">Men</Link></li>
              <li><Link to="/products?category=women" className="text-gray-400 hover:text-primary-500">Women</Link></li>
              <li><Link to="/products?category=kids" className="text-gray-400 hover:text-primary-500">Kids</Link></li>
              <li><Link to="/wishlist" className="text-gray-400 hover:text-primary-500">Wishlist</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2">
              <li><Link to="#" className="text-gray-400 hover:text-primary-500">Contact Us</Link></li>
              <li><Link to="#" className="text-gray-400 hover:text-primary-500">FAQs</Link></li>
              <li><Link to="#" className="text-gray-400 hover:text-primary-500">Shipping Policy</Link></li>
              <li><Link to="#" className="text-gray-400 hover:text-primary-500">Returns & Exchanges</Link></li>
              <li><Link to="#" className="text-gray-400 hover:text-primary-500">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-gray-400">
                <MapPin size={18} />
                <span>123 Fashion Street, Mumbai, India</span>
              </li>
              <li className="flex items-center gap-3 text-gray-400">
                <Phone size={18} />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3 text-gray-400">
                <Mail size={18} />
                <span>support@stylekart.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="container-custom py-4 flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="text-gray-400 text-sm">© 2024 StyleKart. All rights reserved.</p>
          <div className="flex gap-4">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/200px-Visa_Inc._logo.svg.png" alt="Visa" className="h-8" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/200px-Mastercard-logo.svg.png" alt="Mastercard" className="h-8" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/PayPal_logo.svg/200px-PayPal_logo.svg.png" alt="PayPal" className="h-8" />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;