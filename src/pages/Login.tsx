import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Smartphone, Key, Shield, Phone, ArrowLeft, Brain, Users, Target, Briefcase, Rocket, Terminal } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    mobile: '',
    countryCode: '+91',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [loginType, setLoginType] = useState<'email-password' | 'otp'>('email-password');
  const [otpMethod, setOtpMethod] = useState<'email' | 'mobile'>('email');
  const [otpStep, setOtpStep] = useState<'init' | 'enter'>('init');
  const [timer, setTimer] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  
  const { login,getApiBaseUrl,isProduction } = useAuth();
  const navigate = useNavigate();

  const platformFeatures = [
    { icon: <Brain className="w-6 h-6" />, title: "AI Resume Parser", color: "from-orange-400 to-red-400" },
    { icon: <Target className="w-6 h-6" />, title: "Smart Matching", color: "from-orange-500 to-red-500" },
    { icon: <Users className="w-6 h-6" />, title: "Team Collaboration", color: "from-orange-600 to-red-600" },
    { icon: <Rocket className="w-6 h-6" />, title: "Fast Hiring", color: "from-orange-700 to-red-700" }
  ];

  const isDevelopment = import.meta.env.DEV;
  
  
  // Get API base URL - works for both local and production
 

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature(prev => (prev + 1) % platformFeatures.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0 && loginType === 'otp' && otpStep === 'enter') {
      setCanResend(true);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer, loginType, otpStep]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await login(formData.email, formData.password);
      toast.success('Login successful!');
    } catch (error: any) {
      toast.error(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPRequest = async () => {
    if (otpMethod === 'email') {
      if (!formData.email) {
        toast.error('Please enter your email to generate OTP');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        toast.error('Please enter a valid email address');
        return;
      }
    } else {
      if (!formData.mobile || formData.mobile.length !== 10) {
        toast.error('Please enter a valid 10-digit mobile number');
        return;
      }
    }

    setIsLoading(true);
    try {
      const API_BASE = getApiBaseUrl();
      
      let endpoint = '';
      let requestBody = {};
      
      if (otpMethod === 'email') {
        endpoint = '/api/auth/request-otp';
        requestBody = { email: formData.email };
      } else {
        endpoint = '/api/auth/request-phone-otp';
        requestBody = { 
          mobile: formData.mobile,
          countryCode: formData.countryCode 
        };
      }
      
      const fullUrl = `${API_BASE}${endpoint}`;
      console.log('🔗 OTP Request:', { url: fullUrl, method: otpMethod, data: requestBody });
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('📥 Response Status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Response Error:', errorText);
        
        let errorMessage = `Server error: ${response.status}`;
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          // Not JSON
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ OTP Response:', data);
      
      const otp = data.data?.otp;
      const contactInfo = otpMethod === 'email' 
        ? `Email: ${formData.email}`
        : `Phone: ${formData.countryCode} ${formData.mobile}`;
      
      // Show OTP in console for BOTH development and production
      console.log('%c🎯 OTP GENERATED', 'background: linear-gradient(to right, #f97316, #ef4444); color: white; padding: 10px; border-radius: 5px; font-size: 14px;');
      console.log(`%c📧 Contact: ${contactInfo}`, 'color: #10b981; font-weight: bold;');
      console.log(`%c🔑 OTP: ${otp}`, 'color: #f59e0b; font-size: 24px; font-weight: bold; padding: 5px; background: #1f2937; border-radius: 4px;');
      console.log('%c⏰ Valid for 10 minutes', 'color: #8b5cf6; font-style: italic;');
      console.log('────────────────────────────────────────');
      
      // Show toast with OTP for both dev and prod
      toast.success(
        <div className="space-y-2">
          <p className="font-semibold">OTP Generated Successfully</p>
          <p className="text-sm text-gray-600">
            {otpMethod === 'email' 
              ? `OTP sent to: ${formData.email}`
              : `OTP for: ${formData.countryCode} ${formData.mobile}`
            }
          </p>
          <div className="text-xs bg-gray-100 p-2 rounded font-mono mt-2">
            🔑 OTP: <span className="font-bold text-orange-600">{otp}</span>
            <br />
            <span className="text-gray-500">Check browser console (F12 → Console) for details</span>
          </div>
        </div>,
        {
          duration: 10000,
          icon: '🔑',
        }
      );
      
      setOtpStep('enter');
      setTimer(60);
      setCanResend(false);
    } catch (error: any) {
      console.error('OTP request error:', error);
      
      let userMessage = error.message || 'Failed to generate OTP';
      
      // Network errors
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        userMessage = 'Cannot connect to server. Please check your internet connection.';
      }
      
      // 404 errors
      if (error.message.includes('404')) {
        userMessage = 'Backend service not found. Please try again later.';
      }
      
      toast.error(userMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.password || formData.password.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      const API_BASE = getApiBaseUrl();
      
      let endpoint = '';
      let requestBody = {};
      
      if (otpMethod === 'email') {
        endpoint = '/api/auth/verify-otp';
        requestBody = { 
          email: formData.email, 
          otp: formData.password 
        };
      } else {
        endpoint = '/api/auth/verify-phone-otp';
        requestBody = { 
          mobile: formData.mobile,
          otp: formData.password 
        };
      }

      const fullUrl = `${API_BASE}${endpoint}`;
      console.log('🔗 Verify OTP:', { url: fullUrl, data: requestBody });
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        localStorage.setItem('token', data.token);
        localStorage.setItem('refreshToken', data.refreshToken);
        
        toast.success('🎉 Login successful!', {
          duration: 3000,
        });
        
        const { user } = data;
        window.location.href = user.role === 'hr' ? '/dashboard' : '/candidate/dashboard';
      } else {
        throw new Error(data.message || 'Invalid OTP');
      }
    } catch (error: any) {
      console.error('OTP verification error:', error);
      toast.error(error.message || 'OTP verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setIsLoading(true);
    
    try {
      const API_BASE = getApiBaseUrl();
      
      let endpoint = '';
      let requestBody = {};
      
      if (otpMethod === 'email') {
        endpoint = '/api/auth/request-otp';
        requestBody = { email: formData.email };
      } else {
        endpoint = '/api/auth/request-phone-otp';
        requestBody = { 
          mobile: formData.mobile,
          countryCode: formData.countryCode 
        };
      }
      
      const fullUrl = `${API_BASE}${endpoint}`;
      console.log('🔄 Resend OTP:', { url: fullUrl });
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      
      if (response.ok) {
        const otp = data.data?.otp;
        setTimer(60);
        setCanResend(false);
        
        // Show new OTP in console
        console.log('%c🔄 NEW OTP GENERATED', 'background: linear-gradient(to right, #8b5cf6, #ec4899); color: white; padding: 10px; border-radius: 5px; font-size: 14px;');
        console.log(`%c🔑 New OTP: ${otp}`, 'color: #f59e0b; font-size: 24px; font-weight: bold; padding: 5px; background: #1f2937; border-radius: 4px;');
        console.log('────────────────────────────────────────');
        
        toast.success(
          <div className="space-y-2">
            <p className="font-semibold">🔄 New OTP Generated</p>
            <div className="text-xs bg-gray-100 p-2 rounded font-mono mt-2">
              New OTP: <span className="font-bold text-orange-600">{otp}</span>
              <br />
              <span className="text-gray-500">Check browser console (F12) for details</span>
            </div>
          </div>,
          {
            duration: 10000,
          }
        );
      } else {
        throw new Error(data.message || 'Failed to resend OTP');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to resend OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const resetToEmailLogin = () => {
    setLoginType('email-password');
    setOtpStep('init');
    setFormData({
      email: '',
      mobile: '',
      countryCode: '+91',
      password: '',
    });
  };

  const resetOTPFlow = () => {
    setOtpStep('init');
    setFormData(prev => ({ ...prev, password: '' }));
  };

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
            <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
            <p className="text-gray-600 mt-2">Sign in to your account</p>
          </div>

          {/* Login Type Tabs */}
          <div className="flex space-x-2 bg-white rounded-xl p-1.5 shadow-md mb-6 border border-gray-200">
            {[
              { type: 'email-password' as const, label: 'Email Login', icon: Mail },
              { type: 'otp' as const, label: 'OTP Login', icon: Key }
            ].map((tab) => (
              <button
                key={tab.type}
                type="button"
                onClick={() => {
                  setLoginType(tab.type);
                  if (tab.type === 'email-password') {
                    resetToEmailLogin();
                  } else {
                    setOtpMethod('email');
                    setOtpStep('init');
                  }
                }}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all relative ${
                  loginType === tab.type ? 'text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {loginType === tab.type && (
                  <motion.div
                    layoutId="loginTab"
                    className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow"
                    transition={{ type: "spring", bounce: 0.2 }}
                  />
                )}
                <span className="relative z-10 flex items-center justify-center space-x-2">
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </span>
              </button>
            ))}
          </div>

          {/* Environment Banner */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-gradient-to-r from-blue-100 to-cyan-100 border border-blue-200 rounded-xl"
          >
            <div className="flex items-start space-x-3">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-2 rounded-lg">
                <Terminal className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-blue-800">
                  {isProduction ? '🌐 Production Mode' : '💻 Development Mode'}
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  OTPs will appear in browser console (F12 → Console)
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Backend: {getApiBaseUrl() || 'Using proxy'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Form */}
          <form onSubmit={
            loginType === 'email-password' 
              ? handleSubmit 
              : otpStep === 'init' 
                ? (e) => { e.preventDefault(); handleOTPRequest(); }
                : handleOTPLogin
          } className="space-y-6 bg-white rounded-2xl p-6 shadow-md border border-gray-200">
            
            {loginType === 'email-password' ? (
              <>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <Link to="/forgot-password" className="text-sm text-orange-500 hover:text-orange-600 font-medium">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading || !formData.email || !formData.password}
                  className="w-full py-3 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </motion.button>
              </>
            ) : (
              <>
                {/* OTP Method Selection */}
                {otpStep === 'init' && (
                  <div className="flex space-x-2 mb-6">
                    {[
                      { type: 'email' as const, label: 'Email OTP', icon: Mail },
                      { type: 'mobile' as const, label: 'Mobile OTP', icon: Smartphone }
                    ].map((method) => (
                      <button
                        key={method.type}
                        type="button"
                        onClick={() => {
                          setOtpMethod(method.type);
                          setFormData(prev => ({ 
                            ...prev, 
                            [method.type === 'email' ? 'mobile' : 'email']: '',
                            password: '' 
                          }));
                        }}
                        className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all relative ${
                          otpMethod === method.type ? 'text-white' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {otpMethod === method.type && (
                          <motion.div
                            layoutId="otpMethod"
                            className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow"
                            transition={{ type: "spring", bounce: 0.2 }}
                          />
                        )}
                        <span className="relative z-10 flex items-center justify-center space-x-2">
                          <method.icon className="w-4 h-4" />
                          <span>{method.label}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* OTP Login Form */}
                {otpStep === 'init' ? (
                  <>
                    {otpMethod === 'email' ? (
                      <div>
                        <label htmlFor="otp-email" className="block text-sm font-medium text-gray-700 mb-2">
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            id="otp-email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                            placeholder="Enter your email"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label htmlFor="otp-mobile" className="block text-sm font-medium text-gray-700 mb-2">
                          Mobile Number
                        </label>
                        <div className="relative">
                          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                            <Phone className="text-gray-400 w-5 h-5" />
                            <span className="text-gray-300">|</span>
                            <select
                              value={formData.countryCode}
                              onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                              className="bg-transparent text-gray-700 focus:outline-none text-sm font-medium"
                            >
                              <option value="+91">+91 IN</option>
                              <option value="+1">+1 US</option>
                              <option value="+44">+44 UK</option>
                            </select>
                          </div>
                          <input
                            id="otp-mobile"
                            type="tel"
                            required
                            value={formData.mobile}
                            onChange={(e) => {
                              const formatted = e.target.value.replace(/\D/g, '').slice(0, 10);
                              setFormData({ ...formData, mobile: formatted });
                            }}
                            className="w-full pl-36 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                            placeholder="9876543210"
                            maxLength={10}
                          />
                        </div>
                      </div>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={isLoading || 
                        (otpMethod === 'email' ? !formData.email : !formData.mobile || formData.mobile.length !== 10)
                      }
                      className="w-full py-3 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                          />
                          <span>Generating OTP...</span>
                        </>
                      ) : (
                        <>
                          <span>Generate OTP</span>
                          <Key className="w-5 h-5" />
                        </>
                      )}
                    </motion.button>
                  </>
                ) : (
                  <>
                    {/* Enter OTP */}
                    <div className="text-center mb-6">
                      <motion.div
                        animate={{ 
                          scale: [1, 1.1, 1],
                          rotate: [0, 5, -5, 0]
                        }}
                        transition={{ 
                          duration: 4, 
                          repeat: Infinity,
                          repeatType: "reverse" 
                        }}
                        className="w-20 h-20 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4"
                      >
                        {otpMethod === 'email' ? (
                          <Mail className="w-10 h-10 text-orange-500" />
                        ) : (
                          <Smartphone className="w-10 h-10 text-orange-500" />
                        )}
                      </motion.div>
                      <h3 className="text-lg font-semibold text-gray-900">Enter OTP</h3>
                      <p className="text-gray-600 mt-2">
                        <span className="flex items-center justify-center space-x-2">
                          <Terminal className="w-4 h-4" />
                          <span>Check browser console (F12) for OTP</span>
                        </span>
                      </p>
                      {timer > 0 && (
                        <motion.p 
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="text-sm text-orange-500 mt-2 font-medium"
                        >
                          ⏱️ Expires in {formatTime(timer)}
                        </motion.p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                        6-digit OTP
                      </label>
                      <div className="relative">
                        <Key className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          id="otp"
                          type="text"
                          required
                          value={formData.password}
                          onChange={(e) => {
                            const otp = e.target.value.replace(/\D/g, '').slice(0, 6);
                            setFormData({ ...formData, password: otp });
                          }}
                          className="w-full pl-12 pr-4 py-3 text-center text-2xl tracking-widest bg-gray-50 border border-gray-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                          placeholder="000000"
                          maxLength={6}
                        />
                      </div>
                    </div>

                    <div className="flex space-x-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={isLoading || formData.password.length !== 6}
                        className="flex-1 py-3 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                      >
                        {isLoading ? 'Verifying...' : 'Verify OTP'}
                      </motion.button>
                      
                      <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={isLoading || !canResend}
                        className="flex-1 py-3 px-6 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all disabled:opacity-50"
                      >
                        {isLoading ? 'Generating...' : 'Resend OTP'}
                      </button>
                    </div>

                    <div className="text-center">
                      <button
                        type="button"
                        onClick={resetOTPFlow}
                        className="text-sm text-gray-600 hover:text-orange-500 transition-colors flex items-center justify-center space-x-1"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Change {otpMethod === 'email' ? 'email' : 'phone number'}</span>
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </form>

          {/* Sign Up Link */}
          <div className="text-center mt-8 pt-6 border-t border-gray-200">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link to="/signup" className="text-orange-500 hover:text-orange-600 font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Animation */}
      <div className="hidden lg:block flex-1 relative bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          {/* Floating Particles */}
          {[...Array(12)].map((_, i) => (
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
                <Brain className="w-12 h-12 text-white" />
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
                AI-Powered Hiring
              </motion.h2>
              <p className="text-gray-700 text-lg">
                Smart recruitment platform
              </p>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-2 gap-4">
              {platformFeatures.map((feature, index) => (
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
                      {feature.title}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center space-x-8 mt-8">
              {[
                { value: '10K+', label: 'Active Users' },
                { value: '65%', label: 'Faster Hiring' },
                { value: '97%', label: 'Match Accuracy' }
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

        {/* Console Emulation */}
        {(loginType === 'otp' && otpStep === 'enter') && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute bottom-8 left-8 right-8"
          >
            <div className="bg-gray-900 rounded-xl p-4 border border-gray-700 shadow-2xl">
              <div className="flex items-center space-x-2 mb-3">
                <div className="flex space-x-1">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-sm text-gray-400 font-mono">console</span>
              </div>
              <div className="font-mono text-xs space-y-1">
                <div className="text-green-400">
                  <span className="text-purple-400">$</span> OTP generated successfully
                </div>
                <div className="text-cyan-400">
                  → Check browser console (F12) for OTP
                </div>
                <div className="text-yellow-300">
                  <span className="text-gray-500">// Use OTP from console above</span>
                </div>
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-orange-300 font-bold"
                >
                  🔑 OTP available in browser console
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Floating Elements */}
        {['🎯', '📊', '🤖', '💼', '🚀'].map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl opacity-20"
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

export default Login;