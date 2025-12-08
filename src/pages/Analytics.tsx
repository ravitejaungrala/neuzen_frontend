// src/pages/analytics/Analytics.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Users, 
  Briefcase, 
  CheckCircle,
  Calendar,
  Download,
  Filter,
  BarChart3,
  PieChart,
  LineChart,
  Target
} from 'lucide-react';

import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import HRSidebar from '../components/layout/HRSidebar';

interface AnalyticsData {
  overview: {
    totalJobs: number;
    activeJobs: number;
    totalCandidates: number;
    applicationsReceived: number;
    interviewsConducted: number;
    offersSent: number;
    hires: number;
    avgTimeToHire: number;
    applicationToHireRate: string;
    candidateSatisfaction: number;
  };
  candidateFunnel: Array<{
    stage: string;
    count: number;
    percentage: number;
  }>;
  jobPerformance: Array<{
    jobTitle: string;
    applications: number;
    shortlisted: number;
    interviewed: number;
    hired: number;
    conversionRate: string;
    timeToFill: number;
    status: string;
  }>;
  skillsDistribution: Array<{
    skill: string;
    count: number;
    percentage: number;
  }>;
  timeSeries: Array<{
    date: string;
    applications: number;
    interviews: number;
    hires: number;
    offers: number;
  }>;
  sourceAnalysis: {
    direct: number;
    linkedin: number;
    indeed: number;
    naukri: number;
    referral: number;
    other: number;
  };
  candidateQuality: {
    avgMatchScore: number;
    topSkills: Array<{
      skill: string;
      count: number;
      percentage: number;
    }>;
    experienceDistribution: {
      '0-2 years': number;
      '3-5 years': number;
      '6-10 years': number;
      '10+ years': number;
    };
  };
  hiringEfficiency: {
    avgScreeningTime: number;
    avgInterviewTime: number;
    interviewToOfferRatio: string;
    offerAcceptanceRate: string;
  };
  period: string;
  generatedAt: string;
}

