// src/pages/ForgotPassword.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Smartphone, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const ForgotPassword: React.FC = () => {
  const [step, setStep] = useState<'init' | 'otp' | 'reset'>('init');
  const [method, setMethod] = useState<'email' | 'mobile'>('email');
  const [formData, setFormData] = useState({
    email: '',
    mobile: '',
    countryCode: '+91',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();

  const isDevelopment = import.meta.env.MODE === 'development';

// Update the handleInitSubmit function in ForgotPassword.tsx
const handleInitSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (method === 'email' && !formData.email) {
    toast.error('Please enter your email');
    return;
  }
  
  if (method === 'mobile' && formData.mobile.length !== 10) {
    toast.error('Please enter a valid 10-digit mobile number');
    return;
  }

  setIsLoading(true);

  try {
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://neuzen-backend.onrender.com';
    
    const requestBody = method === 'email' 
      ? { email: formData.email }
      : { 
          mobile: formData.mobile,
          countryCode: formData.countryCode 
        };

    const response = await fetch(`${API_BASE}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    
    if (response.ok) {
      toast.success(
        <div className="space-y-2">
          <p className="font-semibold">OTP Generated Successfully</p>
          <p className="text-sm text-gray-600">
            OTP has been generated and logged to server console
          </p>
          <p className="text-xs text-blue-600 font-medium">
            💡 Check the Render server logs for OTP: {data.data?.otp}
          </p>
        </div>,
        {
          duration: 8000,
          icon: '🔐',
        }
      );
      
      // Also log to browser console for developer convenience
      console.log('%c🔐 PASSWORD RESET OTP', 'background: #4CAF50; color: white; padding: 5px; border-radius: 3px;');
      console.log('Method:', method);
      console.log('Contact:', method === 'email' ? formData.email : `${formData.countryCode} ${formData.mobile}`);
      console.log('OTP from API:', data.data?.otp);
      console.log('Server response:', data);
      
      setStep('otp');
      setOtpSent(true);
    } else {
      throw new Error(data.message || 'Failed to generate OTP');
    }
  } catch (error: any) {
    console.error('Forgot password error:', error);
    toast.error(error.message || 'An error occurred. Please try again.');
  } finally {
    setIsLoading(false);
  }
};

// Update the handleOTPSubmit function in ForgotPassword.tsx
const handleOTPSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (formData.otp.length !== 6) {
    toast.error('Please enter a valid 6-digit OTP');
    return;
  }

  setIsLoading(true);

  try {
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://neuzen-backend.onrender.com';
    
    const requestBody = method === 'email' 
      ? { 
          email: formData.email,
          otp: formData.otp
        }
      : { 
          mobile: formData.mobile,
          countryCode: formData.countryCode,
          otp: formData.otp
        };

    console.log('Verifying reset OTP:', requestBody);

    const response = await fetch(`${API_BASE}/api/auth/verify-reset-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('OTP verified successfully:', data);
      toast.success('OTP verified! Please set your new password');
      setStep('reset');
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

// Update the handleResetSubmit function
const handleResetSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (formData.newPassword !== formData.confirmPassword) {
    toast.error('Passwords do not match');
    return;
  }

  if (formData.newPassword.length < 6) {
    toast.error('Password must be at least 6 characters');
    return;
  }

  setIsLoading(true);

  try {
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://neuzen-backend.onrender.com';
    
    const requestBody = method === 'email' 
      ? { 
          email: formData.email,
          otp: formData.otp,
          password: formData.newPassword
        }
      : { 
          mobile: formData.mobile,
          countryCode: formData.countryCode,
          otp: formData.otp,
          password: formData.newPassword
        };

    console.log('Resetting password with:', {
      method,
      contact: method === 'email' ? formData.email : formData.mobile,
      otpLength: formData.otp.length,
      passwordLength: formData.newPassword.length
    });

    const response = await fetch(`${API_BASE}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    
    if (response.ok) {
      toast.success('Password reset successfully! Please login with new password');
      navigate('/login');
    } else {
      console.error('Reset password failed:', data);
      throw new Error(data.message || 'Failed to reset password');
    }
  } catch (error: any) {
    console.error('Reset password error:', error);
    toast.error(error.message || 'Failed to reset password');
  } finally {
    setIsLoading(false);
  }
};

 

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center space-x-2 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">AI</span>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              HireGen AI
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            {step === 'init' ? 'Reset Password' : step === 'otp' ? 'Verify OTP' : 'Set New Password'}
          </h1>
          <p className="text-gray-600 mt-2">
            {step === 'init' 
              ? 'Choose how you want to reset your password'
              : step === 'otp'
              ? `Enter OTP from browser console`
              : 'Create a strong new password'
            }
          </p>
        </div>

        {isDevelopment && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-start space-x-2">
              <div className="bg-blue-100 p-1 rounded">
                <Shield className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-blue-800">Development Mode Active</p>
                <p className="text-xs text-blue-700 mt-1">
                  OTPs appear in browser console (F12 → Console) only
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 'init' ? (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {/* Method Selection */}
            <div className="flex space-x-2 mb-6">
              <button
                type="button"
                onClick={() => setMethod('email')}
                className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                  method === 'email'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </button>
              <button
                type="button"
                onClick={() => setMethod('mobile')}
                className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                  method === 'mobile'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Mobile</span>
              </button>
            </div>

            <form onSubmit={handleInitSubmit} className="space-y-6">
              {method === 'email' ? (
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 focus:ring-opacity-50 transition-all"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <select
                      value={formData.countryCode}
                      onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                      className="absolute left-12 top-1/2 transform -translate-y-1/2 bg-transparent text-gray-700 focus:outline-none text-sm font-medium"
                    >
                      <option value="+91">+91 IN</option>
                      <option value="+1">+1 US</option>
                      <option value="+44">+44 UK</option>
                    </select>
                    <input
                      id="mobile"
                      type="tel"
                      required
                      value={formData.mobile}
                      onChange={(e) => {
                        const formatted = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setFormData({ ...formData, mobile: formatted });
                      }}
                      className="w-full pl-20 pr-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 focus:ring-opacity-50 transition-all"
                      placeholder="9876543210"
                      maxLength={10}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || (method === 'email' ? !formData.email : formData.mobile.length !== 10)}
                className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                {isLoading ? 'Generating...' : 'Generate OTP'}
              </button>

              <div className="text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center text-sm text-gray-600 hover:text-orange-500 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Login
                </Link>
              </div>
            </form>
          </div>
        ) : step === 'otp' ? (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
              <p className="text-sm font-medium text-orange-800 mb-2">💻 Console Instructions:</p>
              <ol className="text-xs text-orange-700 space-y-1 list-decimal list-inside">
                <li>Press F12 to open browser DevTools</li>
                <li>Go to "Console" tab</li>
                <li>Look for OTP with colored background</li>
                <li>Enter OTP in the form below</li>
              </ol>
            </div>

            <form onSubmit={handleOTPSubmit} className="space-y-6">
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                  6-digit OTP
                </label>
                <input
                  id="otp"
                  type="text"
                  required
                  value={formData.otp}
                  onChange={(e) => {
                    const otp = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setFormData({ ...formData, otp });
                  }}
                  className="w-full px-4 py-4 text-center text-2xl tracking-widest bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                  placeholder="000000"
                  maxLength={6}
                />
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Enter the 6-digit OTP from browser console
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || formData.otp.length !== 6}
                className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStep('init')}
                  className="text-sm text-gray-600 hover:text-orange-500 transition-colors"
                >
                  ← Use different {method === 'email' ? 'email' : 'phone'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <form onSubmit={handleResetSubmit} className="space-y-6">
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  required
                  value={formData.newPassword}
                  onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                  className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                  placeholder="Enter new password (min 6 chars)"
                  minLength={6}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                  placeholder="Confirm new password"
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !formData.newPassword || !formData.confirmPassword || formData.newPassword !== formData.confirmPassword}
                className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          </div>
        )}

        {/* Console Helper */}
        {isDevelopment && step === 'otp' && (
          <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-xl">
            <button
              onClick={() => {
                console.log('%c🔐 OTP HELPER', 'background: #9C27B0; color: white; padding: 5px; border-radius: 3px;');
                console.log('Current OTP input:', formData.otp);
                console.log('Method:', method);
                console.log(method === 'email' ? 'Email:' + formData.email : 'Phone:' + formData.countryCode + ' ' + formData.mobile);
              }}
              className="w-full py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-all"
            >
              Debug OTP Input (Check Console)
            </button>
          </div>
        )}

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Need help?{' '}
            <Link to="/contact" className="text-orange-500 hover:text-orange-600 font-medium">
              Contact Support
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;