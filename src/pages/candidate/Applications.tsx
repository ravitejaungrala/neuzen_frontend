// src/pages/candidate/Applications.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Calendar,
  MapPin,
  Building,
  Filter
} from 'lucide-react';
import CandidateSidebar from '../../components/candidate/Sidebar';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Application {
  _id: string;
  jobId: {
    _id: string;
    title: string;
    company: {
      name: string;
      logo?: string;
    };
    location: string;
    type: string;
  };
  status: 'applied' | 'shortlisted' | 'rejected' | 'interview';
  appliedAt: string;
  updatedAt: string;
  interviewDate?: string;
  notes?: string;
}

const Applications: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchApplications();
  }, []);

const fetchApplications = async () => {
  try {
    const response = await axios.get('/api/candidate/applications');
    setApplications(response.data.data.applications || []);
    // If you have statusCounts in response:
    // setStatusCounts(response.data.data.statusCounts || {});
  } catch (error) {
    toast.error('Failed to load applications');
    console.error('Error fetching applications:', error);
  } finally {
    setLoading(false);
  }
};

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'shortlisted':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'interview':
        return <Calendar className="w-5 h-5 text-blue-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'shortlisted':
        return 'bg-green-100 text-green-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      case 'interview':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredApplications = applications.filter(app => 
    statusFilter === 'all' || app.status === statusFilter
  );

  const statusCounts = {
    all: applications.length,
    applied: applications.filter(app => app.status === 'applied').length,
    shortlisted: applications.filter(app => app.status === 'shortlisted').length,
    interview: applications.filter(app => app.status === 'interview').length,
    rejected: applications.filter(app => app.status === 'rejected').length,
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <CandidateSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading applications...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <CandidateSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
              <p className="text-gray-600 mt-1">Track your job applications and status</p>
            </div>
          </div>

          {/* Status Filters */}
          <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Application Status</h2>
              <Filter className="w-5 h-5 text-gray-400" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { key: 'all', label: 'All Applications', count: statusCounts.all },
                { key: 'applied', label: 'Applied', count: statusCounts.applied },
                { key: 'shortlisted', label: 'Shortlisted', count: statusCounts.shortlisted },
                { key: 'interview', label: 'Interview', count: statusCounts.interview },
                { key: 'rejected', label: 'Rejected', count: statusCounts.rejected },
              ].map((status) => (
                <motion.button
                  key={status.key}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setStatusFilter(status.key)}
                  className={`p-4 rounded-2xl text-left transition-all ${
                    statusFilter === status.key
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="text-2xl font-bold mb-1">{status.count}</div>
                  <div className="text-sm">{status.label}</div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Applications List */}
          <div className="space-y-4">
            {filteredApplications.map((application, index) => (
              <motion.div
                key={application._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100 hover:shadow-premium transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                      <Building className="w-6 h-6 text-white" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {application.jobId.title}
                          </h3>
                          <p className="text-gray-600">{application.jobId.company.name}</p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(application.status)}
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                            {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>{application.jobId.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>Applied {new Date(application.appliedAt).toLocaleDateString()}</span>
                        </div>
                        {application.interviewDate && (
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>Interview {new Date(application.interviewDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>

                      {application.notes && (
                        <div className="bg-blue-50 rounded-xl p-3 mt-3">
                          <p className="text-sm text-blue-700">{application.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Applied</span>
                    <span>Under Review</span>
                    <span>
                      {application.status === 'shortlisted' && 'Shortlisted'}
                      {application.status === 'interview' && 'Interview'}
                      {application.status === 'rejected' && 'Rejected'}
                      {application.status === 'applied' && 'In Progress'}
                    </span>
                  </div>
                  <div className="flex items-center mt-2">
                    <div className="flex-1 h-2 bg-gray-200 rounded-full">
                      <div 
                        className={`h-2 rounded-full ${
                          application.status === 'applied' ? 'bg-blue-500 w-1/3' :
                          application.status === 'shortlisted' ? 'bg-green-500 w-2/3' :
                          application.status === 'interview' ? 'bg-blue-500 w-full' :
                          application.status === 'rejected' ? 'bg-red-500 w-full' : 'bg-gray-500'
                        }`}
                      ></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {filteredApplications.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="text-gray-400 text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No applications found</h3>
              <p className="text-gray-600">
                {statusFilter === 'all' 
                  ? "You haven't applied to any jobs yet."
                  : `No applications with status "${statusFilter}".`
                }
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Applications;