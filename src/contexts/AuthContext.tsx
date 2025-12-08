// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';

interface User {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  role: 'hr' | 'candidate';
  companyName?: string;
  avatar?: string;
  isVerified: boolean;
  profile?: any;
  preferences?: any;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithMobileOTP: (mobile: string) => Promise<void>;
  signup: (userData: any) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  socket: Socket | null;
  updateUserProfile: (data: any) => Promise<void>;
  isProduction: boolean;
  getApiBaseUrl: () => string;
  getWsUrl: () => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to get API base URL
export const getApiBaseUrl = () => {
  // Always use environment variable if available
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // In production, use the Render backend URL
  if (import.meta.env.PROD) {
    return 'https://neuzen-backend.onrender.com';
  }
  
  // In development, use empty string (vite proxy will handle)
  return '';
};

// Helper function to get WebSocket URL - FIXED
export const getWsUrl = () => {
  // Use environment variable if available
  if (import.meta.env.VITE_WS_URL) {
    return import.meta.env.VITE_WS_URL;
  }
  
  // In production, use wss (WebSocket Secure) with your Render backend
  if (import.meta.env.PROD) {
    return 'wss://neuzen-backend.onrender.com';
  }
  
  // In development, use localhost with port 5000 (your backend port)
  return 'ws://localhost:5000';
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [socket, setSocket] = useState<Socket | null>(null);
  const isProduction = import.meta.env.PROD;

  // Initialize axios configuration
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    
    // Set base URL for axios
    const baseUrl = getApiBaseUrl();
    if (baseUrl) {
      axios.defaults.baseURL = baseUrl;
      console.log('🔧 Axios base URL set to:', baseUrl);
    } else {
      console.log('🔧 Axios using proxy (development mode)');
    }
    
    // Configure axios defaults
    axios.defaults.timeout = 30000;
    axios.defaults.headers.common['Content-Type'] = 'application/json';
    
    checkAuthStatus();
  }, []);

  const setupSocket = (userId: string) => {
    try {
      const token = localStorage.getItem('token');
      const wsUrl = getWsUrl();
      
      console.log('🔌 Setting up WebSocket connection to:', wsUrl);
      
      // Only setup socket if we have a token and userId
      if (!token || !userId) {
        console.log('⚠️ No token or userId, skipping WebSocket setup');
        return null;
      }
      
      const socketInstance = io(wsUrl, {
        auth: { token },
        transports: ['websocket', 'polling'],
        secure: isProduction,
        reconnection: true,
        reconnectionAttempts: 3, // Reduced attempts
        reconnectionDelay: 1000,
        timeout: 10000,
        // Only connect if we're in a valid environment
        autoConnect: wsUrl.includes('localhost') || wsUrl.includes('onrender.com')
      });

      socketInstance.on('connect', () => {
        console.log('✅ Socket connected:', socketInstance.id);
        socketInstance.emit('join-room', `user-${userId}`);
      });

      socketInstance.on('connect_error', (error) => {
        console.warn('⚠️ Socket connection error (non-critical):', error.message);
        // Don't set socket to null, keep trying in background
      });

      socketInstance.on('disconnect', (reason) => {
        console.log('🔌 Socket disconnected:', reason);
      });

      setSocket(socketInstance);
      return socketInstance;
    } catch (error) {
      console.warn('⚠️ WebSocket setup failed (non-critical):', error);
      return null;
    }
  };

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('🔍 No token found, user not logged in');
        setIsLoading(false);
        return;
      }

      console.log('🔍 Checking auth status with token');
      const response = await axios.get('/api/auth/profile');
      
      if (response.data.status === 'success' && response.data.data?.user) {
        const userData = response.data.data.user;
        console.log('✅ User authenticated:', userData.email);
        
        setUser({
          _id: userData.id || userData._id,
          fullName: userData.fullName,
          email: userData.email,
          mobile: userData.mobile,
          role: userData.role,
          companyName: userData.companyName,
          avatar: userData.avatar,
          isVerified: userData.isVerified,
          profile: userData.profile,
          preferences: userData.preferences
        });
        
        // Setup WebSocket in background (non-blocking)
        setTimeout(() => {
          setupSocket(userData.id || userData._id);
        }, 1000);
      } else {
        console.log('❌ Invalid auth response, clearing token');
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        delete axios.defaults.headers.common['Authorization'];
      }
    } catch (error: any) {
      console.warn('⚠️ Auth check warning:', error.message);
      // Don't clear tokens on network errors, only on auth errors
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        delete axios.defaults.headers.common['Authorization'];
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      console.log('🔑 Attempting login for:', email);
      const response = await axios.post('/api/auth/login', { email, password });
     
      if (response.data.status === 'success') {
        const { token, refreshToken, user: userData } = response.data;
        
        console.log('✅ Login successful, storing tokens');
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser({
          _id: userData.id || userData._id,
          fullName: userData.fullName,
          email: userData.email,
          mobile: userData.mobile,
          role: userData.role,
          companyName: userData.companyName,
          avatar: userData.avatar,
          isVerified: userData.isVerified
        });
        
        // Setup WebSocket after successful login
        setTimeout(() => {
          setupSocket(userData.id || userData._id);
        }, 500);
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
      console.error('❌ Login error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  const loginWithMobileOTP = async (mobile: string) => {
    try {
      console.log('📱 Attempting mobile login for:', mobile);
      const response = await axios.post('/api/auth/login-with-phone', { mobile });
      
      if (response.data.status === 'success') {
        const { token, refreshToken, user: userData } = response.data;
        
        console.log('✅ Mobile login successful');
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser({
          _id: userData.id || userData._id,
          fullName: userData.fullName,
          email: userData.email,
          mobile: userData.mobile,
          role: userData.role,
          companyName: userData.companyName,
          avatar: userData.avatar,
          isVerified: userData.isVerified
        });
        
        // Setup WebSocket after successful login
        setTimeout(() => {
          setupSocket(userData.id || userData._id);
        }, 500);
      } else {
        throw new Error(response.data.message || 'Mobile login failed');
      }
    } catch (error: any) {
      console.error('❌ Mobile login error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Mobile login failed');
    }
  };

  const signup = async (userData: any) => {
    try {
      console.log('📝 Attempting signup for:', userData.email);
      const response = await axios.post('/api/auth/register', userData);
      
      if (response.data.status === 'success') {
        const { token, refreshToken, user: newUser } = response.data;
        
        console.log('✅ Signup successful');
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser({
          _id: newUser.id || newUser._id,
          fullName: newUser.fullName,
          email: newUser.email,
          mobile: newUser.mobile,
          role: newUser.role,
          companyName: newUser.companyName,
          avatar: newUser.avatar,
          isVerified: newUser.isVerified
        });
        
        // Setup WebSocket after successful signup
        setTimeout(() => {
          setupSocket(newUser.id || newUser._id);
        }, 500);
      } else {
        throw new Error(response.data.message || 'Signup failed');
      }
    } catch (error: any) {
      console.error('❌ Signup error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Signup failed');
    }
  };

  const logout = () => {
    console.log('👋 Logging out user');
    
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
    
    // Redirect to login page after a short delay
    setTimeout(() => {
      window.location.href = '/login';
    }, 100);
  };

  const updateUserProfile = async (data: any) => {
    try {
      console.log('✏️ Updating user profile');
      const response = await axios.put('/api/auth/profile', data);
      
      if (response.data.status === 'success') {
        setUser(prev => ({
          ...prev!,
          ...response.data.data.user
        }));
        console.log('✅ Profile updated successfully');
        return response.data.data.user;
      }
      throw new Error(response.data.message || 'Update failed');
    } catch (error: any) {
      console.error('❌ Profile update error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Update failed');
    }
  };

  // Export helper functions
  const contextGetApiBaseUrl = () => getApiBaseUrl();
  const contextGetWsUrl = () => getWsUrl();

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      loginWithMobileOTP,
      signup, 
      logout, 
      isLoading,
      socket,
      updateUserProfile,
      isProduction,
      getApiBaseUrl: contextGetApiBaseUrl,
      getWsUrl: contextGetWsUrl
    }}>
      {children}
    </AuthContext.Provider>
  );  
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};