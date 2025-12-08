// src/pages/candidate/JobDetails.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Briefcase, 
  Clock,
  CheckCircle,
  Star,
  Share2,
  Bookmark,
  ExternalLink,
  Users,
  Award,
  X
} from 'lucide-react';
import Sidebar from '../../components/candidate/Sidebar';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Job {
  _id: string;
  title: string;
  description: string;
  company: {
    name: string;
    logo?: string;
    description?: string;
    website?: string;
  };
  location: string;
  type: string;
  experience: {
    min: number;
    max?: number;
  };
  salary: {
    min: number;
    max: number;
    currency: string;
  };
  requiredSkills: string[];
  preferredSkills?: string[];
  responsibilities?: string[];
  benefits?: string[];
  category: string;
  applicationProcess: {
    requiresCoverLetter: boolean;
    requiresResume: boolean;
    questions: Array<{
      question: string;
      type: string;
      required: boolean;
    }>;
  };
  metrics: {
    views: number;
    applications: number;
  };
  createdAt: string;
  hasApplied?: boolean;
  isSaved?: boolean;
  matchScore?: number;
}

const JobDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    answers: {} as Record<string, string>
  });

  useEffect(() => {
    if (id) {
      fetchJobDetails();
    }
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const response = await axios.get(`/api/jobs/${id}`);
      const jobData = response.data.data.job;
      setJob(jobData);
      setHasApplied(jobData.hasApplied || false);
      setSaved(jobData.isSaved || false);
    } catch (error) {
      toast.error('Failed to fetch job details');
      console.error('Error fetching job:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveJob = async () => {
    try {
      if (saved) {
        await axios.delete(`/api/jobs/${id}/save`);
        setSaved(false);
        toast.success('Job removed from saved jobs');
      } else {
        await axios.post(`/api/jobs/${id}/save`);
        setSaved(true);
        toast.success('Job saved successfully');
      }
    } catch (error) {
      toast.error('Failed to update saved status');
    }
  };

  const handleApply = async () => {
    if (!job) return;

    setApplying(true);
    try {
      const applicationPayload = {
        coverLetter: applicationData.coverLetter,
        answers: applicationData.answers
      };

      const response = await axios.post(`/api/jobs/${id}/apply`, applicationPayload);
      
      if (response.data.status === 'success') {
        toast.success('Application submitted successfully!');
        setHasApplied(true);
        setShowApplicationForm(false);
      } else {
        toast.error(response.data.message || 'Failed to submit application');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: job?.title,
          text: `Check out this job: ${job?.title} at ${job?.company.name}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Job link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading job details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Job Not Found</h3>
            <p className="text-gray-600 mb-4">The job you're looking for doesn't exist.</p>
            <Link to="/jobs" className="text-orange-500 hover:text-orange-600 font-medium">
              Back to Job Search
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <Link to="/jobs">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </motion.button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-1 text-gray-600">
                    <Briefcase className="w-4 h-4" />
                    <span>{job.company.name}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span className="capitalize">{job.type.replace('-', ' ')}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleShare}
                className="p-3 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all"
              >
                <Share2 className="w-5 h-5 text-gray-600" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSaveJob}
                className={`p-3 border rounded-2xl transition-all ${
                  saved
                    ? 'bg-orange-50 border-orange-200 text-orange-600'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Bookmark className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
              </motion.button>
              
              {!hasApplied ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowApplicationForm(true)}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>Apply Now</span>
                </motion.button>
              ) : (
                <div className="px-6 py-3 bg-green-100 text-green-800 font-semibold rounded-2xl flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5" />
                  <span>Already Applied</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Job Description */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
              >
                <h2 className="text-xl font-bold text-gray-900 mb-4">Job Description</h2>
                <div className="prose max-w-none text-gray-700">
                  {job.description.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4">{paragraph}</p>
                  ))}
                </div>
              </motion.div>

              {/* Requirements & Skills */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
              >
                <h2 className="text-xl font-bold text-gray-900 mb-4">Requirements & Skills</h2>
                
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Experience</h3>
                  <div className="flex items-center space-x-2 text-gray-700">
                    <Calendar className="w-4 h-4" />
                    <span>{job.experience.min}+ years</span>
                    {job.experience.max && <span> - {job.experience.max} years</span>}
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.requiredSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 bg-gradient-to-r from-orange-50 to-red-50 text-orange-700 rounded-xl border border-orange-200 font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {job.preferredSkills && job.preferredSkills.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Preferred Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {job.preferredSkills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200 font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Company Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">About {job.company.name}</h2>
                  {job.company.website && (
                    <a
                      href={job.company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-500 hover:text-orange-600 font-medium flex items-center space-x-1"
                    >
                      <span>Visit Website</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
                <p className="text-gray-700 mb-4">
                  {job.company.description || 'A dynamic company looking for talented individuals to join their team.'}
                </p>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Job Overview */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
              >
                <h3 className="font-semibold text-gray-900 mb-4">Job Overview</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Salary</p>
                      <p className="font-semibold text-gray-900">
                        ₹{job.salary.min.toLocaleString()} - ₹{job.salary.max.toLocaleString()} per year
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                      <Briefcase className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Job Type</p>
                      <p className="font-semibold text-gray-900 capitalize">{job.type.replace('-', ' ')}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Location</p>
                      <p className="font-semibold text-gray-900">{job.location}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Experience</p>
                      <p className="font-semibold text-gray-900">{job.experience.min}+ years</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-gray-600 to-gray-800 rounded-xl flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Posted</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(job.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Applications</p>
                      <p className="font-semibold text-gray-900">{job.metrics?.applications || 0}</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Why Apply Here */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
              >
                <h3 className="font-semibold text-gray-900 mb-4">Why Apply Here?</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 text-gray-700">
                    <Star className="w-5 h-5 text-orange-500 flex-shrink-0" />
                    <span>Great company culture and work environment</span>
                  </div>
                  <div className="flex items-center space-x-3 text-gray-700">
                    <DollarSign className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>Competitive salary and benefits package</span>
                  </div>
                  <div className="flex items-center space-x-3 text-gray-700">
                    <Briefcase className="w-5 h-5 text-blue-500 flex-shrink-0" />
                    <span>Growth opportunities and career advancement</span>
                  </div>
                  <div className="flex items-center space-x-3 text-gray-700">
                    <Users className="w-5 h-5 text-purple-500 flex-shrink-0" />
                    <span>Collaborative team and supportive management</span>
                  </div>
                </div>
              </motion.div>

              {/* Benefits */}
              {job.benefits && job.benefits.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
                >
                  <h3 className="font-semibold text-gray-900 mb-4">Benefits & Perks</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {job.benefits.slice(0, 6).map((benefit, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm text-gray-700">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Application Form Modal */}
      {showApplicationForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Apply for {job.title}</h2>
              <button
                onClick={() => setShowApplicationForm(false)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="bg-blue-50 rounded-xl p-4 mb-4">
                <p className="text-blue-700 text-sm">
                  Your profile will be automatically attached to this application. Make sure your profile is up to date!
                </p>
              </div>

              {job.applicationProcess.requiresCoverLetter && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cover Letter <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={applicationData.coverLetter}
                    onChange={(e) => setApplicationData({
                      ...applicationData,
                      coverLetter: e.target.value
                    })}
                    rows={6}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                    placeholder="Write your cover letter here... Explain why you're a great fit for this role."
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Recommended length: 200-400 words
                  </p>
                </div>
              )}

              {job.applicationProcess.questions && job.applicationProcess.questions.map((question, index) => (
                <div key={index}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {question.question} {question.required && <span className="text-red-500">*</span>}
                  </label>
                  {question.type === 'textarea' ? (
                    <textarea
                      value={applicationData.answers[question.question] || ''}
                      onChange={(e) => setApplicationData({
                        ...applicationData,
                        answers: {
                          ...applicationData.answers,
                          [question.question]: e.target.value
                        }
                      })}
                      rows={3}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                      placeholder="Your answer..."
                    />
                  ) : (
                    <input
                      type="text"
                      value={applicationData.answers[question.question] || ''}
                      onChange={(e) => setApplicationData({
                        ...applicationData,
                        answers: {
                          ...applicationData.answers,
                          [question.question]: e.target.value
                        }
                      })}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Your answer..."
                    />
                  )}
                </div>
              ))}

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowApplicationForm(false)}
                  className="flex-1 py-3 px-6 bg-gray-100 text-gray-700 font-semibold rounded-2xl hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="flex-1 py-3 px-6 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {applying ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      <span>Submit Application</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;