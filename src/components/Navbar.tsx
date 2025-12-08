// src/components/Navbar.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Navbar: React.FC = () => {
  return (
    <motion.nav 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 bg-surface/80 backdrop-blur-lg border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">AI</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                HireGen AI
              </span>
            </motion.div>
          </Link>

          {/* Center Links */}
          <div className="hidden md:flex items-center space-x-8">
            {['Product', 'Pricing', 'Integrations', 'About'].map((item) => (
              <motion.a
                key={item}
                href={`#${item.toLowerCase()}`}
                whileHover={{ scale: 1.05, color: '#FF6B2C' }}
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                {item}
              </motion.a>
            ))}
            {/* Contact Page Link */}
            <Link to="/contact">
              <motion.span
                whileHover={{ scale: 1.05, color: '#FF6B2C' }}
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors cursor-pointer"
              >
                Contact
              </motion.span>
            </Link>
          </div>

          {/* Right Buttons */}
          <div className="flex items-center space-x-4">
            <Link to="/login">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2 text-gray-600 font-medium rounded-2xl hover:bg-gray-50 transition-colors"
              >
                Login
              </motion.button>
            </Link>
            <Link to="/signup">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl shadow-lg hover:shadow-xl transition-all"
              >
                Sign Up
              </motion.button>
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;