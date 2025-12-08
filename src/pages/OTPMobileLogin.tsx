import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, ArrowRight, Smartphone, Mail, ArrowLeft, Eye, EyeOff, Terminal, Shield, Clock, Key } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const OTPMobileLogin: React.FC = () => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [formData, setFormData] = useState({
    phone: '',
    countryCode: '+91',
    otp: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [otpVisible, setOtpVisible] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  
  const navigate = useNavigate();

  const isDevelopment = import.meta.env.DEV;
  const isProduction = import.meta.env.PROD;
  const { getApiBaseUrl } = useAuth();

  // Update current time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Timer for resend OTP
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0 && step === 'otp') {
      setCanResend(true);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer, step]);

  const formatPhoneNumber = (phone: string) => {
    return phone.replace(/\D/g, '').slice(0, 10);
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.phone.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const API_BASE = getApiBaseUrl();
      const fullUrl = `${API_BASE}/api/auth/request-phone-otp`;
      
      console.log('📱 Mobile OTP Request:', { url: fullUrl, data: formData });
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          mobile: formData.phone,
          countryCode: formData.countryCode 
        }),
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
      
      const otp = data.data.otp;
      const phoneNumber = `${formData.countryCode} ${formData.phone}`;
      
      // Show OTP in console for BOTH development and production
      console.log('%c📱 MOBILE OTP GENERATED', 'background: linear-gradient(to right, #f97316, #ef4444); color: white; padding: 10px; border-radius: 5px; font-size: 14px;');
      console.log(`%c📞 Phone: ${phoneNumber}`, 'color: #10b981; font-weight: bold;');
      console.log(`%c🔑 OTP: ${otp}`, 'color: #f59e0b; font-size: 24px; font-weight: bold; padding: 5px; background: #1f2937; border-radius: 4px;');
      console.log('%c⏰ Valid for 10 minutes', 'color: #8b5cf6; font-style: italic;');
      console.log('────────────────────────────────────────');
      
      // Show toast with OTP
      toast.success(
        <div className="space-y-2">
          <p className="font-semibold">OTP Generated Successfully</p>
          <p className="text-sm text-gray-600">
            OTP for: {phoneNumber}
          </p>
          <div className="text-xs bg-gray-100 p-2 rounded font-mono mt-2">
            🔑 OTP: <span className="font-bold text-orange-600">{otp}</span>
            <br />
            <span className="text-gray-500">Check browser console (F12 → Console) for details</span>
          </div>
        </div>,
        {
          duration: 10000,
          icon: '📱',
        }
      );
      
      setStep('otp');
      setTimer(60);
      setCanResend(false);
    } catch (error: any) {
      console.error('Error generating OTP:', error);
      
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

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const API_BASE = getApiBaseUrl();
      const fullUrl = `${API_BASE}/api/auth/verify-phone-otp`;
      
      console.log('🔍 Verify Mobile OTP:', { url: fullUrl, otp: formData.otp });
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          mobile: formData.phone,
          otp: formData.otp 
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        // Store token and login
        localStorage.setItem('token', data.token);
        localStorage.setItem('refreshToken', data.refreshToken);
        
        toast.success('🎉 Login successful!', {
          duration: 3000,
        });
        
        // Refresh page to trigger auth context update
        window.location.href = data.user.role === 'hr' ? '/dashboard' : '/candidate/dashboard';
      } else {
        throw new Error(data.message || 'Invalid OTP');
      }
    } catch (error: any) {
      console.error('OTP verification error:', error);
      toast.error(error.message || 'OTP verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setIsLoading(true);
    
    try {
      const API_BASE = getApiBaseUrl();
      const fullUrl = `${API_BASE}/api/auth/request-phone-otp`;
      
      console.log('🔄 Resend Mobile OTP:', fullUrl);
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          mobile: formData.phone,
          countryCode: formData.countryCode 
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        const otp = data.data.otp;
        setTimer(60);
        setCanResend(false);
        
        // Show new OTP in console
        console.log('%c🔄 NEW MOBILE OTP', 'background: linear-gradient(to right, #8b5cf6, #ec4899); color: white; padding: 10px; border-radius: 5px; font-size: 14px;');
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
                <Smartphone className="w-6 h-6 text-white" />
              </motion.div>
              <span className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                HireGen AI
              </span>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              {step === 'phone' ? 'Mobile Login' : 'Verify OTP'}
            </h1>
            <p className="text-gray-600 mt-2">
              {step === 'phone' 
                ? 'Enter your mobile number to receive OTP' 
                : 'Enter the 6-digit code sent to your phone'}
            </p>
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

          {step === 'phone' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
            >
              <form onSubmit={handlePhoneSubmit} className="space-y-6">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-3">
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity }}
                      >
                        <Phone className="text-gray-400 w-5 h-5" />
                      </motion.div>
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
                      id="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => {
                        const formatted = formatPhoneNumber(e.target.value);
                        setFormData({ ...formData, phone: formatted });
                      }}
                      className="w-full pl-36 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                      placeholder="9876543210"
                      maxLength={10}
                    />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading || formData.phone.length !== 10}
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
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </motion.button>

                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-center space-x-6">
                    <Link
                      to="/login"
                      className="text-sm text-gray-600 hover:text-orange-500 transition-colors flex items-center space-x-2"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Email Login</span>
                    </Link>
                    <span className="text-gray-300">•</span>
                    <Link
                      to="/signup"
                      className="text-sm text-gray-600 hover:text-orange-500 transition-colors"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              </form>
            </motion.div>
          )}

          {step === 'otp' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
            >
              {/* Time Display */}
              <div className="text-center mb-2">
                <p className="text-sm text-gray-500">{currentTime}</p>
              </div>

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
                  <Smartphone className="w-10 h-10 text-orange-500" />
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
                    className="text-sm text-orange-500 mt-2 font-medium flex items-center justify-center space-x-2"
                  >
                    <Clock className="w-4 h-4" />
                    <span>Expires in {formatTime(timer)}</span>
                  </motion.p>
                )}
              </div>

              <form onSubmit={handleOTPSubmit} className="space-y-6">
                <div className="relative">
                  <input
                    type={otpVisible ? "text" : "password"}
                    required
                    value={formData.otp}
                    onChange={(e) => {
                      const otp = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setFormData({ ...formData, otp });
                    }}
                    className="w-full px-4 py-3 text-center text-2xl tracking-widest bg-gray-50 border border-gray-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all font-bold"
                    placeholder="000000"
                    maxLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setOtpVisible(!otpVisible)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-orange-500"
                  >
                    {otpVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isLoading || formData.otp.length !== 6}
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

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="text-orange-500 hover:text-orange-600 font-medium flex items-center space-x-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Change number</span>
                  </button>
                </div>
              </form>

              {/* OTP Input Guide */}
              <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center justify-between">
                  {['1', '2', '3', '4', '5', '6'].map((digit, i) => (
                    <div
                      key={i}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        formData.otp.length > i 
                          ? 'bg-orange-500/20 border border-orange-500/30' 
                          : 'bg-gray-100 border border-gray-300'
                      }`}
                    >
                      <span className={`font-bold ${
                        formData.otp.length > i ? 'text-orange-600' : 'text-gray-500'
                      }`}>
                        {formData.otp[i] || digit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Console Instructions */}
          {step === 'otp' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 bg-gray-900 rounded-xl p-4 border border-gray-700 shadow-2xl"
            >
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
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Right Side - Animation */}
      <div className="hidden lg:block flex-1 relative bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          {/* Floating Numbers */}
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute font-mono font-bold text-orange-300"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                fontSize: `${Math.random() * 20 + 16}px`,
                opacity: Math.random() * 0.3 + 0.1
              }}
              animate={{
                y: [0, -100, 0],
                x: [0, Math.random() * 50 - 25, 0],
                rotate: [0, 360]
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                ease: "linear"
              }}
            >
              {Math.floor(Math.random() * 10)}
            </motion.div>
          ))}
        </div>

        {/* Main Content */}
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="relative">
            {/* Phone Visualization */}
            <motion.div
              animate={{ 
                rotateY: [0, 5, -5, 0],
                rotateX: [0, 3, -3, 0]
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity,
                repeatType: "reverse" 
              }}
              className="w-80 h-96 bg-gradient-to-br from-white to-gray-50 rounded-[2rem] shadow-2xl border-8 border-gray-900 overflow-hidden relative"
            >
              {/* Phone Notch */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-lg z-20"></div>
              
              {/* Phone Screen */}
              <div className="absolute inset-1 bg-gradient-to-br from-orange-50 to-red-50 rounded-[1.5rem] overflow-hidden">
                {/* Status Bar */}
                <div className="h-8 bg-gradient-to-b from-white/80 to-transparent px-4 flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs font-bold text-gray-700">{currentTime}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="flex items-center">
                      {[...Array(4)].map((_, i) => (
                        <div
                          key={i}
                          className="w-1 h-3 bg-orange-500 rounded-full mx-0.5"
                          style={{ height: `${3 + i * 2}px` }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-gray-600">4G</span>
                  </div>
                </div>

                {/* SMS Messages */}
                <div className="p-4">
                  <div className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1 }}
                      className="bg-white rounded-2xl rounded-tl-none p-3 max-w-[80%] shadow-sm"
                    >
                      <p className="text-sm text-gray-700">
                        Your verification code is:
                      </p>
                    </motion.div>

                    {step === 'otp' && (
                      <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.5 }}
                        className="ml-auto max-w-[80%]"
                      >
                        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl rounded-tr-none p-4">
                          <div className="flex space-x-2">
                            {[...Array(6)].map((_, i) => (
                              <motion.div
                                key={i}
                                animate={{ 
                                  scale: [1, 1.2, 1],
                                  backgroundColor: ['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.4)', 'rgba(255, 255, 255, 0.2)']
                                }}
                                transition={{ 
                                  duration: 2, 
                                  repeat: Infinity,
                                  delay: i * 0.2 
                                }}
                                className="w-8 h-8 bg-white/30 rounded-lg flex items-center justify-center"
                              >
                                <span className="text-lg font-bold text-white">
                                  {formData.otp[i] || 'X'}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 2 }}
                      className="bg-white rounded-2xl rounded-tl-none p-3 max-w-[80%] shadow-sm"
                    >
                      <p className="text-xs text-gray-600">
                        Enter this code in the verification screen
                      </p>
                    </motion.div>
                  </div>

                  {/* Console Mode Indicator */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="mt-6 p-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-lg border border-orange-300/30"
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <Terminal className="w-4 h-4 text-orange-600" />
                      <span className="text-xs font-medium text-orange-700">
                        OTP available in browser console
                      </span>
                    </div>
                  </motion.div>
                </div>

                {/* Security Icons */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center justify-between">
                    {[
                      { icon: <Shield className="w-5 h-5" />, color: 'from-orange-400 to-red-400' },
                      { icon: <Key className="w-5 h-5" />, color: 'from-orange-500 to-red-500' },
                      { icon: <Terminal className="w-5 h-5" />, color: 'from-orange-600 to-red-600' }
                    ].map((item, index) => (
                      <motion.div
                        key={index}
                        animate={{ 
                          y: [0, -8, 0],
                          rotate: [0, 10, -10, 0]
                        }}
                        transition={{ 
                          duration: 3, 
                          repeat: Infinity,
                          delay: index * 0.5 
                        }}
                        className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center shadow-lg`}
                      >
                        <div className="text-white">
                          {item.icon}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Glow Effect */}
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.1, 0.3, 0.1]
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity,
                ease: "easeInOut" 
              }}
              className="absolute inset-0 bg-gradient-to-r from-orange-400/20 via-red-400/20 to-pink-400/20 blur-2xl -z-10"
            />
          </div>
        </div>

        {/* Console Emulation */}
        {step === 'otp' && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="absolute bottom-8 left-8 right-8"
          >
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-4 border border-gray-700 shadow-2xl">
              <div className="flex items-center space-x-2 mb-3">
                <div className="flex space-x-1">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-sm text-gray-400 font-mono">console.log</span>
              </div>
              <div className="font-mono text-xs space-y-2">
                <div className="text-green-400">
                  <span className="text-purple-400">▶</span> OTP Generated Successfully
                </div>
                <div className="text-cyan-400 pl-4">
                  Phone: {formData.countryCode} {formData.phone}
                </div>
                <motion.div
                  animate={{ backgroundColor: ['#1f2937', '#374151', '#1f2937'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="bg-gray-800 p-2 rounded"
                >
                  <span className="text-yellow-300">OTP:</span>
                  <span className="ml-2 text-orange-300 font-bold text-lg">
                    {formData.otp ? `[${formData.otp}]` : '[ Check console ]'}
                  </span>
                </motion.div>
                <div className="text-gray-500 text-xs italic">
                  // Press F12 → Console tab for actual OTP
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Floating Elements */}
        {['📱', '🔐', '✅', '⚡', '🎯'].map((emoji, i) => (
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

export default OTPMobileLogin;