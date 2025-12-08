// src/pages/candidate/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  Calendar, 
  CheckCircle, 
  Eye, 
  TrendingUp,
  Clock,
  MapPin,
  Building,
  Users,
  Award
} from 'lucide-react';
import CandidateSidebar from '../../components/candidate/Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

interface DashboardStats {
  totalApplications: number;
  interviewsScheduled: number;
  profileCompleteness: number;
  profileViews: number;
  matchScore: number;
}

interface Job {
  _id: string;
  title: string;
  company: {
    name: string;
    logo?: string;
  };
  location: string;
  type: string;
  matchScore: number;
  salary: {
    min: number;
    max: number;
    currency: string;
  };
}

interface Activity {
  _id: string;
  type: string;
  message: string;
  createdAt: string;
  metadata: any;
}

const CandidateDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalApplications: 0,
    interviewsScheduled: 0,
    profileCompleteness: 0,
    profileViews: 0,
    matchScore: 0
  });
  const [matchedJobs, setMatchedJobs] = useState<Job[]>([]);
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);
// src/pages/candidate/Dashboard.tsx - Update fetchDashboardData function
const fetchDashboardData = async () => {
  try {
    setLoading(true);
    
    // Fetch dashboard stats
    const statsResponse = await axios.get('/api/candidate/dashboard');
    const dashboardData = statsResponse.data.data;
    
    console.log('Dashboard data:', dashboardData);
    
    if (statsResponse.data.status === 'success') {
      setStats({
        totalApplications: dashboardData.stats?.totalApplications || 0,
        interviewsScheduled: dashboardData.stats?.interviewsScheduled || 0,
        profileCompleteness: dashboardData.stats?.profileCompleteness || 0,
        profileViews: dashboardData.stats?.profileViews || 0,
        matchScore: dashboardData.stats?.matchScore || 0
      });

      // Set matched jobs
      setMatchedJobs(dashboardData.matchedJobs || []);

      // Set recent activity
      setRecentActivity(dashboardData.recentActivity || []);
    }
  } catch (error: any) {
    console.error('Dashboard fetch error:', error);
    toast.error(error.response?.data?.message || 'Failed to load dashboard data');
  } finally {
    setLoading(false);
  }
};
  const calculateProfileCompleteness = () => {
    if (!user) return 0;
    
    let score = 0;
    if (user.fullName) score += 20;
    if (user.email) score += 20;
    if (user.mobile) score += 10;
    if (user.profile?.skills?.length > 0) score += 20;
    if (user.profile?.experience?.length > 0) score += 15;
    if (user.profile?.education?.length > 0) score += 15;
    
    return Math.min(score, 100);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'interview_scheduled':
        return <Calendar className="w-4 h-4 text-blue-500" />;
      case 'application_update':
        return <Briefcase className="w-4 h-4 text-green-500" />;
      case 'job_match':
        return <Award className="w-4 h-4 text-orange-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <CandidateSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <CandidateSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Candidate Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Welcome back, {user?.fullName}! Here's your job search overview.
              </p>
            </div>
            <div className="text-sm text-gray-500">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>

          {/* Profile Completeness Banner */}
          {stats.profileCompleteness < 80 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-orange-500 to-red-500 rounded-3xl p-6 text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-2">Complete your profile</h3>
                  <p className="opacity-90">
                    Your profile is {stats.profileCompleteness}% complete. 
                    Complete it to get better job matches!
                  </p>
                </div>
                <Link
                  to="/candidate/profile"
                  className="px-6 py-3 bg-white text-orange-600 font-semibold rounded-2xl hover:bg-gray-100 transition-all"
                >
                  Complete Profile
                </Link>
              </div>
              <div className="mt-4 w-full bg-white bg-opacity-20 rounded-full h-3">
                <div 
                  className="bg-white h-3 rounded-full transition-all duration-500"
                  style={{ width: `${stats.profileCompleteness}%` }}
                />
              </div>
            </motion.div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Applications</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.totalApplications}</h3>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 text-sm text-gray-600">
                <Link to="/candidate/applications" className="text-blue-600 hover:text-blue-700">
                  View applications →
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Interviews</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.interviewsScheduled}</h3>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 text-sm text-gray-600">
                Scheduled this month
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Profile Complete</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1">{calculateProfileCompleteness()}%</h3>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-orange-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${calculateProfileCompleteness()}%` }}
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Best Match Score</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.matchScore}%</h3>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4 text-sm text-gray-600">
                Based on your profile
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Matched Jobs */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Matched Jobs</h2>
                <Link to="/candidate/jobs" className="text-sm text-blue-600 hover:text-blue-700">
                  View all →
                </Link>
              </div>

              <div className="space-y-4">
                {matchedJobs.length > 0 ? (
                  matchedJobs.slice(0, 3).map((job, index) => (
                    <motion.div
                      key={job._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{job.title}</h3>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <Building className="w-4 h-4" />
                            <span>{job.company?.name || 'Company'}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{job.location}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 mt-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-lg">
                            {job.type}
                          </span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-lg">
                            ${job.salary?.min?.toLocaleString()} - ${job.salary?.max?.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-orange-600">{job.matchScore || 0}%</div>
                        <div className="text-sm text-gray-500">Match</div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No matched jobs yet</p>
                    <p className="text-sm">Complete your profile to get job matches</p>
                  </div>
                )}
              </div>

              {matchedJobs.length > 3 && (
                <div className="mt-4 text-center">
                  <Link 
                    to="/candidate/jobs" 
                    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    View {matchedJobs.length - 3} more matches →
                  </Link>
                </div>
              )}
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
                <Link to="/candidate/notifications" className="text-sm text-blue-600 hover:text-blue-700">
                  View all →
                </Link>
              </div>

              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.slice(0, 5).map((activity, index) => (
                    <motion.div
                      key={activity._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{activity.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(activity.createdAt).toLocaleDateString()} at{' '}
                          {new Date(activity.createdAt).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No recent activity</p>
                    <p className="text-sm">Your activity will appear here</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/candidate/jobs"
                className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200 hover:border-blue-300 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">Find Jobs</h3>
                    <p className="text-sm text-gray-600">Browse AI-matched jobs</p>
                  </div>
                </div>
              </Link>

              <Link
                to="/candidate/profile"
                className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border border-green-200 hover:border-green-300 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-green-600">Update Profile</h3>
                    <p className="text-sm text-gray-600">Improve your match score</p>
                  </div>
                </div>
              </Link>

              <Link
                to="/candidate/applications"
                className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl border border-orange-200 hover:border-orange-300 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                    <Eye className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-orange-600">Applications</h3>
                    <p className="text-sm text-gray-600">Track your applications</p>
                  </div>
                </div>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;