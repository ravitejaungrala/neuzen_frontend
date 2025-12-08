// src/pages/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Zap, TrendingUp, Users, Briefcase, Calendar, CheckCircle, AlertCircle, Clock, Target, BarChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StatsCards from '../components/dashboard/StatsCards';
import IntegrationsMini from '../components/dashboard/IntegrationsMini';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import ErrorBoundary from '../components/ErrorBoundary';
import HRSidebar from '../components/layout/HRSidebar';

interface DashboardData {
  overview?: {
    totalJobs: number;
    activeCandidates: number;
    interviewsScheduled: number;
    hiredThisMonth: number;
    conversionRate: string;
    avgTimeToHire: number;
    monthlyTarget: number;
    applicationsThisMonth: number;
    totalCandidates: number;
    activeJobs: number;
  };
  statsTrends?: {
    totalJobsChange: string;
    activeCandidatesChange: string;
    interviewsChange: string;
    hiredChange: string;
  };
  skillsDistribution?: Array<{
    _id: string;
    count: number;
  }>;
  matchScores?: Array<{
    _id: string;
    count: number;
  }>;
  recentCandidates?: Array<{
    _id: string;
    candidateId: string;
    userId: {
      fullName: string;
      email: string;
      avatar?: string;
    };
    status: string;
    matchScore: number;
    createdAt: string;
  }>;
  recentApplications?: Array<{
    _id: string;
    candidateId: {
      fullName: string;
      email: string;
      avatar?: string;
    };
    jobId: {
      _id: string;
      title: string;
    };
    status: string;
    appliedAt: string;
    matchScore: number;
    interviewDate?: string;
  }>;
}

