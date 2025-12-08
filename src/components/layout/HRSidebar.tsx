// File: src/components/hr/Sidebar.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  BarChart3,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  ChevronDown,
  Brain,
  FileText,
  Zap,
  Award,
  Target,
  Filter,
  PlusCircle,
  Search,
  PieChart,
  TrendingUp,
  UserPlus,
  Mail,
  User,
  FileSearch,
  BarChart,
  LineChart,
  Target as TargetIcon,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import PricingModal from '../common/PricingModal'; 

const HRSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAIToolsOpen, setIsAIToolsOpen] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [stats, setStats] = useState({
    totalCandidates: 0,
    activeJobs: 0,
    interviewsToday: 0,
    unreadMessages: 3,
    aiAnalyses: 0
  });

  // Fetch HR stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/hr/dashboard/stats');
        if (response.data.status === 'success') {
          setStats(prev => ({
            ...prev,
            totalCandidates: response.data.data.stats?.totalCandidates || 0,
            activeJobs: response.data.data.stats?.activeJobs || 0,
            interviewsToday: response.data.data.stats?.interviewsToday || 0,
            aiAnalyses: response.data.data.stats?.aiAnalyses || 0
          }));
        }
      } catch (error) {
        console.log('Using default stats');
      }
    };
    
    if (user) {
      fetchStats();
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
    if (!isProfileOpen && !isAIToolsOpen) {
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
      description: 'Overview and insights',
      badge: null
    },
    { 
      icon: Users, 
      label: 'Candidates', 
      path: '/candidates',
      description: 'Manage all candidates',
      badge: stats.totalCandidates > 0 ? `${stats.totalCandidates}` : null
    },
    { 
      icon: Briefcase, 
      label: 'Job Pipeline', 
      path: '/shortlisted',
      description: 'Track hiring stages',
      badge: null
    },
    { 
      icon: BarChart3, 
      label: 'Analytics', 
      path: '/analytics',
      description: 'Data and insights',
      badge: null
    }
  ];

  const aiToolsMenu = [
    {
      icon: Brain,
      label: 'AI Analysis Hub',
      path: '/hr/ai-analysis',
      description: 'AI-powered candidate insights',
      badge: 'New'
    },
    {
      icon: Zap,
      label: 'Smart Matching',
      path: '/hr/ai-analysis/matching',
      description: 'Intelligent candidate-job match',
      badge: 'AI'
    },
    {
      icon: Target,
      label: 'Predictive Scoring',
      path: '/hr/ai-analysis/scoring',
      description: 'Candidate success prediction',
      badge: 'ML'
    },
    {
      icon: FileText,
      label: 'Resume Parser',
      path: '/hr/ai-analysis/parser',
      description: 'Automated resume analysis',
      badge: 'Auto'
    },
    {
      icon: Award,
      label: 'Skill Insights',
      path: '/hr/ai-analysis/skills',
      description: 'Skills gap analysis',
      badge: 'AI'
    },
    {
      icon: BarChart,
      label: 'AI Reports',
      path: '/hr/ai-analysis/reports',
      description: 'Advanced analytics reports',
      badge: 'New'
    }
  ];

  const jobManagementItems = [
    { 
      icon: PlusCircle, 
      label: 'Post Job', 
      path: '/post-job',
      description: 'Create new job posting'
    },
    // Only Post Job remains - AI Screening has been removed
  ];

  const secondaryMenuItems = [
    { 
      icon: Settings, 
      label: 'Settings', 
      path: '/settings'
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => {
    if (path === '/hr/ai-analysis' || path.startsWith('/hr/ai-analysis/')) {
      return location.pathname.startsWith('/hr/ai-analysis');
    }
    if (path === '/ai-analysis' || path.startsWith('/ai-analysis/')) {
      return location.pathname.startsWith('/ai-analysis');
    }
    return location.pathname === path;
  };

  const toggleAITools = () => {
    setIsAIToolsOpen(!isAIToolsOpen);
    if (!isAIToolsOpen && !location.pathname.startsWith('/hr/ai-analysis')) {
      navigate('/hr/ai-analysis');
    }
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
              className={`${isCollapsed ? 'w-8 h-8' : 'w-10 h-10'} bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center flex-shrink-0`}
            >
              <Brain className={`${isCollapsed ? 'w-4 h-4' : 'w-5 h-5'} text-white`} />
            </motion.div>
            {!isCollapsed && (
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  HireGen AI
                </h1>
                <p className="text-xs text-gray-500">HR Dashboard</p>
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
              <div className={`${isCollapsed ? 'w-8 h-8' : 'w-12 h-12'} bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center flex-shrink-0`}>
                <span className="text-white font-bold text-lg">
                  {user?.fullName?.charAt(0).toUpperCase() || 'H'}
                </span>
              </div>
              {!isCollapsed && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 truncate">
                  {user?.fullName || 'HR Manager'}
                </div>
                <div className="text-sm text-gray-500 truncate flex items-center space-x-1">
                  <span>HR Manager</span>
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                    Pro
                  </span>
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
                  to="/settings"
                  className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                >
                  <Settings className="w-4 h-4" />
                  <span>Account Settings</span>
                </Link>
                <Link
                  to="/settings#company"
                  className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Company Profile</span>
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
              <div className="px-4 py-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center">
                  <Sparkles className="w-3 h-3 mr-2 text-purple-500" />
                  <span>AI Power Tools</span>
                </h3>
                <button
                  onClick={toggleAITools}
                  className="text-xs text-purple-600 hover:text-purple-700"
                >
                  {isAIToolsOpen ? 'Collapse' : 'Expand'}
                </button>
              </div>
            )}
            
            {/* AI Analysis Hub - Main Button */}
            <Link to="/hr/ai-analysis">
              <motion.div
                whileHover={{ scale: 1.02, x: 4 }}
                className={`flex items-center ${isCollapsed ? 'justify-center p-3' : 'space-x-3 px-4 py-3'} rounded-2xl transition-all mb-2 relative ${
                  isActive('/hr/ai-analysis')
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-purple-50'
                }`}
              >
                <div className="relative">
                  <Brain className={isCollapsed ? "w-5 h-5" : "w-5 h-5"} />
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                </div>
                {!isCollapsed && (
                  <div className="flex-1">
                    <div className="font-medium flex items-center justify-between">
                      <span>AI Analysis Hub</span>
                      {!isActive('/hr/ai-analysis') && (
                        <span className="px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className={`text-xs ${isActive('/hr/ai-analysis') ? 'text-purple-100' : 'text-gray-500'}`}>
                      Advanced candidate insights
                    </div>
                  </div>
                )}
              </motion.div>
            </Link>
            
            {/* AI Sub-menu */}
            <AnimatePresence>
              {!isCollapsed && isAIToolsOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="ml-4 pl-4 border-l border-purple-200 space-y-1 mb-4"
                >
                  {aiToolsMenu.slice(1).map((item, index) => (
                    <Link
                      key={index}
                      to={item.path}
                      className="flex items-center space-x-2 px-3 py-2 text-sm rounded-xl transition-all hover:bg-purple-50 hover:text-purple-700"
                    >
                      <item.icon className="w-4 h-4" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-md">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">{item.description}</div>
                      </div>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Main Navigation Section */}
          <div>
            {!isCollapsed && (
              <div className="px-4 py-2">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Core HR
                </h3>
              </div>
            )}
            
            {mainMenuItems.map((item) => (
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

          {/* Job Management */}
          <div>
            {!isCollapsed && (
              <div className="px-4 py-2">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Job Management
                </h3>
              </div>
            )}
            
            {jobManagementItems.map((item) => (
              <Link key={item.path} to={item.path}>
                <motion.div
                  whileHover={{ scale: 1.02, x: 4 }}
                  className={`flex items-center ${isCollapsed ? 'justify-center p-3' : 'space-x-3 px-4 py-3'} rounded-2xl transition-all mb-1 ${
                    isActive(item.path)
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className={isCollapsed ? "w-5 h-5" : "w-5 h-5"} />
                  {!isCollapsed && (
                    <div className="flex-1">
                      <div className="font-medium">{item.label}</div>
                      <div className={`text-xs ${isActive(item.path) ? 'text-green-100' : 'text-gray-500'}`}>
                        {item.description}
                      </div>
                    </div>
                  )}
                </motion.div>
              </Link>
            ))}
          </div>

          {/* Secondary Navigation */}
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
                      <div className="font-medium">
                        <span>{item.label}</span>
                      </div>
                    </div>
                  )}
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className={`border-t border-gray-200 space-y-3 ${footerCollapsedClass}`}>
          {/* Upgrade Banner */}
          {!isCollapsed && (
            <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-3 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold">AI ENTERPRISE</div>
                  <div className="text-sm">Unlock Advanced AI</div>
                </div>
                <Brain className="w-4 h-4" />
              </div>
              <button 
                onClick={() => setShowPricingModal(true)}
                className="mt-2 w-full px-3 py-1.5 bg-white text-orange-600 text-xs font-semibold rounded-lg hover:bg-gray-100 transition-all"
              >
                Upgrade Plan
              </button>
            </div>
          )}

          {/* Support */}
          <Link to="/support">
            <motion.div
              whileHover={{ scale: 1.02, x: 4 }}
              className={`flex items-center ${isCollapsed ? 'justify-center p-2' : 'space-x-2 px-4 py-3'} rounded-2xl text-gray-600 hover:text-green-600 hover:bg-green-50 transition-all`}
            >
              <div className={`${isCollapsed ? 'w-8 h-8' : 'w-8 h-8'} bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0`}>
                <MessageSquare className="w-4 h-4 text-green-600" />
              </div>
              {!isCollapsed && (
                <div>
                  <div className="font-medium">Need Help?</div>
                  <div className="text-xs text-gray-500">Contact our support team</div>
                </div>
              )}
            </motion.div>
          </Link>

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
              <div className="flex items-center justify-center space-x-1">
                <Brain className="w-3 h-3" />
                <span>HireGen AI v2.0 • HR Enterprise</span>
              </div>
              <div className="mt-1">AI-Powered Recruitment Platform</div>
            </div>
          )}
        </div>

        {/* Add Pricing Modal */}
        {showPricingModal && (
          <PricingModal
            isOpen={showPricingModal}
            onClose={() => setShowPricingModal(false)}
            userType="hr"
          />
        )}
      </motion.div>

      {/* Main content wrapper that adjusts based on sidebar state - Removed jsx prop */}
      <style>
        {`
          .main-content {
            margin-left: ${isCollapsed ? '80px' : '320px'};
            transition: margin-left 0.3s ease-in-out;
            width: calc(100% - ${isCollapsed ? '80px' : '320px'});
          }
          
          @media (max-width: 1024px) {
            .main-content {
              margin-left: 0;
              width: 100%;
            }
          }
        `}
      </style>
    </>
  );
};

export default HRSidebar;