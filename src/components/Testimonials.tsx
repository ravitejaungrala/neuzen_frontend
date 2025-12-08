import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, Sparkles, Award, TrendingUp, Users } from 'lucide-react';
import axios from 'axios';

interface Testimonial {
  id: string;
  name: string;
  position: string;
  company?: string;
  content: string;
  rating: number;
  avatar: string;
  date?: string;
}

const API_URL = import.meta.env.VITE_API_BASE_URL || 'https://neuzen-backend.onrender.com';

const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  // Auto-rotate testimonials
  useEffect(() => {
    if (testimonials.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [testimonials]);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`${API_URL}/api/test/testimonials`);
      
      if (response.data.status === 'success') {
        const testimonialsData = response.data.data.testimonials || [];
        
        const validTestimonials = testimonialsData.filter((t: Testimonial) => 
          t.content && t.content.trim().length > 0
        );
        
        if (validTestimonials.length > 0) {
          setTestimonials(validTestimonials);
        } else {
          setTestimonials(getDefaultTestimonials());
        }
      } else {
        setError('Failed to load testimonials');
        setTestimonials(getDefaultTestimonials());
      }
    } catch (error: any) {
      console.error('Error fetching testimonials:', error);
      setError('Unable to load testimonials. Showing default testimonials.');
      setTestimonials(getDefaultTestimonials());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultTestimonials = (): Testimonial[] => [
    {
      id: 'default-1',
      name: 'Sarah Chen',
      position: 'HR Director at TechCorp',
      company: 'TechCorp',
      content: 'AI Hire reduced our hiring time by 70% and improved candidate quality significantly. The AI matching is incredibly accurate.',
      rating: 5,
      avatar: '👩‍💼',
    },
    {
      id: 'default-2',
      name: 'Michael Rodriguez',
      position: 'Talent Acquisition Lead',
      company: 'Innovate Inc',
      content: 'The automated resume parsing and skill extraction saved us hundreds of hours. Integration with our existing tools was seamless.',
      rating: 5,
      avatar: '👨‍💼',
    },
    {
      id: 'default-3',
      name: 'Emily Watson',
      position: 'Startup Founder',
      company: 'StartupXYZ',
      content: 'As a growing startup, AI Hire helped us compete with big companies for top talent. The candidate matching is phenomenal.',
      rating: 5,
      avatar: '👩‍🚀',
    },
  ];

  if (loading) {
    return (
      <section className="relative py-32 px-4 sm:px-6 overflow-hidden bg-gradient-to-b from-white via-orange-50/20 to-white">
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-2xl border border-orange-200 mb-8"
            >
              <Sparkles className="w-6 h-6 text-orange-500" />
              <span className="text-sm font-semibold text-orange-700">
                TRUSTED BY HR PROFESSIONALS
              </span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              What Our Clients Say
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Loading testimonials...
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-8 border border-orange-100 shadow-lg animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-24 bg-gray-200 rounded mb-6"></div>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-2xl"></div>
                  <div>
                    <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-24"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="relative py-32 px-4 sm:px-6 overflow-hidden bg-gradient-to-b from-white via-orange-50/20 to-white">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <motion.div
          animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-orange-100/20 to-amber-100/20 rounded-full blur-3xl"
        />
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          {/* Badge */}
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-2xl border border-orange-200 mb-8 backdrop-blur-sm"
          >
            <Sparkles className="w-6 h-6 text-orange-500" />
            <span className="text-sm font-semibold text-orange-700">
              TRUSTED BY HR PROFESSIONALS
            </span>
          </motion.div>
          
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 text-gray-900">
            What Our Clients{' '}
            <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 bg-clip-text text-transparent">
              Say
            </span>
          </h2>
          
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            See what HR managers and recruiters are saying about AI Hire
          </p>
          
          {error && (
            <div className="mt-4 text-sm text-orange-600 bg-orange-50 px-4 py-2 rounded-lg inline-block">
              {error}
            </div>
          )}
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="wait">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  transition: { delay: index * 0.2 }
                }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ 
                  scale: 1.02, 
                  y: -5,
                  transition: { duration: 0.3 }
                }}
                className={`bg-white rounded-3xl p-8 border-2 ${
                  index === currentIndex ? 'border-orange-300 shadow-2xl' : 'border-orange-100 shadow-lg'
                } hover:shadow-xl transition-all duration-500 relative overflow-hidden group`}
              >
                {/* Quote Icon */}
                <motion.div
                  animate={{ rotate: [0, 10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute top-6 right-6"
                >
                  <Quote className="w-10 h-10 text-orange-200" />
                </motion.div>

                {/* Rating */}
                <div className="flex items-center space-x-1 mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <Star className="w-5 h-5 text-amber-400 fill-current" />
                    </motion.div>
                  ))}
                </div>

                {/* Content */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-gray-700 leading-relaxed mb-8 text-lg italic relative z-10"
                >
                  "{testimonial.content}"
                </motion.p>

                {/* Author */}
                <div className="flex items-center space-x-4 pt-6 border-t border-orange-100">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg"
                  >
                    {testimonial.avatar}
                  </motion.div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 text-lg">
                      {testimonial.name}
                    </h4>
                    <p className="text-gray-600">
                      {testimonial.position}
                    </p>
                    {testimonial.company && testimonial.company !== 'Company' && (
                      <p className="text-gray-500 text-sm">
                        {testimonial.company}
                      </p>
                    )}
                  </div>
                </div>

                {/* Real Testimonial Badge */}
                {!testimonial.id.startsWith('default-') && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 left-4"
                  >
                    <span className="px-3 py-1 bg-gradient-to-r from-green-400 to-emerald-400 text-white text-xs rounded-full font-medium shadow-lg">
                      ✓ Real Testimonial
                    </span>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-20 p-8 bg-gradient-to-r from-orange-50/80 to-amber-50/80 rounded-3xl border border-orange-100 backdrop-blur-sm"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Client Satisfaction', value: '98%', icon: Award, color: 'from-orange-500 to-amber-500' },
              { label: 'Hiring Speed Increase', value: '70%', icon: TrendingUp, color: 'from-orange-600 to-amber-600' },
              { label: 'Companies Using', value: '500+', icon: Users, color: 'from-orange-500 to-amber-500' },
              { label: 'Avg. Rating', value: '4.9/5', icon: Star, color: 'from-orange-600 to-amber-600' }
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + idx * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="text-center"
              >
                <motion.div
                  animate={{ rotateY: 360 }}
                  transition={{ duration: 6, repeat: Infinity, delay: idx * 0.5 }}
                  className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center shadow-lg`}
                >
                  <stat.icon className="w-8 h-8 text-white" />
                </motion.div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;