const Analytics: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      if (user?.role !== 'hr') {
        toast.error('Analytics available for HR users only');
        return;
      }

      const response = await axios.get(`/api/analytics?period=${timeRange}`);
      
      if (response.data.status === 'success' && response.data.data?.analytics) {
        const analyticsData = response.data.data.analytics;
        setAnalytics(analyticsData);
      } else {
        toast.error('No analytics data available');
        setAnalytics(null);
      }
    } catch (error: any) {
      console.error('Error fetching analytics:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch analytics');
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  const exportData = async () => {
    try {
      setExporting(true);
      const response = await axios.get(`/api/analytics/export?period=${timeRange}&format=csv`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ai-hire-analytics-${timeRange}-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Data exported successfully');
    } catch (error: any) {
      console.error('Export error:', error);
      toast.error(error.response?.data?.message || 'Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  const formatPercentage = (num: number) => {
    return `${num.toFixed(1)}%`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="text-gray-400 text-6xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Analytics Data Yet</h3>
            <p className="text-gray-600 mb-6">
              Analytics data will appear here as you start receiving applications and hiring candidates.
            </p>
            <button
              onClick={fetchAnalytics}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl hover:shadow-lg transition-all"
            >
              Refresh Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <HRSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Track your hiring performance and insights • 
                <span className="ml-2 text-sm bg-gray-100 px-2 py-1 rounded-full">
                  Last updated: {formatDate(analytics.generatedAt)}
                </span>
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-2xl px-3 py-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value as any)}
                  className="bg-transparent focus:outline-none text-sm"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                </select>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={exportData}
                disabled={exporting}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-2xl hover:bg-gray-50 transition-all flex items-center space-x-2 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
              </motion.button>
            </div>
          </div>

          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-blue-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {formatNumber(analytics.overview.totalJobs)}
              </div>
              <div className="text-gray-600">Total Jobs</div>
              <div className="text-sm text-gray-500 mt-2">
                {analytics.overview.activeJobs} active • {formatNumber(analytics.overview.hires)} hires
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-sm font-semibold text-green-600">
                  {analytics.overview.applicationToHireRate}
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {formatNumber(analytics.overview.totalCandidates)}
              </div>
              <div className="text-gray-600">Candidates</div>
              <div className="text-sm text-gray-500 mt-2">
                {formatNumber(analytics.overview.applicationsReceived)} applications
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-orange-600" />
                </div>
                <div className="text-sm font-semibold text-orange-600">
                  {analytics.overview.interviewsConducted}
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {analytics.overview.avgTimeToHire} days
              </div>
              <div className="text-gray-600">Avg Time to Hire</div>
              <div className="text-sm text-gray-500 mt-2">
                {analytics.overview.offersSent} offers sent
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-purple-600" />
                </div>
                <div className="text-sm font-semibold text-purple-600">
                  {analytics.overview.candidateSatisfaction}%
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {formatNumber(analytics.overview.hires)}
              </div>
              <div className="text-gray-600">Successful Hires</div>
              <div className="text-sm text-gray-500 mt-2">
                {analytics.hiringEfficiency.offerAcceptanceRate} offer acceptance
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Candidate Funnel */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Candidate Funnel
                </h3>
                <span className="text-sm text-gray-500">
                  {analytics.period} period
                </span>
              </div>
              <div className="space-y-4">
                {analytics.candidateFunnel.map((stage, index) => (
                  <div key={stage.stage} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700 capitalize">{stage.stage}</span>
                      <span className="text-gray-500">
                        {formatNumber(stage.count)} ({stage.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-orange-500 to-red-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${stage.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Conversion Rate:</span>
                  <span className="font-semibold text-gray-900">
                    {analytics.overview.applicationToHireRate}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Top Skills */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  Top Skills
                </h3>
                <span className="text-sm text-gray-500">
                  Among {formatNumber(analytics.overview.totalCandidates)} candidates
                </span>
              </div>
              <div className="space-y-4">
                {analytics.skillsDistribution.slice(0, 8).map((skill, index) => (
                  <div key={skill.skill} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                        {index + 1}
                      </div>
                      <span className="font-medium text-gray-900">{skill.skill}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
                          style={{ width: `${skill.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gray-700 w-12 text-right">
                        {skill.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Average Match Score:</span>
                  <span className="font-semibold text-gray-900">
                    {analytics.candidateQuality.avgMatchScore}%
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Job Performance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <PieChart className="w-5 h-5 mr-2" />
                Job Performance
              </h3>
              <span className="text-sm text-gray-500">
                Top {analytics.jobPerformance.length} performing jobs
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 font-semibold text-gray-900">Job Title</th>
                    <th className="text-center py-3 font-semibold text-gray-900">Applications</th>
                    <th className="text-center py-3 font-semibold text-gray-900">Shortlisted</th>
                    <th className="text-center py-3 font-semibold text-gray-900">Interviewed</th>
                    <th className="text-center py-3 font-semibold text-gray-900">Hired</th>
                    <th className="text-center py-3 font-semibold text-gray-900">Conversion</th>
                    <th className="text-center py-3 font-semibold text-gray-900">Time to Fill</th>
                    <th className="text-center py-3 font-semibold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.jobPerformance.map((job, index) => (
                    <tr key={index} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                      <td className="py-4 text-gray-900 font-medium">{job.jobTitle}</td>
                      <td className="py-4 text-center text-gray-600 font-semibold">{formatNumber(job.applications)}</td>
                      <td className="py-4 text-center text-gray-600">{formatNumber(job.shortlisted)}</td>
                      <td className="py-4 text-center text-gray-600">{formatNumber(job.interviewed)}</td>
                      <td className="py-4 text-center">
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                          {formatNumber(job.hired)}
                        </span>
                      </td>
                      <td className="py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          parseFloat(job.conversionRate) > 10 
                            ? 'bg-green-100 text-green-800'
                            : parseFloat(job.conversionRate) > 5
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {job.conversionRate}%
                        </span>
                      </td>
                      <td className="py-4 text-center text-gray-600">{job.timeToFill} days</td>
                      <td className="py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          job.status === 'active' 
                            ? 'bg-blue-100 text-blue-800'
                            : job.status === 'closed'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Source Analysis & Hiring Efficiency */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Source Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">Application Sources</h3>
              <div className="space-y-4">
                {Object.entries(analytics.sourceAnalysis).map(([source, count]) => (
                  <div key={source} className="flex items-center justify-between">
                    <span className="text-gray-700 capitalize">{source}</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full"
                          style={{ 
                            width: `${(count / analytics.overview.applicationsReceived) * 100 || 0}%` 
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gray-700 w-12 text-right">
                        {formatNumber(count)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Hiring Efficiency */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">Hiring Efficiency</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Avg Screening Time</span>
                    <span className="font-semibold text-gray-900">
                      {analytics.hiringEfficiency.avgScreeningTime} hours
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-green-500 to-teal-500 h-2 rounded-full"
                      style={{ width: `${Math.min(analytics.hiringEfficiency.avgScreeningTime * 10, 100)}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Avg Interview Time</span>
                    <span className="font-semibold text-gray-900">
                      {analytics.hiringEfficiency.avgInterviewTime} days
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
                      style={{ width: `${Math.min(analytics.hiringEfficiency.avgInterviewTime * 10, 100)}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Interview to Offer Ratio</span>
                    <span className="font-semibold text-gray-900">
                      {analytics.hiringEfficiency.interviewToOfferRatio}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full"
                      style={{ width: `${parseFloat(analytics.hiringEfficiency.interviewToOfferRatio) || 0}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Offer Acceptance Rate</span>
                    <span className="font-semibold text-gray-900">
                      {analytics.hiringEfficiency.offerAcceptanceRate}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                      style={{ width: `${parseFloat(analytics.hiringEfficiency.offerAcceptanceRate) || 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Time Series Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <LineChart className="w-5 h-5 mr-2" />
                Activity Over Time ({analytics.period})
              </h3>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                  <span className="text-gray-600">Applications</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                  <span className="text-gray-600">Interviews</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                  <span className="text-gray-600">Hires</span>
                </div>
              </div>
            </div>
            
            <div className="h-64 flex items-end space-x-2 overflow-x-auto pb-4">
              {analytics.timeSeries.slice(-14).map((day, index) => (
                <div key={day.date} className="flex flex-col items-center flex-1 min-w-[50px]">
                  <div className="flex items-end space-x-1 mb-2">
                    <div 
                      className="w-4 bg-blue-500 rounded-t"
                      style={{ height: `${(day.applications / Math.max(...analytics.timeSeries.map(d => d.applications))) * 100 || 5}%` }}
                    ></div>
                    <div 
                      className="w-4 bg-orange-500 rounded-t"
                      style={{ height: `${(day.interviews / Math.max(...analytics.timeSeries.map(d => d.interviews)) || 1) * 100 || 5}%` }}
                    ></div>
                    <div 
                      className="w-4 bg-green-500 rounded-t"
                      style={{ height: `${(day.hires / Math.max(...analytics.timeSeries.map(d => d.hires)) || 1) * 100 || 5}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 rotate-45 origin-left whitespace-nowrap">
                    {formatDate(day.date)}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatNumber(analytics.timeSeries.reduce((sum, day) => sum + day.applications, 0))}
                  </div>
                  <div className="text-sm text-gray-600">Total Applications</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {formatNumber(analytics.timeSeries.reduce((sum, day) => sum + day.interviews, 0))}
                  </div>
                  <div className="text-sm text-gray-600">Total Interviews</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatNumber(analytics.timeSeries.reduce((sum, day) => sum + day.hires, 0))}
                  </div>
                  <div className="text-sm text-gray-600">Total Hires</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Experience Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-6">Candidate Experience Distribution</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(analytics.candidateQuality.experienceDistribution).map(([range, count]) => (
                <div key={range} className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-2xl border border-gray-100 text-center">
                  <div className="text-2xl font-bold text-gray-900 mb-1">
                    {formatNumber(count)}
                  </div>
                  <div className="text-sm text-gray-600">{range}</div>
                  <div className="mt-2 text-xs text-gray-500">
                    {((count / analytics.overview.totalCandidates) * 100).toFixed(1)}% of candidates
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;