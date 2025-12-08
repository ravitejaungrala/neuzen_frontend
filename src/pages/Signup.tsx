// src/pages/Signup.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, Building, Briefcase, Sparkles, Target, Users, Rocket, CheckCircle, TrendingUp, Globe, Award, Zap, Brain } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Signup: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'candidate';
  const [activeFeature, setActiveFeature] = useState(0);
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    companyName: '',
    role: defaultRole as 'hr' | 'candidate'
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const hrFeatures = [
    { icon: <Brain className="w-6 h-6" />, text: 'AI Resume Screening', color: 'from-blue-400 to-cyan-400' },
    { icon: <Users className="w-6 h-6" />, text: 'Team Collaboration', color: 'from-green-400 to-emerald-400' },
    { icon: <Target className="w-6 h-6" />, text: 'Smart Matching', color: 'from-orange-400 to-red-400' },
    { icon: <Rocket className="w-6 h-6" />, text: 'Fast Hiring', color: 'from-purple-400 to-pink-400' }
  ];

  const candidateFeatures = [
    { icon: <Briefcase className="w-6 h-6" />, text: 'Job Matching', color: 'from-blue-400 to-cyan-400' },
    { icon: <Sparkles className="w-6 h-6" />, text: 'AI Resume Builder', color: 'from-purple-400 to-pink-400' },
    { icon: <CheckCircle className="w-6 h-6" />, text: 'Interview Prep', color: 'from-green-400 to-emerald-400' },
    { icon: <Award className="w-6 h-6" />, text: 'Skill Assessment', color: 'from-yellow-400 to-orange-400' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature(prev => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await signup(formData);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const currentFeatures = formData.role === 'hr' ? hrFeatures : candidateFeatures;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Header */}
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center justify-center space-x-2 mb-6">
              <motion.div
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 4, 
                  repeat: Infinity,
                  repeatType: "reverse" 
                }}
                className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg"
              >
                <Brain className="w-6 h-6 text-white" />
              </motion.div>
              <span className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                HireGen AI
              </span>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
            <p className="text-gray-600 mt-2">Join the future of hiring</p>
          </div>

          {/* Role Selection */}
          <div className="bg-white rounded-2xl p-1.5 shadow-md mb-6 border border-gray-200">
            <div className="flex">
              {(['candidate', 'hr'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setFormData({ ...formData, role })}
                  className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all relative ${
                    formData.role === role
                      ? 'text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {formData.role === role && (
                    <motion.div
                      layoutId="roleBackground"
                      className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl shadow"
                      transition={{ type: "spring", bounce: 0.2 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center space-x-2">
                    {role === 'hr' ? (
                      <>
                        <Briefcase className="w-4 h-4" />
                        <span>HR Professional</span>
                      </>
                    ) : (
                      <>
                        <User className="w-4 h-4" />
                        <span>Candidate</span>
                      </>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { id: 'fullName', icon: User, label: 'Full Name', placeholder: 'Enter your full name', type: 'text' },
              { id: 'email', icon: Mail, label: 'Email', placeholder: 'Enter your email', type: 'email' },
              { id: 'mobile', icon: Phone, label: 'Mobile Number', placeholder: 'Enter your mobile', type: 'tel' },
              ...(formData.role === 'hr' ? [
                { id: 'companyName', icon: Building, label: 'Company Name', placeholder: 'Enter company name', type: 'text' }
              ] : []),
              { id: 'password', icon: Lock, label: 'Password', placeholder: 'Create a password', type: showPassword ? 'text' : 'password' }
            ].map((field, index) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <label htmlFor={field.id} className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                </label>
                <div className="relative">
                  <field.icon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    id={field.id}
                    type={field.type}
                    required={field.id === 'companyName' ? formData.role === 'hr' : true}
                    value={formData[field.id as keyof typeof formData] as string}
                    onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                    className="w-full pl-12 pr-12 py-3 bg-white border border-gray-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                    placeholder={field.placeholder}
                  />
                  {field.id === 'password' && (
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  )}
                </div>
              </motion.div>
            ))}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <Rocket className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </form>

          {/* Login Link */}
          <div className="text-center mt-8 pt-6 border-t border-gray-200">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-orange-500 hover:text-orange-600 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Animation */}
      <div className="hidden lg:block flex-1 relative bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          {/* Floating Particles */}
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-orange-300 to-red-300 rounded-full"
              initial={{
                x: Math.random() * 800,
                y: Math.random() * 600,
                scale: 1
              }}
              animate={{
                y: [null, Math.random() * 100 - 50],
                x: [null, Math.random() * 100 - 50],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "linear"
              }}
            />
          ))}

          {/* Animated Circles */}
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full border border-orange-200"
              style={{
                width: 200 + i * 100,
                height: 200 + i * 100,
                left: `${30 + i * 20}%`,
                top: `${20 + i * 10}%`,
              }}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.1, 0.2, 0.1],
                rotate: i % 2 === 0 ? [0, 180] : [180, 0]
              }}
              transition={{
                duration: 10 + i * 2,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </div>

        {/* Main Content */}
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-center space-y-8 max-w-lg">
            {/* Animated Logo */}
            <motion.div
              animate={{ 
                rotate: 360,
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 8, 
                repeat: Infinity,
                ease: "linear" 
              }}
              className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-orange-500/20 via-red-500/20 to-pink-500/20 rounded-3xl backdrop-blur-sm border border-orange-200 mb-8"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg">
                {formData.role === 'hr' ? (
                  <Briefcase className="w-12 h-12 text-white" />
                ) : (
                  <User className="w-12 h-12 text-white" />
                )}
              </div>
            </motion.div>

            {/* Animated Title */}
            <div className="space-y-4">
              <motion.h2
                animate={{ 
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                }}
                transition={{ 
                  duration: 8, 
                  repeat: Infinity,
                  ease: "linear" 
                }}
                className="text-4xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 bg-[length:200%_auto] bg-clip-text text-transparent"
              >
                {formData.role === 'hr' ? 'Transform Your Hiring' : 'Launch Your Career'}
              </motion.h2>
              <p className="text-gray-700 text-lg">
                AI-Powered • Smart • Efficient
              </p>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-2 gap-4">
              {currentFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0.5, scale: 1 }}
                  animate={{ 
                    opacity: activeFeature === index ? 1 : 0.7,
                    scale: activeFeature === index ? 1.05 : 1,
                    y: activeFeature === index ? -5 : 0
                  }}
                  transition={{ duration: 0.5 }}
                  className={`bg-white rounded-xl p-4 shadow-lg border ${
                    activeFeature === index ? 'border-orange-300 shadow-xl' : 'border-gray-100'
                  }`}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${feature.color}`}>
                      <div className="text-white">
                        {feature.icon}
                      </div>
                    </div>
                    <p className="text-sm font-medium text-gray-800 text-center">
                      {feature.text}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center space-x-8 mt-8">
              {[
                { value: '10K+', label: 'Professionals' },
                { value: '500+', label: 'Companies' },
                { value: '95%', label: 'Satisfaction' }
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <motion.p
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                    className="text-2xl font-bold text-gray-900"
                  >
                    {stat.value}
                  </motion.p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        {['🎯', '📊', '🤖', '💼', '🚀'].map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl opacity-30"
            initial={{
              x: Math.random() * 800,
              y: Math.random() * 600,
            }}
            animate={{
              y: [null, Math.random() * 100 - 50],
              rotate: 360
            }}
            transition={{
              duration: Math.random() * 15 + 10,
              delay: i * 0.5,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "linear"
            }}
          >
            {emoji}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Signup;