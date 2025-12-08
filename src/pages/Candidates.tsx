// src/pages/Candidates.tsx - UPDATED with requested removals
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Eye, Star, Mail, Phone, MapPin, User, Briefcase, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import HRSidebar from '../components/layout/HRSidebar';

interface Candidate {
  _id: string;
  userId: {
    _id: string;
    fullName: string;
    email: string;
    mobile?: string;
    avatar?: string;
    profile?: {
      location?: string;
      skills?: Array<{
        name: string;
        proficiency: number;
      }>;
      experience?: Array<any>;
      education?: Array<any>;
    };
  };
  skills?: Array<{
    name: string;
    proficiency: number;
  }>;
  experience?: Array<{
    company: string;
    position: string;
    startDate: string;
    endDate?: string;
    current: boolean;
    description?: string;
  }>;
  education?: Array<{
    degree: string;
    institution: string;
    year: number;
  }>;
  status: string;
  matchScores: Array<{
    jobId: string;
    score: number;
    calculatedAt: string;
  }>;
  personalInfo?: {
    location?: string;
  };
  resume?: {
    url: string;
  };
  createdAt: string;
}

const Candidates: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchCandidates();
    }
  }, [user]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      console.log('Fetching HR candidates...');
      
      const response = await axios.get('/api/hr/candidates', {
        params: {
          search: searchTerm || undefined,
          status: selectedStatus !== 'all' ? selectedStatus : undefined
        }
      });
      
      console.log('HR Candidates API response:', response.data);
      
      if (response.data.status === 'success') {
        const candidatesData = response.data.data.candidates || [];
        console.log('Number of candidates:', candidatesData.length);
        
        if (candidatesData.length > 0) {
          console.log('Sample candidate:', {
            id: candidatesData[0]._id,
            name: candidatesData[0].userId?.fullName,
            email: candidatesData[0].userId?.email,
            status: candidatesData[0].status,
            skills: [
              ...(candidatesData[0].skills?.map((s:any) => s.name) || []),
              ...(candidatesData[0].userId?.profile?.skills?.map((s:any) => s.name) || [])
            ]
          });
        }
        
        setCandidates(candidatesData);
      } else {
        toast.error(response.data.message || 'Failed to fetch candidates');
        setCandidates([]);
      }
    } catch (error: any) {
      console.error('Fetch candidates error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch candidates');
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  // Get all unique skills from candidates
  const allSkills = Array.from(new Set(
    candidates.flatMap(candidate => {
      const candidateSkills = candidate.skills?.map(s => s.name) || [];
      const userSkills = candidate.userId?.profile?.skills?.map(s => s.name) || [];
      return [...candidateSkills, ...userSkills];
    }).filter(skill => skill && skill.trim() !== '')
  )).sort();

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'new', label: 'New' },
    { value: 'shortlisted', label: 'Shortlisted' },
    { value: 'interview', label: 'Interview' },
    { value: 'selected', label: 'Selected' },
    { value: 'rejected', label: 'Rejected' }
  ];

  const filteredCandidates = candidates.filter(candidate => {
    // Search filter
    const candidateName = candidate.userId?.fullName?.toLowerCase() || '';
    const candidateEmail = candidate.userId?.email?.toLowerCase() || '';
    
    // Get all skills for this candidate
    const candidateSkills = [
      ...(candidate.skills?.map(s => s.name.toLowerCase()) || []),
      ...(candidate.userId?.profile?.skills?.map(s => s.name.toLowerCase()) || [])
    ];
    
    const matchesSearch = searchTerm === '' || 
      candidateName.includes(searchTerm.toLowerCase()) ||
      candidateEmail.includes(searchTerm.toLowerCase()) ||
      candidateSkills.some(skill => skill.includes(searchTerm.toLowerCase()));
    
    // Skills filter
    const matchesSkills = selectedSkills.length === 0 || 
      selectedSkills.every(skill => {
        const allCandidateSkills = [
          ...(candidate.skills?.map(s => s.name) || []),
          ...(candidate.userId?.profile?.skills?.map(s => s.name) || [])
        ];
        return allCandidateSkills.includes(skill);
      });
    
    // Status filter
    const matchesStatus = selectedStatus === 'all' || (candidate.status || 'new') === selectedStatus;
    
    return matchesSearch && matchesSkills && matchesStatus;
  });

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill)
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const handleShortlist = async (candidateId: string) => {
    try {
      const response = await axios.patch(`/api/candidates/${candidateId}/status`, {
        status: 'shortlisted'
      });
      
      if (response.data.status === 'success') {
        toast.success('Candidate shortlisted!');
        fetchCandidates();
      } else {
        toast.error(response.data.message || 'Failed to shortlist candidate');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to shortlist candidate');
    }
  };

  const handleViewCandidate = (candidateId: string) => {
    console.log('Navigating to candidate ID:', candidateId);
    console.log('Full candidate object:', candidates.find(c => c._id === candidateId));
    navigate(`/candidate/${candidateId}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-700';
      case 'shortlisted': return 'bg-yellow-100 text-yellow-700';
      case 'interview': return 'bg-purple-100 text-purple-700';
      case 'selected': return 'bg-green-100 text-green-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new': return '🆕';
      case 'shortlisted': return '⭐';
      case 'interview': return '📅';
      case 'selected': return '✅';
      case 'rejected': return '❌';
      default: return '📋';
    }
  };

  const calculateExperience = (experience: any[]) => {
    if (!experience || experience.length === 0) return '0 years';
    
    let totalMonths = 0;
    experience.forEach(exp => {
      const start = new Date(exp.startDate);
      const end = exp.current ? new Date() : new Date(exp.endDate || new Date());
      const diff = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      totalMonths += Math.max(diff, 0);
    });
    
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    
    if (years === 0) return `${months} month${months !== 1 ? 's' : ''}`;
    if (months === 0) return `${years} year${years !== 1 ? 's' : ''}`;
    return `${years} year${years !== 1 ? 's' : ''} ${months} month${months !== 1 ? 's' : ''}`;
  };

  const getCandidateSkills = (candidate: Candidate) => {
    return [
      ...(candidate.skills?.map(s => s.name) || []),
      ...(candidate.userId?.profile?.skills?.map(s => s.name) || [])
    ];
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading candidates...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <HRSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Candidates</h1>
              <p className="text-gray-600 mt-1">Manage and review all candidate applications</p>
            </div>
            {/* Removed Upload Resume and Advanced Filter buttons */}
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-surface rounded-2xl p-4 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900">{candidates.length}</div>
              <div className="text-sm text-gray-600">Total Candidates</div>
            </div>
            <div className="bg-surface rounded-2xl p-4 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900">
                {candidates.filter(c => (c.status || 'new') === 'new').length}
              </div>
              <div className="text-sm text-gray-600">New</div>
            </div>
            <div className="bg-surface rounded-2xl p-4 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900">
                {candidates.filter(c => (c.status || 'new') === 'shortlisted').length}
              </div>
              <div className="text-sm text-gray-600">Shortlisted</div>
            </div>
            <div className="bg-surface rounded-2xl p-4 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900">
                {candidates.filter(c => (c.status || 'new') === 'interview').length}
              </div>
              <div className="text-sm text-gray-600">Interview</div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search candidates by name, email, or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Status Filter */}
              <div className="w-full lg:w-64">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Skills Filter */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Filter by Skills:</span>
                {selectedSkills.length > 0 && (
                  <button
                    onClick={() => setSelectedSkills([])}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {allSkills.slice(0, 8).map(skill => (
                  <button
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                      selectedSkills.includes(skill)
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
                {allSkills.length > 8 && (
                  <span className="px-3 py-2 text-sm text-gray-500">
                    +{allSkills.length - 8} more
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Candidates Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCandidates.length > 0 ? (
              filteredCandidates.map((candidate, index) => {
                const candidateSkills = getCandidateSkills(candidate);
                const experience = candidate.experience || candidate.userId?.profile?.experience || [];
                const location = candidate.personalInfo?.location || 
                                candidate.userId?.profile?.location || 
                                'Unknown';
                
                return (
                  <motion.div
                    key={candidate._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -5 }}
                    className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100 hover:shadow-premium transition-all"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                          {candidate.userId?.avatar ? (
                            <img 
                              src={candidate.userId.avatar} 
                              alt={candidate.userId.fullName}
                              className="w-12 h-12 rounded-2xl object-cover"
                            />
                          ) : (
                            <User className="w-6 h-6 text-white" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{candidate.userId?.fullName || 'Unknown'}</h3>
                          <p className="text-sm text-gray-600">{candidate.userId?.email || 'No email'}</p>
                        </div>
                      </div>
                      {/* Removed AI Match percentage display */}
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Mail className="w-4 h-4" />
                        <span>{candidate.userId?.email || 'No email'}</span>
                      </div>
                      {candidate.userId?.mobile && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>{candidate.userId.mobile}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{location}</span>
                      </div>
                    </div>

                    {/* Experience & Skills */}
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Briefcase className="w-4 h-4" />
                          <span>{calculateExperience(experience)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(candidate.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Skills */}
                      {candidateSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {candidateSkills.slice(0, 4).map(skill => (
                            <span
                              key={skill}
                              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-lg"
                            >
                              {skill}
                            </span>
                          ))}
                          {candidateSkills.length > 4 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-lg">
                              +{candidateSkills.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Status & Actions */}
                    <div className="flex items-center justify-between">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(candidate.status || 'new')}`}>
                        <span>{getStatusIcon(candidate.status || 'new')}</span>
                        <span>{(candidate.status || 'new').charAt(0).toUpperCase() + (candidate.status || 'new').slice(1)}</span>
                      </span>
                      
                      <div className="flex space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleViewCandidate(candidate._id)}
                          className="p-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleShortlist(candidate._id)}
                          className="p-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
                          title="Shortlist"
                        >
                          <Star className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="col-span-3 text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">👤</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No candidates found</h3>
                <p className="text-gray-600">
                  {searchTerm || selectedSkills.length > 0 || selectedStatus !== 'all'
                    ? 'No candidates match your search criteria. Try adjusting your filters.'
                    : 'No candidates available.'}
                </p>
              </div>
            )}
          </div>

          {/* Pagination - Show only if there are candidates */}
          {filteredCandidates.length > 0 && (
            <div className="flex items-center justify-center space-x-2">
              <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all">
                Previous
              </button>
              <button className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl">
                1
              </button>
              <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all">
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Candidates;