// Default empty data structure
const defaultDashboardData: DashboardData = {
  overview: {
    totalJobs: 0,
    activeCandidates: 0,
    interviewsScheduled: 0,
    hiredThisMonth: 0,
    conversionRate: '0.0',
    avgTimeToHire: 34,
    monthlyTarget: 0,
    applicationsThisMonth: 0,
    totalCandidates: 0,
    activeJobs: 0
  },
  statsTrends: {
    totalJobsChange: '+0%',
    activeCandidatesChange: '+0%',
    interviewsChange: '+0%',
    hiredChange: '+0%'
  },
  skillsDistribution: [],
  matchScores: [],
  recentCandidates: [],
  recentApplications: [],
};

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData>(defaultDashboardData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get('/api/dashboard/hr', {
        timeout: 5000,
      });
      
      // Ensure we have valid data structure
      const data = response.data?.data || defaultDashboardData;
      setDashboardData({
        ...defaultDashboardData,
        ...data,
        overview: {
          ...defaultDashboardData.overview,
          ...(data.overview || {})
        },
        statsTrends: {
          ...defaultDashboardData.statsTrends,
          ...(data.statsTrends || {})
        }
      });
      
    } catch (error: any) {
      console.error('Dashboard fetch error:', error);
      setError('Failed to load dashboard data. Using demo data.');
      toast.error('Failed to load dashboard data');
      
      // Use default data as fallback
      setDashboardData(defaultDashboardData);
    } finally {
      setLoading(false);
    }
  };

  const handlePostJob = () => {
    navigate('/post-job');
  };

  const handleViewCandidate = (candidateId: string) => {
    navigate(`/candidate/${candidateId}`);
  };

  const handleViewApplication = (applicationId: string) => {
    navigate(`/applications/${applicationId}`);
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-gray-600">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Prepare stats cards data with safe access
  const stats = [
    {
      icon: Briefcase,
      label: 'Total Jobs',
      value: (dashboardData?.overview?.totalJobs || 0).toString(),
      change: dashboardData?.statsTrends?.totalJobsChange || '+0%',
      trend: 'up' as const,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Users,
      label: 'Active Candidates',
      value: (dashboardData?.overview?.activeCandidates || 0).toString(),
      change: dashboardData?.statsTrends?.activeCandidatesChange || '+0%',
      trend: 'up' as const,
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Calendar,
      label: 'Interviews',
      value: (dashboardData?.overview?.interviewsScheduled || 0).toString(),
      change: dashboardData?.statsTrends?.interviewsChange || '+0%',
      trend: 'up' as const,
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: CheckCircle,
      label: 'Hired This Month',
      value: (dashboardData?.overview?.hiredThisMonth || 0).toString(),
      change: dashboardData?.statsTrends?.hiredChange || '+0%',
      trend: 'up' as const,
      color: 'from-green-500 to-teal-500'
    }
  ];

  return (
    <div className="flex h-screen bg-background">
      <HRSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Welcome back, {user?.fullName || 'User'}! Here's your hiring overview.
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 bg-white border border-gray-200 rounded-2xl text-gray-700 hover:bg-gray-50 transition-all flex items-center space-x-2">
                <span>Today</span>
                <TrendingUp className="w-4 h-4" />
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePostJob}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
              >
                <Zap className="w-5 h-5" />
                <span>Post New Job</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Stats Overview */}
          <StatsCards stats={stats} />

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Candidates */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Recent Candidates</h3>
                <button 
                  onClick={() => navigate('/candidates')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  View all →
                </button>
              </div>
              
              <div className="space-y-4">
                {dashboardData?.recentCandidates && dashboardData.recentCandidates.length > 0 ? (
                  dashboardData.recentCandidates.slice(0, 5).map((candidate) => (
                    <div 
                      key={candidate._id} 
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors cursor-pointer"
                      onClick={() => candidate.candidateId && handleViewCandidate(candidate.candidateId)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                          {candidate.userId?.avatar ? (
                            <img 
                              src={candidate.userId.avatar} 
                              alt={candidate.userId.fullName}
                              className="w-10 h-10 rounded-xl object-cover"
                            />
                          ) : (
                            <span className="text-white font-bold text-sm">
                              {candidate.userId?.fullName?.charAt(0) || 'U'}
                            </span>
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {candidate.userId?.fullName || 'Unknown Candidate'}
                          </h4>
                          <p className="text-sm text-gray-600">{candidate.userId?.email || 'No email'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-orange-600">
                          {candidate.matchScore || 0}%
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          candidate.status === 'applied' ? 'bg-blue-100 text-blue-700' :
                          candidate.status === 'shortlisted' ? 'bg-yellow-100 text-yellow-700' :
                          candidate.status === 'interview' ? 'bg-purple-100 text-purple-700' :
                          candidate.status === 'accepted' ? 'bg-green-100 text-green-700' :
                          candidate.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {candidate.status || 'new'}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No recent candidates</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Recent Applications */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Recent Applications</h3>
                <button 
                  onClick={() => navigate('/applications')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  View all →
                </button>
              </div>
              
              <div className="space-y-4">
                {dashboardData?.recentApplications && dashboardData.recentApplications.length > 0 ? (
                  dashboardData.recentApplications.slice(0, 5).map((application) => (
                    <div 
                      key={application._id} 
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors cursor-pointer"
                      onClick={() => handleViewApplication(application._id)}
                    >
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {application.candidateId?.fullName || 'Unknown Candidate'}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Applied for {application.jobId?.title || 'Unknown Job'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : 'Date unknown'}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-orange-600 mb-1">
                          {application.matchScore || 0}% match
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          application.status === 'applied' ? 'bg-blue-100 text-blue-700' :
                          application.status === 'shortlisted' ? 'bg-yellow-100 text-yellow-700' :
                          application.status === 'interview' ? 'bg-purple-100 text-purple-700' :
                          application.status === 'offer_sent' ? 'bg-green-100 text-green-700' :
                          application.status === 'accepted' ? 'bg-green-100 text-green-700' :
                          application.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {application.status?.replace('_', ' ') || 'pending'}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No recent applications</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Quick Stats & Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl p-6 text-white"
            >
              <div className="flex items-center justify-between mb-4">
                <Clock className="w-8 h-8" />
                <div className="text-right">
                  <div className="text-3xl font-bold">{dashboardData?.overview?.avgTimeToHire || 34}</div>
                  <div className="text-sm opacity-90">Avg Time to Hire (Days)</div>
                </div>
              </div>
              <div className="text-sm opacity-90">
                <div className="flex items-center justify-between">
                  <span>Industry average: 42 days</span>
                  <span className="font-semibold">Better by 19%</span>
                </div>
                <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mt-2">
                  <div className="bg-white h-2 rounded-full w-3/4"></div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-6 text-white"
            >
              <div className="flex items-center justify-between mb-4">
                <BarChart className="w-8 h-8" />
                <div className="text-right">
                  <div className="text-3xl font-bold">{dashboardData?.overview?.conversionRate || '0.0'}%</div>
                  <div className="text-sm opacity-90">Conversion Rate</div>
                </div>
              </div>
              <div className="text-sm opacity-90">
                <div className="flex items-center justify-between">
                  <span>Applications this month</span>
                  <span className="font-semibold">{dashboardData?.overview?.applicationsThisMonth || 0}</span>
                </div>
                <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mt-2">
                  <div className="bg-white h-2 rounded-full" 
                    style={{ width: `${Math.min(100, parseFloat(dashboardData?.overview?.conversionRate || '0'))}%` }}>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl p-6 text-white"
            >
              <div className="flex items-center justify-between mb-4">
                <Target className="w-8 h-8" />
                <div className="text-right">
                  <div className="text-3xl font-bold">{dashboardData?.overview?.monthlyTarget || 0}%</div>
                  <div className="text-sm opacity-90">Monthly Target</div>
                </div>
              </div>
              <div className="text-sm opacity-90">
                <div className="flex items-center justify-between">
                  <span>Hired this month</span>
                  <span className="font-semibold">{dashboardData?.overview?.hiredThisMonth || 0}/20</span>
                </div>
                <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mt-2">
                  <div className="bg-white h-2 rounded-full" 
                    style={{ width: `${dashboardData?.overview?.monthlyTarget || 0}%` }}>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-green-500 to-teal-500 rounded-3xl p-6 text-white"
            >
              <div className="flex items-center justify-between mb-4">
                <CheckCircle className="w-8 h-8" />
                <div className="text-right">
                  <div className="text-3xl font-bold">{dashboardData?.overview?.activeJobs || 0}</div>
                  <div className="text-sm opacity-90">Active Jobs</div>
                </div>
              </div>
              <div className="text-sm opacity-90">
                <div className="flex items-center justify-between">
                  <span>Total jobs</span>
                  <span className="font-semibold">{dashboardData?.overview?.totalJobs || 0}</span>
                </div>
                <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mt-2">
                  <div className="bg-white h-2 rounded-full" 
                    style={{ 
                      width: dashboardData?.overview?.totalJobs ? 
                        `${(dashboardData.overview.activeJobs / dashboardData.overview.totalJobs) * 100}%` : '0%' 
                    }}>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Integrations */}
          <IntegrationsMini />
        </div>
      </div>
    </div>
  );
};

// Wrap your Dashboard component with ErrorBoundary
export default function DashboardWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
};