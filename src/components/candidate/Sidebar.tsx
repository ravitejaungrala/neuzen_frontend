// src/components/candidate/Sidebar.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  User, 
  Search, 
  Briefcase, 
  LogOut,
  ChevronDown,
  Brain,
  FileText,
  Zap,
  Award,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import PricingModal from '../common/PricingModal'; 

const CandidateSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [hasAIReport, setHasAIReport] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check if user has AI analysis
  useEffect(() => {
    const checkAIReport = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token && user) {
          const response = await axios.get('/api/candidate/ai-analysis', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setHasAIReport(response.data.status === 'success');
        }
      } catch (error) {
        setHasAIReport(false);
      }
    };
    
    if (user) {
      checkAIReport();
    }
  }, [user]);

  // Handle hover events for auto-collapse
  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
    }
    
    setIsHovering(true);
    if (isCollapsed) {
      hoverTimeoutRef.current = setTimeout(() => {
        setIsCollapsed(false);
      }, 150); // Small delay before opening
    }
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    
    setIsHovering(false);
    
    // Only auto-collapse if not manually toggled open
    if (!isProfileOpen) {
      leaveTimeoutRef.current = setTimeout(() => {
        setIsCollapsed(true);
      }, 300); // Delay before closing
    }
  };

  // Handle click to manually toggle
  const handleManualToggle = () => {
    setIsCollapsed(!isCollapsed);
    // Clear any pending hover/leave timeouts
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
    }
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
      if (leaveTimeoutRef.current) {
        clearTimeout(leaveTimeoutRef.current);
      }
    };
  }, []);

  const mainMenuItems = [
    { 
      icon: LayoutDashboard, 
      label: 'Dashboard', 
      path: '/dashboard',
      description: 'Overview and insights'
    },
    { 
      icon: User, 
      label: 'Profile', 
      path: '/profile',
      description: 'Manage your profile'
    },
    { 
      icon: Search, 
      label: 'Job Search', 
      path: '/jobs',
      description: 'Find new opportunities'
    },
    { 
      icon: Briefcase, 
      label: 'Applications', 
      path: '/applications',
      description: 'Track your applications'
    },
    { 
      icon: Brain, 
      label: 'AI Analysis', 
      path: '/ai-analysis',
      description: 'Resume insights & improvement',
      badge: hasAIReport ? 'New' : null
    },
  ];

  const secondaryMenuItems = [
    { 
      icon: Settings, 
      label: 'Settings', 
      path: '/settings'
    },
  ];

  const aiToolsMenu = [
    {
      icon: Brain,
      label: 'AI Resume Analysis',
      path: '/ai-analysis',
      description: 'Get detailed resume feedback'
    },
    {
      icon: Zap,
      label: 'Skill Recommendations',
      path: '/ai-analysis#skills',
      description: 'Personalized skill suggestions'
    },
    {
      icon: Award,
      label: 'Career Path',
      path: '/ai-analysis#career',
      description: 'AI-powered career guidance'
    },
    {
      icon: FileText,
      label: 'Report History',
      path: '/ai-analysis/history',
      description: 'View past analyses'
    }
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => {
    if (path === '/ai-analysis') {
      return location.pathname.startsWith('/ai-analysis');
    }
    return location.pathname === path;
  };

  const sidebarWidth = isCollapsed ? 'w-20' : 'w-80';
  const logoCollapsedClass = isCollapsed ? 'p-4' : 'p-6';
  const profileCollapsedClass = isCollapsed ? 'p-2' : 'p-4';
  const contentCollapsedClass = isCollapsed ? 'p-2' : 'p-4';
  const footerCollapsedClass = isCollapsed ? 'p-2' : 'p-4';

  return (
    <>
      {/* Overlay for mobile or when sidebar is collapsed and hovering */}
      {isCollapsed && isHovering && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-10 z-40 lg:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      <motion.div
        ref={sidebarRef}
        initial={{ x: -300, opacity: 0 }}
        animate={{ 
          x: 0, 
          opacity: 1,
          width: isCollapsed ? 80 : 320
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed lg:relative bg-surface border-r border-gray-200 h-screen flex flex-col overflow-hidden z-50 ${sidebarWidth} transition-all duration-300`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Toggle Button */}
        <button
          onClick={handleManualToggle}
          className="absolute -right-3 top-6 z-10 w-6 h-6 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3 h-3" />
          ) : (
            <ChevronLeft className="w-3 h-3" />
          )}
        </button>

        {/* Logo */}
        <div className={`border-b border-gray-200 ${logoCollapsedClass}`}>
          <Link to="/dashboard" className="flex items-center space-x-3 group">
            <motion.div
              whileHover={{ rotate: 10 }}
              className={`${isCollapsed ? 'w-8 h-8' : 'w-10 h-10'} bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center flex-shrink-0`}
            >
              <Brain className={`${isCollapsed ? 'w-4 h-4' : 'w-5 h-5'} text-white`} />
            </motion.div>
            {!isCollapsed && (
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  HireGen AI
                </h1>
                <p className="text-xs text-gray-500">Candidate Portal</p>
              </div>
            )}
          </Link>
        </div>

        {/* User Profile */}
        <div className={`border-b border-gray-200 ${profileCollapsedClass}`}>
          <div 
            className={`flex items-center ${isCollapsed ? 'justify-center p-2' : 'space-x-3 p-3'} rounded-2xl hover:bg-gray-50 cursor-pointer transition-all`}
            onClick={() => setIsProfileOpen(!isProfileOpen)}
          >
            <div className="relative">
              <div className={`${isCollapsed ? 'w-8 h-8' : 'w-12 h-12'} bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center flex-shrink-0`}>
                <span className="text-white font-bold text-lg">
                  {user?.fullName?.charAt(0).toUpperCase() || 'C'}
                </span>
              </div>
              {!isCollapsed && hasAIReport && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 truncate">
                  {user?.fullName || 'Candidate'}
                </div>
                <div className="text-sm text-gray-500 truncate flex items-center space-x-1">
                  <span>Candidate</span>
                  {hasAIReport && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                      AI Analyzed
                    </span>
                  )}
                </div>
              </div>
            )}
            {!isCollapsed && (
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
            )}
          </div>

          {/* Profile Dropdown */}
          <AnimatePresence>
            {!isCollapsed && isProfileOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 space-y-1 overflow-hidden"
              >
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"
                >
                  <User className="w-4 h-4" />
                  <span>Edit Profile</span>
                </Link>
                <Link
                  to="/profile#resume"
                  className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>Manage Resume</span>
                </Link>
                <div className="px-4 py-2 text-xs text-gray-500 border-t border-gray-100 pt-2">
                  Last login: Today
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Main Navigation */}
        <div className={`flex-1 ${contentCollapsedClass} space-y-1 overflow-y-auto`}>
          {/* AI Tools Section */}
          <div className="mb-4">
            {!isCollapsed && (
              <div className="px-4 py-2">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  AI Tools
                </h3>
              </div>
            )}
            
            <Link to="/ai-analysis">
              <motion.div
                whileHover={{ scale: 1.02, x: 4 }}
                className={`flex items-center ${isCollapsed ? 'justify-center p-3' : 'space-x-3 px-4 py-3'} rounded-2xl transition-all mb-2 relative ${
                  isActive('/ai-analysis')
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <div className="relative">
                  <Brain className={isCollapsed ? "w-5 h-5" : "w-5 h-5"} />
                  {!isCollapsed && hasAIReport && !isActive('/ai-analysis') && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                  )}
                </div>
                {!isCollapsed && (
                  <div className="flex-1">
                    <div className="font-medium flex items-center justify-between">
                      <span>AI Analysis</span>
                      {hasAIReport && !isActive('/ai-analysis') && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                          New
                        </span>
                      )}
                    </div>
                    <div className={`text-xs ${isActive('/ai-analysis') ? 'text-orange-100' : 'text-gray-500'}`}>
                      Resume insights & improvement
                    </div>
                  </div>
                )}
              </motion.div>
            </Link>
            
            {/* AI Sub-menu */}
            {!isCollapsed && isActive('/ai-analysis') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="ml-4 pl-4 border-l border-gray-200 space-y-1"
              >
                {aiToolsMenu.map((item, index) => (
                  <Link
                    key={index}
                    to={item.path}
                    className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"
                  >
                    <item.icon className="w-4 h-4" />
                    <div>
                      <div>{item.label}</div>
                      <div className="text-xs text-gray-500">{item.description}</div>
                    </div>
                  </Link>
                ))}
              </motion.div>
            )}
          </div>

          {/* Main Navigation Section */}
          <div>
            {!isCollapsed && (
              <div className="px-4 py-2">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Navigation
                </h3>
              </div>
            )}
            
            {mainMenuItems
              .filter(item => item.path !== '/ai-analysis')
              .map((item) => (
                <Link key={item.path} to={item.path}>
                  <motion.div
                    whileHover={{ scale: 1.02, x: 4 }}
                    className={`flex items-center ${isCollapsed ? 'justify-center p-3' : 'space-x-3 px-4 py-3'} rounded-2xl transition-all mb-1 ${
                      isActive(item.path)
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <item.icon className={isCollapsed ? "w-5 h-5" : "w-5 h-5"} />
                    {!isCollapsed && (
                      <div className="flex-1">
                        <div className="font-medium flex items-center justify-between">
                          <span>{item.label}</span>
                          {item.badge && !isActive(item.path) && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div className={`text-xs ${isActive(item.path) ? 'text-blue-100' : 'text-gray-500'}`}>
                          {item.description}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </Link>
              ))}
          </div>

          {/* Settings Navigation */}
          <div className="mt-6">
            {secondaryMenuItems.map((item) => (
              <Link key={item.path} to={item.path}>
                <motion.div
                  whileHover={{ scale: 1.02, x: 4 }}
                  className={`flex items-center ${isCollapsed ? 'justify-center p-3' : 'space-x-3 px-4 py-3'} rounded-2xl transition-all mb-1 ${
                    isActive(item.path)
                      ? 'bg-gray-100 text-gray-900'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className={isCollapsed ? "w-5 h-5" : "w-5 h-5"} />
                  {!isCollapsed && (
                    <div className="flex-1">
                      <div className="font-medium flex items-center justify-between">
                        <span>{item.label}</span>
                      </div>
                    </div>
                  )}
                </motion.div>
              </Link>
            ))}
          </div>

          {/* Quick Stats */}
          {!isCollapsed && (
            <div className="mt-6 px-4">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4 border border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Profile Status</h4>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Profile Complete</span>
                      <span>85%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>AI Score</span>
                      <span className="font-semibold text-orange-600">92</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-orange-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/ai-analysis')}
                  className="mt-3 w-full px-3 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium rounded-xl hover:shadow-lg transition-all"
                >
                  Improve Profile
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`border-t border-gray-200 space-y-3 ${footerCollapsedClass}`}>
          {/* Upgrade Banner */}
          {!isCollapsed && (
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-3 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold">PRO FEATURES</div>
                  <div className="text-sm">Unlock Advanced AI</div>
                </div>
                <Zap className="w-4 h-4" />
              </div>
              <button 
                onClick={() => setShowPricingModal(true)}
                className="mt-2 w-full px-3 py-1.5 bg-white text-purple-600 text-xs font-semibold rounded-lg hover:bg-gray-100 transition-all"
              >
                Upgrade Now
              </button>
            </div>
          )}

          {/* Logout */}
          <motion.button
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center p-2' : 'justify-center space-x-2 px-4 py-3'} rounded-2xl text-gray-600 hover:text-red-600 hover:bg-red-50 transition-all`}
          >
            <LogOut className={isCollapsed ? "w-5 h-5" : "w-5 h-5"} />
            {!isCollapsed && (
              <span className="font-medium">Logout</span>
            )}
          </motion.button>

          {/* Footer Note */}
          {!isCollapsed && (
            <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100">
              <div>HireGen AI v2.0</div>
              <div className="mt-1">AI-Powered Recruitment</div>
            </div>
          )}
        </div>

        {/* Add Pricing Modal */}
        {showPricingModal && (
          <PricingModal
            isOpen={showPricingModal}
            onClose={() => setShowPricingModal(false)}
            userType="candidate"
          />
        )}
      </motion.div>

      {/* Main content wrapper styles - Removed jsx prop and fixed as regular style tag */}
      <style>
        {`
          .main-content-candidate {
            margin-left: ${isCollapsed ? '80px' : '320px'};
            transition: margin-left 0.3s ease-in-out;
            width: calc(100% - ${isCollapsed ? '80px' : '320px'});
          }
          
          @media (max-width: 1024px) {
            .main-content-candidate {
              margin-left: 0;
              width: 100%;
            }
          }
        `}
      </style>
    </>
  );
};

export default CandidateSidebar;