// src/pages/candidate/JobSearch.tsx - Updated version
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  MapPin, 
  Building, 
  Clock, 
  DollarSign,
  Star,
  Bookmark,
  Briefcase,
  X,
  TrendingUp,
  Users,
  Award
} from 'lucide-react';
import CandidateSidebar from '../../components/candidate/Sidebar';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface Job {
  _id: string;
  title: string;
  company: {
    name: string;
    logo?: string;
  };
  companyName: string;
  location: string;
  type: string;
  salary: {
    min: number;
    max: number;
    currency: string;
    formatted?: string;
  };
  experience: {
    min: number;
    max?: number;
    text?: string;
  };
  requiredSkills: string[];
  description: string;
  shortDescription: string;
  category: string;
  matchScore: number;
  createdAt: string;
  isSaved?: boolean;
  hasApplied?: boolean;
  applicationStatus?: string;
  metrics?: {
    views: number;
    applications: number;
  };
}

interface JobFilters {
  location: string;
  type: string;
  minExperience: string;
  maxSalary: string;
  category: string;
}

const JobSearch: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<JobFilters>({
    location: '',
    type: '',
    minExperience: '',
    maxSalary: '',
    category: ''
  });
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalPages: 1,
    currentPage: 1
  });
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/jobs', {
        params: {
          search: searchTerm,
          location: filters.location,
          type: filters.type,
          minExperience: filters.minExperience,
          maxSalary: filters.maxSalary,
          category: filters.category,
          page: 1,
          limit: 20
        }
      });
      
      console.log('Jobs API response:', response.data);
      
      if (response.data.status === 'success') {
        setJobs(response.data.data.jobs || []);
        setStats({
          totalJobs: response.data.data.total || 0,
          totalPages: response.data.data.totalPages || 1,
          currentPage: response.data.data.page || 1
        });
      } else {
        toast.error(response.data.message || 'Failed to load jobs');
        setJobs([]);
      }
    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      toast.error(error.response?.data?.message || 'Failed to load jobs');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId: string) => {
    try {
      const response = await axios.post(`/api/jobs/${jobId}/apply`, {
        coverLetter: '',
        answers: []
      });
      
      if (response.data.status === 'success') {
        toast.success('Application submitted successfully!');
        // Update the job list to show applied
        setJobs(prevJobs => prevJobs.map(job => 
          job._id === jobId ? { ...job, hasApplied: true } : job
        ));
      } else {
        toast.error(response.data.message || 'Failed to apply');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to apply');
    }
  };

  const handleSaveJob = async (jobId: string, isCurrentlySaved: boolean = false) => {
    try {
      if (isCurrentlySaved) {
        await axios.delete(`/api/jobs/${jobId}/save`);
        toast.success('Job removed from saved!');
      } else {
        await axios.post(`/api/jobs/${jobId}/save`);
        toast.success('Job saved!');
      }
      
      // Toggle saved status
      setJobs(prevJobs => prevJobs.map(job => 
        job._id === jobId ? { ...job, isSaved: !isCurrentlySaved } : job
      ));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save job');
    }
  };

  const handleViewDetails = (jobId: string) => {
    navigate(`/job/${jobId}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleFilterChange = (key: keyof JobFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      location: '',
      type: '',
      minExperience: '',
      maxSalary: '',
      category: ''
    });
    setSearchTerm('');
  };

  const hasActiveFilters = () => {
    return searchTerm || Object.values(filters).some(value => value !== '');
  };

  const jobTypes = [
    { value: '', label: 'Any Type' },
    { value: 'full-time', label: 'Full Time' },
    { value: 'part-time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'remote', label: 'Remote' },
    { value: 'hybrid', label: 'Hybrid' }
  ];

  const experienceLevels = [
    { value: '', label: 'Any Experience' },
    { value: '0', label: 'Fresher (0 years)' },
    { value: '1', label: '1+ years' },
    { value: '2', label: '2+ years' },
    { value: '3', label: '3+ years' },
    { value: '5', label: '5+ years' },
    { value: '8', label: '8+ years' }
  ];

  const salaryRanges = [
    { value: '', label: 'Any Salary' },
    { value: '300000', label: '₹3 LPA+' },
    { value: '500000', label: '₹5 LPA+' },
    { value: '800000', label: '₹8 LPA+' },
    { value: '1000000', label: '₹10 LPA+' },
    { value: '1500000', label: '₹15 LPA+' },
    { value: '2000000', label: '₹20 LPA+' }
  ];

  const categories = [
    'Technology', 'Marketing', 'Design', 'Sales', 
    'Finance', 'Healthcare', 'Education', 'Internship',
    'Entry Level', 'Remote', 'Management'
  ];

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <CandidateSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading jobs...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Job Search</h1>
              <p className="text-gray-600 mt-1">Find your dream job from thousands of opportunities</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-orange-600">{stats.totalJobs}</div>
                <div className="text-sm text-gray-600">Jobs Available</div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 font-medium rounded-2xl hover:bg-gray-50 transition-all flex items-center space-x-2"
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
              </motion.button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search jobs by title, skills, company, or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                >
                  <Search className="w-5 h-5" />
                  <span>Search</span>
                </motion.button>
              </div>

              {/* Active Filters */}
              {hasActiveFilters() && (
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-sm text-gray-600">Active filters:</span>
                  {searchTerm && (
                    <div className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full flex items-center space-x-1">
                      <span>Search: "{searchTerm}"</span>
                      <button onClick={() => setSearchTerm('')} className="text-blue-500 hover:text-blue-700">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  {Object.entries(filters).map(([key, value]) => {
                    if (!value) return null;
                    let label = value;
                    if (key === 'type') {
                      label = jobTypes.find(t => t.value === value)?.label || value;
                    } else if (key === 'minExperience') {
                      label = experienceLevels.find(e => e.value === value)?.label || value;
                    } else if (key === 'maxSalary') {
                      label = salaryRanges.find(s => s.value === value)?.label || value;
                    }
                    return (
                      <div key={key} className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full flex items-center space-x-1">
                        <span>{key}: {label}</span>
                        <button onClick={() => handleFilterChange(key as keyof JobFilters, '')} className="text-green-500 hover:text-green-700">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                  <button
                    onClick={clearFilters}
                    className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </form>

            {/* Advanced Filters (Collapsible) */}
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 pt-6 border-t border-gray-200 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Location
                    </label>
                    <input
                      type="text"
                      placeholder="City, State, or Remote"
                      value={filters.location}
                      onChange={(e) => handleFilterChange('location', e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Clock className="w-4 h-4 inline mr-2" />
                      Job Type
                    </label>
                    <select
                      value={filters.type}
                      onChange={(e) => handleFilterChange('type', e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    >
                      {jobTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Briefcase className="w-4 h-4 inline mr-2" />
                      Experience
                    </label>
                    <select
                      value={filters.minExperience}
                      onChange={(e) => handleFilterChange('minExperience', e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    >
                      {experienceLevels.map(level => (
                        <option key={level.value} value={level.value}>{level.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DollarSign className="w-4 h-4 inline mr-2" />
                      Min Salary (₹)
                    </label>
                    <select
                      value={filters.maxSalary}
                      onChange={(e) => handleFilterChange('maxSalary', e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    >
                      {salaryRanges.map(range => (
                        <option key={range.value} value={range.value}>{range.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Award className="w-4 h-4 inline mr-2" />
                    Categories
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map(category => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => handleFilterChange('category', 
                          filters.category === category ? '' : category
                        )}
                        className={`px-3 py-1 rounded-full text-sm transition-all ${
                          filters.category === category
                            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Total Jobs</p>
                  <h3 className="text-3xl font-bold mt-1">{stats.totalJobs}</h3>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                  <Briefcase className="w-6 h-6" />
                </div>
              </div>
              <p className="text-blue-100 text-sm mt-2">Jobs available across all categories</p>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-3xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">High Demand</p>
                  <h3 className="text-3xl font-bold mt-1">
                    {jobs.filter(j => j.matchScore >= 80).length}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
              <p className="text-green-100 text-sm mt-2">Jobs with 80%+ match score</p>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Remote Opportunities</p>
                  <h3 className="text-3xl font-bold mt-1">
                    {jobs.filter(j => j.type === 'remote' || j.location.toLowerCase().includes('remote')).length}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
              </div>
              <p className="text-purple-100 text-sm mt-2">Work from anywhere jobs</p>
            </div>
          </div>

          {/* Jobs Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {jobs.map((job, index) => (
              <motion.div
                key={job._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100 hover:shadow-premium transition-all flex flex-col"
              >
                {/* Job Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {job.company.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{job.title}</h3>
                      <p className="text-sm text-gray-600 truncate">{job.company.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-orange-600">{job.matchScore}%</div>
                    <div className="text-xs text-gray-500">Match</div>
                  </div>
                </div>

                {/* Job Details */}
                <div className="space-y-3 mb-4 flex-1">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span className="capitalize">{job.type.replace('-', ' ')}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <DollarSign className="w-4 h-4" />
                      <span>{job.salary.formatted || `₹${job.salary.min.toLocaleString()} - ₹${job.salary.max.toLocaleString()}`}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Briefcase className="w-4 h-4" />
                      <span>{job.experience.text || `${job.experience.min}+ years`}</span>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1">
                    {job.requiredSkills.slice(0, 3).map((skill, skillIndex) => (
                      <span
                        key={skillIndex}
                        className="px-2 py-1 bg-gradient-to-r from-orange-50 to-red-50 text-orange-700 text-xs rounded-lg border border-orange-200"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.requiredSkills.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-lg">
                        +{job.requiredSkills.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Job Description Preview */}
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {job.shortDescription || job.description.substring(0, 120)}...
                  </p>

                  {/* Category and Views */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="px-2 py-1 bg-gray-100 rounded-lg">{job.category}</span>
                    <span>{job.metrics?.views || 0} views • {job.metrics?.applications || 0} applications</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2 mt-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleViewDetails(job._id)}
                    className="flex-1 py-2 px-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    View Details
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleApply(job._id)}
                    disabled={job.hasApplied}
                    className="flex-1 py-2 px-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                  >
                    {job.hasApplied ? 'Applied' : 'Apply Now'}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSaveJob(job._id, job.isSaved)}
                    className="p-2 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-all"
                  >
                    <Bookmark className={`w-5 h-5 ${job.isSaved ? 'fill-orange-500 text-orange-500' : ''}`} />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {jobs.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="text-gray-400 text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs found</h3>
              <p className="text-gray-600 mb-4">Try adjusting your search criteria or filters</p>
              <button
                onClick={clearFilters}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all"
              >
                Clear All Filters
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobSearch;