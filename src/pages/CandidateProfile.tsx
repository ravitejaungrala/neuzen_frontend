// src/pages/CandidateProfile.tsx - UPDATED
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Star, 
  Download,
  MessageCircle,
  Clock,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  FileText
} from 'lucide-react';

import axios from 'axios';
import toast from 'react-hot-toast';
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
      bio?: string;
      website?: string;
      linkedin?: string;
      github?: string;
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
        gpa?: string;
        fieldOfStudy?: string;
      }>;
      certifications?: string[];
      resume?: {
        url: string;
        originalName: string;
        fileSize: number;
      };
    };
  };
  status: string;
  matchScores: Array<{
    jobId: string;
    score: number;
    calculatedAt: string;
  }>;
  source: string;
  createdAt: string;
  aiInsights?: {
    strengths: string[];
    weaknesses: string[];
    missingSkills: string[];
    suggestedRoles: string[];
  };
}

const CandidateProfile: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'resume' | 'skills' | 'experience' | 'insights'>('resume');
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchCandidate();
    }
  }, [id]);

// src/pages/CandidateProfile.tsx - Update fetchCandidate function
const fetchCandidate = async () => {
  try {
    setLoading(true);
    console.log('Fetching candidate profile for ID:', id);
    
    const response = await axios.get(`/api/hr/candidates/${id}`);
    console.log('Candidate profile API response:', response.data);
    
    if (response.data.status === 'success') {
      const candidateData = response.data.data.candidate;
      console.log('Candidate data structure:', {
        id: candidateData._id,
        name: candidateData.userId?.fullName,
        email: candidateData.userId?.email,
        profileExists: !!candidateData.userId?.profile,
        applicationsCount: candidateData.applications?.length || 0,
        aiInsights: candidateData.aiInsights ? 'Exists' : 'Missing'
      });
      
      // Ensure the data has the expected structure
      if (!candidateData.userId?.profile) {
        candidateData.userId = {
          ...candidateData.userId,
          profile: {}
        };
      }
      
      setCandidate(candidateData);
    } else {
      toast.error(response.data.message || 'Failed to fetch candidate');
      navigate('/candidates');
    }
  } catch (error: any) {
    console.error('Fetch candidate error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      url: error.config?.url
    });
    
    // Provide more specific error messages
    if (error.response?.status === 404) {
      toast.error('Candidate not found. They may have been removed or the ID is incorrect.');
    } else if (error.response?.status === 403) {
      toast.error('You do not have permission to view this candidate.');
    } else if (error.response?.status === 401) {
      toast.error('Please login again to view candidate details.');
    } else {
      toast.error(error.response?.data?.message || 'Failed to fetch candidate profile');
    }
    
    navigate('/candidates');
  } finally {
    setLoading(false);
  }
};

  const tabs = [
    { id: 'resume', label: 'Resume', icon: FileText },
    { id: 'skills', label: 'Skills', icon: Award },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'insights', label: 'AI Insights', icon: Star },
  ];

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading candidate profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-gray-400 text-6xl mb-4">❌</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Candidate not found</h3>
            <button
              onClick={() => navigate('/candidates')}
              className="mt-4 px-6 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl"
            >
              Back to Candidates
            </button>
          </div>
        </div>
      </div>
    );
  }

  const userProfile = candidate.userId.profile || {};
  const skills = userProfile.skills || [];
  const experience = userProfile.experience || [];
  const education = userProfile.education || [];
  const certifications = userProfile.certifications || [];
  const location = userProfile.location || 'Not specified';
  
  const currentPosition = experience.length > 0 
    ? `${experience[0].position} at ${experience[0].company}`
    : 'Not specified';
  
  const totalExperience = experience.reduce((total, exp) => {
    const start = new Date(exp.startDate);
    const end = exp.current ? new Date() : new Date(exp.endDate || new Date());
    const diff = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    return total + Math.max(diff, 0);
  }, 0);
  
  const experienceYears = Math.floor(totalExperience / 12);

  const matchScore = candidate.matchScores?.[0]?.score || 0;

  const aiInsights = candidate.aiInsights || {
    strengths: [
      'Strong technical skills',
      'Good communication abilities',
      'Problem-solving mindset'
    ],
    weaknesses: [
      'Limited leadership experience',
      'Could improve on specific technologies'
    ],
    missingSkills: ['React Native', 'Kubernetes', 'AWS Lambda'],
    suggestedRoles: ['Senior Developer', 'Technical Lead', 'Solution Architect']
  };

  return (
    <div className="flex h-screen bg-background">
      <HRSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/candidates">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </motion.button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{candidate.userId.fullName}</h1>
                <p className="text-gray-600 mt-1">{currentPosition}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all flex items-center space-x-2"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Message</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
              >
                <Clock className="w-5 h-5" />
                <span>Schedule Interview</span>
              </motion.button>
            </div>
          </div>

          {/* Candidate Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1 bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  {candidate.userId.avatar ? (
                    <img 
                      src={candidate.userId.avatar} 
                      alt={candidate.userId.fullName}
                      className="w-20 h-20 rounded-2xl object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-xl">
                      {candidate.userId.fullName.split(' ').map(n => n[0]).join('')}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">{candidate.userId.fullName}</h2>
                <p className="text-gray-600 mb-4">{currentPosition}</p>
                
                {/* Match Score */}
                <div className="mb-6">
                  <div className="text-3xl font-bold text-orange-600 mb-1">{matchScore}%</div>
                  <div className="text-sm text-gray-500">AI Match Score</div>
                </div>

                {/* Contact Info */}
                <div className="space-y-3 text-left">
                  <div className="flex items-center space-x-3 text-sm text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span>{candidate.userId.email}</span>
                  </div>
                  {candidate.userId.mobile && (
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{candidate.userId.mobile}</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-3 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{location}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>{experienceYears} years experience</span>
                  </div>
                </div>

                {/* Download Resume */}
                {userProfile.resume?.url && (
                  <motion.a
                    href={userProfile.resume.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full mt-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-2xl hover:bg-gray-200 transition-all flex items-center justify-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Resume</span>
                  </motion.a>
                )}
              </div>
            </motion.div>

            {/* Main Content */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-3 space-y-6"
            >
              {/* Tabs */}
              <div className="bg-surface rounded-3xl p-2 shadow-soft border border-gray-100">
                <div className="flex space-x-2">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex-1 py-3 px-4 rounded-2xl font-medium transition-all flex items-center justify-center space-x-2 ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                {activeTab === 'resume' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Resume Overview</h3>
                    {userProfile.bio && (
                      <div className="prose max-w-none">
                        <p>{userProfile.bio}</p>
                      </div>
                    )}
                    
                    {education.length > 0 && (
                      <>
                        <h4 className="font-semibold text-gray-900 mt-6 mb-3 flex items-center space-x-2">
                          <GraduationCap className="w-5 h-5" />
                          <span>Education</span>
                        </h4>
                        <ul className="space-y-3">
                          {education.map((edu, index) => (
                            <li key={index} className="p-3 bg-gray-50 rounded-xl">
                              <div className="font-medium text-gray-900">{edu.degree}</div>
                              <div className="text-gray-600">{edu.institution} • {edu.year}</div>
                              {edu.gpa && <div className="text-sm text-gray-500">GPA: {edu.gpa}</div>}
                            </li>
                          ))}
                        </ul>
                      </>
                    )}

                    {certifications.length > 0 && (
                      <>
                        <h4 className="font-semibold text-gray-900 mt-6 mb-3">Certifications</h4>
                        <ul className="space-y-2">
                          {certifications.map((cert, index) => (
                            <li key={index} className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                              <span>{cert}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                )}

                {activeTab === 'skills' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Skills Assessment</h3>
                    {skills.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {skills.map((skill, index) => (
                          <motion.div
                            key={skill.name}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-4 border border-orange-100 text-center"
                          >
                            <div className="font-semibold text-gray-900">{skill.name}</div>
                            <div className="text-sm text-gray-600 mt-1">
                              Proficiency: {skill.proficiency}/10
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-400">
                        <div className="text-4xl mb-2">📝</div>
                        <p>No skills information available</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'experience' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Work Experience</h3>
                    {experience.length > 0 ? (
                      <div className="space-y-4">
                        {experience.map((exp, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex space-x-4 p-4 bg-gray-50 rounded-2xl"
                          >
                            <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                              <Briefcase className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{exp.position}</h4>
                              <p className="text-gray-600">{exp.company} • {exp.startDate} - {exp.current ? 'Present' : exp.endDate}</p>
                              {exp.description && (
                                <p className="text-gray-700 mt-2">{exp.description}</p>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-400">
                        <div className="text-4xl mb-2">💼</div>
                        <p>No experience information available</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'insights' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">AI Insights</h3>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Strengths */}
                      <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                        <h4 className="font-semibold text-green-900 mb-3 flex items-center space-x-2">
                          <Star className="w-5 h-5" />
                          <span>Strengths</span>
                        </h4>
                        <ul className="space-y-2">
                          {aiInsights.strengths.map((strength, index) => (
                            <li key={index} className="text-green-800 flex items-center space-x-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span>{strength}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Weaknesses */}
                      <div className="bg-orange-50 rounded-2xl p-6 border border-orange-200">
                        <h4 className="font-semibold text-orange-900 mb-3 flex items-center space-x-2">
                          <Award className="w-5 h-5" />
                          <span>Areas for Improvement</span>
                        </h4>
                        <ul className="space-y-2">
                          {aiInsights.weaknesses.map((weakness, index) => (
                            <li key={index} className="text-orange-800 flex items-center space-x-2">
                              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                              <span>{weakness}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Missing Skills */}
                      <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
                        <h4 className="font-semibold text-blue-900 mb-3">Missing Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {aiInsights.missingSkills.map((skill, index) => (
                            <span key={index} className="px-3 py-1 bg-white text-blue-700 rounded-full text-sm border border-blue-200">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Suggested Roles */}
                      <div className="bg-purple-50 rounded-2xl p-6 border border-purple-200">
                        <h4 className="font-semibold text-purple-900 mb-3">Suggested Roles</h4>
                        <div className="flex flex-wrap gap-2">
                          {aiInsights.suggestedRoles.map((role, index) => (
                            <span key={index} className="px-3 py-1 bg-white text-purple-700 rounded-full text-sm border border-purple-200">
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateProfile;