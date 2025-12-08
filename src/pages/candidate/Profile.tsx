// src/pages/candidate/Profile.tsx - COMPLETE FIXED VERSION
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Save, 
  Upload, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar,
  GraduationCap,
  Briefcase,
  Award,
  Globe,
  User,
  Plus,
  Trash2,
  Eye,
  Code,
  ExternalLink,
  Brain,
  Zap,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import CandidateSidebar from '../../components/candidate/Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

// Interfaces
interface Education {
  _id?: string;
  degree: string;
  institution: string;
  year: number;
  gpa?: string;
  fieldOfStudy?: string;
}

interface Experience {
  _id?: string;
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  isFresher?: boolean;
}

interface Skill {
  _id?: string;
  name: string;
  proficiency: number;
  yearsOfExperience: number;
}

interface Project {
  _id?: string;
  title: string;
  description: string;
  technologies: string;
  githubLink?: string;
  liveLink?: string;
  duration?: string;
}

interface ProfileData {
  personalInfo: {
    fullName: string;
    email: string;
    mobile: string;
    location: string;
    website?: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
    bio?: string;
  };
  education: Education[];
  experience: Experience[];
  skills: Skill[];
  projects: Project[];
  resume?: {
    url: string;
    originalName: string;
    uploadedAt: string;
  };
}

const CandidateProfile: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // State declarations
  const [profile, setProfile] = useState<ProfileData>({
    personalInfo: {
      fullName: '',
      email: '',
      mobile: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
      portfolio: '',
      bio: ''
    },
    education: [],
    experience: [],
    skills: [],
    projects: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'personal' | 'education' | 'experience' | 'skills' | 'projects' | 'resume'>('personal');
  const [hasAIAnalysis, setHasAIAnalysis] = useState(false);
  const [expandedItems, setExpandedItems] = useState<{
    experience: number[];
    education: number[];
    projects: number[];
  }>({
    experience: [],
    education: [],
    projects: []
  });

  useEffect(() => {
    if (user) {
      loadProfile();
      checkAIAnalysis();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const response = await axios.get('/api/candidate/profile');
      const data = response.data.data.profile;
      
      setProfile({
        personalInfo: {
          fullName: data.personalInfo?.fullName || user?.fullName || '',
          email: data.personalInfo?.email || user?.email || '',
          mobile: data.personalInfo?.mobile || user?.mobile || '',
          location: data.personalInfo?.location || '',
          website: data.personalInfo?.website || '',
          linkedin: data.personalInfo?.linkedin || '',
          github: data.personalInfo?.github || '',
          portfolio: data.personalInfo?.portfolio || '',
          bio: data.personalInfo?.bio || ''
        },
        education: data.education || [],
        experience: data.experience || [],
        skills: data.skills || [],
        projects: data.projects || [],
        resume: data.resume
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const checkAIAnalysis = async () => {
    try {
      const response = await axios.get('/api/candidate/ai-analysis/latest');
      if (response.data.status === 'success') {
        setHasAIAnalysis(true);
      }
    } catch (error) {
      console.log('No AI analysis found');
      setHasAIAnalysis(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Prepare profile data for API
      const profileData = {
        personalInfo: {
          fullName: profile.personalInfo.fullName,
          mobile: profile.personalInfo.mobile,
          location: profile.personalInfo.location,
          website: profile.personalInfo.website,
          linkedin: profile.personalInfo.linkedin,
          github: profile.personalInfo.github,
          portfolio: profile.personalInfo.portfolio,
          bio: profile.personalInfo.bio
        },
        education: profile.education.map(edu => ({
          degree: edu.degree,
          institution: edu.institution,
          year: parseInt(edu.year.toString()) || new Date().getFullYear(),
          gpa: edu.gpa,
          fieldOfStudy: edu.fieldOfStudy
        })),
        experience: profile.experience.map(exp => ({
          company: exp.company,
          position: exp.position,
          startDate: exp.startDate,
          endDate: exp.current ? undefined : exp.endDate,
          current: exp.current,
          isFresher: exp.isFresher || false,
          description: exp.description
        })),
        skills: profile.skills.map(skill => ({
          name: skill.name,
          proficiency: parseInt(skill.proficiency.toString()) || 5,
          yearsOfExperience: parseFloat(skill.yearsOfExperience.toString()) || 0
        })),
        projects: profile.projects.map(project => ({
          title: project.title,
          description: project.description,
          technologies: Array.isArray(project.technologies) 
            ? project.technologies 
            : (typeof project.technologies === 'string' 
                ? project.technologies.split(',').map(t => t.trim()).filter(t => t) 
                : []),
          githubLink: project.githubLink,
          liveLink: project.liveLink,
          duration: project.duration
        }))
      };

      console.log('Saving profile data:', profileData);

      // Send to backend API
      const response = await axios.put('/api/candidate/profile', profileData);
      
      if (response.data.status === 'success') {
        toast.success('Profile updated successfully!');
        
        // Reload profile to get the latest data from backend
        await loadProfile();
      } else {
        toast.error(response.data.message || 'Failed to update profile');
      }
    } catch (error: any) {
      console.error('Save profile error:', error);
      
      // Show detailed error message
      if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors.join(', ');
        toast.error(`Validation errors: ${errorMessages}`);
      } else {
        toast.error(error.response?.data?.message || 'Failed to update profile');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddEducation = () => {
    setProfile(prev => ({
      ...prev,
      education: [
        ...prev.education,
        {
          degree: '',
          institution: '',
          year: new Date().getFullYear(),
          fieldOfStudy: ''
        }
      ]
    }));
  };

  const handleRemoveEducation = (index: number) => {
    setProfile(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
    setExpandedItems(prev => ({
      ...prev,
      education: prev.education.filter(i => i !== index)
    }));
  };

  const handleAddExperience = () => {
    setProfile(prev => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          company: '',
          position: '',
          startDate: new Date().toISOString().split('T')[0],
          current: false,
          description: '',
          isFresher: false
        }
      ]
    }));
  };

  const handleRemoveExperience = (index: number) => {
    setProfile(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
    setExpandedItems(prev => ({
      ...prev,
      experience: prev.experience.filter(i => i !== index)
    }));
  };

  const handleAddSkill = () => {
    setProfile(prev => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          name: '',
          proficiency: 5,
          yearsOfExperience: 0
        }
      ]
    }));
  };

  const handleRemoveSkill = (index: number) => {
    setProfile(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const handleAddProject = () => {
    setProfile(prev => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          title: '',
          description: '',
          technologies: '',
          githubLink: '',
          liveLink: '',
          duration: ''
        }
      ]
    }));
  };

  const handleRemoveProject = (index: number) => {
    setProfile(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }));
    setExpandedItems(prev => ({
      ...prev,
      projects: prev.projects.filter(i => i !== index)
    }));
  };

// In Profile.tsx - Update handleFileUpload function
const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (!file) return;

  // Reset file input
  event.target.value = '';

  // Check file size (5MB limit)
  if (file.size > 5 * 1024 * 1024) {
    toast.error('File size must be less than 5MB');
    return;
  }

  // Check file type
  const allowedTypes = [
    'application/pdf', 
    'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ];
  
  if (!allowedTypes.includes(file.type)) {
    toast.error('Only PDF, DOC, DOCX, and TXT files are allowed');
    return;
  }

  const formData = new FormData();
  formData.append('resume', file);

  try {
    toast.loading('Uploading resume...');
    
    const response = await axios.post('/api/candidate/upload-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30 second timeout
    });
    
    toast.dismiss();
    
    if (response.data.status === 'success') {
      setProfile(prev => ({
        ...prev,
        resume: response.data.data.resume
      }));
      
      toast.success('Resume uploaded successfully!');
      
      // Check for AI analysis after upload
      setTimeout(() => {
        checkAIAnalysis();
      }, 2000);
    } else {
      toast.error(response.data.message || 'Upload failed');
    }
  } catch (error: any) {
    toast.dismiss();
    console.error('Upload error details:', error);
    
    if (error.code === 'ECONNABORTED') {
      toast.error('Upload timeout. Please try again.');
    } else if (error.response?.status === 413) {
      toast.error('File too large. Maximum size is 5MB.');
    } else if (error.response?.status === 415) {
      toast.error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.');
    } else if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else {
      toast.error('Failed to upload resume. Please try again.');
    }
  }
};

  const calculateProfileCompleteness = () => {
    let score = 0;
    if (profile.personalInfo.fullName) score += 10;
    if (profile.personalInfo.email) score += 10;
    if (profile.personalInfo.mobile) score += 10;
    if (profile.personalInfo.location) score += 10;
    if (profile.education.length > 0) score += 15;
    if (profile.experience.length > 0 || profile.projects.length > 0) score += 15;
    if (profile.skills.length > 0) score += 15;
    if (profile.projects.length > 0) score += 10;
    if (profile.resume?.url) score += 5;
    return Math.min(score, 100);
  };

  const handleViewResume = () => {
    if (!profile.resume?.url) {
      toast.error('No resume uploaded');
      return;
    }
    
    // Make sure URL is complete
    const resumeUrl = profile.resume.url.startsWith('http') 
      ? profile.resume.url 
      : `http://localhost:5000${profile.resume.url}`;
    
    window.open(resumeUrl, '_blank');
  };

  const toggleExpand = (type: 'experience' | 'education' | 'projects', index: number) => {
    setExpandedItems(prev => {
      const current = [...prev[type]];
      const existingIndex = current.indexOf(index);
      
      if (existingIndex >= 0) {
        // Remove if exists
        return {
          ...prev,
          [type]: current.filter(i => i !== index)
        };
      } else {
        // Add if not exists
        return {
          ...prev,
          [type]: [...current, index]
        };
      }
    });
  };

  const isExpanded = (type: 'experience' | 'education' | 'projects', index: number) => {
    return expandedItems[type].includes(index);
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <CandidateSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading profile...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
              <p className="text-gray-600 mt-1">Manage your candidate profile and resume</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-orange-600">{calculateProfileCompleteness()}%</div>
                <div className="text-sm text-gray-600">Profile Complete</div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </motion.button>
            </div>
          </div>

          {/* Profile Completeness Bar */}
          <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Profile Progress</span>
              <span className="text-sm text-gray-600">{calculateProfileCompleteness()}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-orange-500 to-red-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${calculateProfileCompleteness()}%` }}
              />
            </div>
            <div className="mt-4 text-sm text-gray-600">
              Complete your profile to get better job matches and increase your visibility to employers.
              {calculateProfileCompleteness() < 80 && (
                <span className="text-orange-600 font-medium ml-2">
                  Add {80 - calculateProfileCompleteness()}% more to optimize your profile.
                </span>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-surface rounded-3xl p-2 shadow-soft border border-gray-100">
            <div className="flex space-x-2 overflow-x-auto">
              {[
                { id: 'personal', label: 'Personal Info', icon: User },
                { id: 'education', label: 'Education', icon: GraduationCap },
                { id: 'experience', label: 'Experience', icon: Briefcase },
                { id: 'skills', label: 'Skills', icon: Award },
                { id: 'projects', label: 'Projects', icon: Code },
                { id: 'resume', label: 'Resume', icon: Upload }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-shrink-0 py-3 px-4 rounded-2xl font-medium transition-all flex items-center justify-center space-x-2 ${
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
            {activeTab === 'personal' && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Personal Information</h3>
                
                {/* Profile Picture */}
                <div className="flex items-center space-x-6 mb-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                    {user?.avatar ? (
                      <img 
                        src={user.avatar} 
                        alt={user.fullName}
                        className="w-24 h-24 rounded-2xl object-cover"
                      />
                    ) : (
                      <span className="text-white font-bold text-2xl">
                        {user?.fullName?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{user?.fullName}</h4>
                    <p className="text-gray-600">{user?.email}</p>
                    <button className="mt-2 text-sm text-blue-600 hover:text-blue-700">
                      Change photo
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={profile.personalInfo.fullName}
                      onChange={(e) => setProfile(prev => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, fullName: e.target.value }
                      }))}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4 inline mr-2" />
                      Email *
                    </label>
                    <input
                      type="email"
                      value={profile.personalInfo.email}
                      disabled
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-gray-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-2" />
                      Mobile *
                    </label>
                    <input
                      type="tel"
                      value={profile.personalInfo.mobile}
                      onChange={(e) => setProfile(prev => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, mobile: e.target.value }
                      }))}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Location *
                    </label>
                    <input
                      type="text"
                      value={profile.personalInfo.location}
                      onChange={(e) => setProfile(prev => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, location: e.target.value }
                      }))}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="e.g. San Francisco, CA"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Globe className="w-4 h-4 inline mr-2" />
                      LinkedIn Profile
                    </label>
                    <input
                      type="url"
                      value={profile.personalInfo.linkedin}
                      onChange={(e) => setProfile(prev => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, linkedin: e.target.value }
                      }))}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Globe className="w-4 h-4 inline mr-2" />
                      GitHub Profile
                    </label>
                    <input
                      type="url"
                      value={profile.personalInfo.github}
                      onChange={(e) => setProfile(prev => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, github: e.target.value }
                      }))}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="https://github.com/yourusername"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Professional Bio
                    </label>
                    <textarea
                      value={profile.personalInfo.bio}
                      onChange={(e) => setProfile(prev => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, bio: e.target.value }
                      }))}
                      rows={4}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                      placeholder="Tell us about yourself, your experience, and career goals..."
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900">Education</h3>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddEducation}
                    className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Education</span>
                  </motion.button>
                </div>

                <div className="space-y-4">
                  {profile.education.map((edu, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 bg-gray-50 rounded-2xl border border-gray-200 relative"
                    >
                      <button
                        onClick={() => handleRemoveEducation(index)}
                        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Degree *
                          </label>
                          <input
                            type="text"
                            value={edu.degree}
                            onChange={(e) => {
                              const newEducation = [...profile.education];
                              newEducation[index].degree = e.target.value;
                              setProfile(prev => ({ ...prev, education: newEducation }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. Bachelor of Science"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Institution *
                          </label>
                          <input
                            type="text"
                            value={edu.institution}
                            onChange={(e) => {
                              const newEducation = [...profile.education];
                              newEducation[index].institution = e.target.value;
                              setProfile(prev => ({ ...prev, education: newEducation }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. Stanford University"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Calendar className="w-4 h-4 inline mr-2" />
                            Year *
                          </label>
                          <input
                            type="number"
                            value={edu.year}
                            onChange={(e) => {
                              const newEducation = [...profile.education];
                              newEducation[index].year = parseInt(e.target.value) || new Date().getFullYear();
                              setProfile(prev => ({ ...prev, education: newEducation }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="2020"
                            min="1900"
                            max={new Date().getFullYear() + 5}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Field of Study
                          </label>
                          <input
                            type="text"
                            value={edu.fieldOfStudy || ''}
                            onChange={(e) => {
                              const newEducation = [...profile.education];
                              newEducation[index].fieldOfStudy = e.target.value;
                              setProfile(prev => ({ ...prev, education: newEducation }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. Computer Science"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            GPA/Percentage
                          </label>
                          <input
                            type="text"
                            value={edu.gpa || ''}
                            onChange={(e) => {
                              const newEducation = [...profile.education];
                              newEducation[index].gpa = e.target.value;
                              setProfile(prev => ({ ...prev, education: newEducation }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. 3.8/4.0 or 85%"
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {profile.education.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <GraduationCap className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">No education added</h4>
                    <p className="text-gray-600">Add your educational background to improve your profile</p>
                    <button
                      onClick={handleAddEducation}
                      className="mt-4 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all"
                    >
                      Add First Education
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Work Experience</h3>
                    <p className="text-gray-600 text-sm mt-1">
                      Add your work experience. If you're a fresher, you can leave this blank or add internships.
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddExperience}
                    className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Experience</span>
                  </motion.button>
                </div>

                <div className="space-y-4">
                  {profile.experience.map((exp, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 bg-gray-50 rounded-2xl border border-gray-200 relative"
                    >
                      <button
                        onClick={() => handleRemoveExperience(index)}
                        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Company *
                          </label>
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) => {
                              const newExperience = [...profile.experience];
                              newExperience[index].company = e.target.value;
                              setProfile(prev => ({ ...prev, experience: newExperience }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. Google"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Position *
                          </label>
                          <input
                            type="text"
                            value={exp.position}
                            onChange={(e) => {
                              const newExperience = [...profile.experience];
                              newExperience[index].position = e.target.value;
                              setProfile(prev => ({ ...prev, experience: newExperience }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. Software Engineer"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Start Date *
                          </label>
                          <input
                            type="date"
                            value={exp.startDate}
                            onChange={(e) => {
                              const newExperience = [...profile.experience];
                              newExperience[index].startDate = e.target.value;
                              setProfile(prev => ({ ...prev, experience: newExperience }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                          />
                        </div>

                        <div>
                          <label className="flex items-center space-x-2 mb-2">
                            <input
                              type="checkbox"
                              checked={exp.current}
                              onChange={(e) => {
                                const newExperience = [...profile.experience];
                                newExperience[index].current = e.target.checked;
                                if (e.target.checked) {
                                  newExperience[index].endDate = undefined;
                                }
                                setProfile(prev => ({ ...prev, experience: newExperience }));
                              }}
                              className="rounded text-orange-600 focus:ring-orange-500"
                            />
                            <span className="text-sm text-gray-700">Currently working here</span>
                          </label>
                          
                          {!exp.current && (
                            <div className="mt-2">
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                End Date *
                              </label>
                              <input
                                type="date"
                                value={exp.endDate || ''}
                                onChange={(e) => {
                                  const newExperience = [...profile.experience];
                                  newExperience[index].endDate = e.target.value;
                                  setProfile(prev => ({ ...prev, experience: newExperience }));
                                }}
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                              />
                            </div>
                          )}
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description
                          </label>
                          <textarea
                            value={exp.description}
                            onChange={(e) => {
                              const newExperience = [...profile.experience];
                              newExperience[index].description = e.target.value;
                              setProfile(prev => ({ ...prev, experience: newExperience }));
                            }}
                            rows={3}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                            placeholder="Describe your responsibilities and achievements..."
                          />
                        </div>

                        <div>
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={exp.isFresher || false}
                              onChange={(e) => {
                                const newExperience = [...profile.experience];
                                newExperience[index].isFresher = e.target.checked;
                                setProfile(prev => ({ ...prev, experience: newExperience }));
                              }}
                              className="rounded text-orange-600 focus:ring-orange-500"
                            />
                            <span className="text-sm text-gray-700">This is an internship/fresher role</span>
                          </label>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {profile.experience.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">No experience added</h4>
                    <p className="text-gray-600">Add your work experience or internships to showcase your background</p>
                    <button
                      onClick={handleAddExperience}
                      className="mt-4 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all"
                    >
                      Add First Experience
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900">Skills</h3>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddSkill}
                    className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Skill</span>
                  </motion.button>
                </div>

                <div className="space-y-4">
                  {profile.skills.map((skill, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 bg-gray-50 rounded-2xl border border-gray-200 relative"
                    >
                      <button
                        onClick={() => handleRemoveSkill(index)}
                        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Skill Name *
                          </label>
                          <input
                            type="text"
                            value={skill.name}
                            onChange={(e) => {
                              const newSkills = [...profile.skills];
                              newSkills[index].name = e.target.value;
                              setProfile(prev => ({ ...prev, skills: newSkills }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. React, JavaScript, Python"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Proficiency (1-10)
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="range"
                              min="1"
                              max="10"
                              value={skill.proficiency}
                              onChange={(e) => {
                                const newSkills = [...profile.skills];
                                newSkills[index].proficiency = parseInt(e.target.value);
                                setProfile(prev => ({ ...prev, skills: newSkills }));
                              }}
                              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <span className="text-sm font-medium text-gray-700 w-8">
                              {skill.proficiency}/10
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Years of Experience
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="50"
                            step="0.5"
                            value={skill.yearsOfExperience}
                            onChange={(e) => {
                              const newSkills = [...profile.skills];
                              newSkills[index].yearsOfExperience = parseFloat(e.target.value) || 0;
                              setProfile(prev => ({ ...prev, skills: newSkills }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. 2.5"
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {profile.skills.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Award className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">No skills added</h4>
                    <p className="text-gray-600">Add your technical and soft skills to improve job matches</p>
                    <button
                      onClick={handleAddSkill}
                      className="mt-4 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all"
                    >
                      Add First Skill
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Projects</h3>
                    <p className="text-gray-600 text-sm mt-1">
                      Showcase your projects, especially useful for freshers and students.
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleAddProject}
                    className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Project</span>
                  </motion.button>
                </div>

                <div className="space-y-4">
                  {profile.projects.map((project, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 bg-gray-50 rounded-2xl border border-gray-200 relative"
                    >
                      <button
                        onClick={() => handleRemoveProject(index)}
                        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Project Title *
                            </label>
                            <input
                              type="text"
                              value={project.title}
                              onChange={(e) => {
                                const newProjects = [...profile.projects];
                                newProjects[index].title = e.target.value;
                                setProfile(prev => ({ ...prev, projects: newProjects }));
                              }}
                              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                              placeholder="e.g. E-commerce Website"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Duration
                            </label>
                            <input
                              type="text"
                              value={project.duration || ''}
                              onChange={(e) => {
                                const newProjects = [...profile.projects];
                                newProjects[index].duration = e.target.value;
                                setProfile(prev => ({ ...prev, projects: newProjects }));
                              }}
                              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                              placeholder="e.g. 3 months, Jan 2023 - Mar 2023"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Technologies Used
                          </label>
                          <input
                            type="text"
                            value={Array.isArray(project.technologies) 
                              ? project.technologies.join(', ')
                              : project.technologies || ''
                            }
                            onChange={(e) => {
                              const newProjects = [...profile.projects];
                              newProjects[index].technologies = e.target.value;
                                
                              setProfile(prev => ({ ...prev, projects: newProjects }));
                            }}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                            placeholder="e.g. React, Node.js, MongoDB, Express"
                          />
                          <p className="text-xs text-gray-500 mt-1">Separate technologies with commas</p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Project Description *
                          </label>
                          <textarea
                            value={project.description}
                            onChange={(e) => {
                              const newProjects = [...profile.projects];
                              newProjects[index].description = e.target.value;
                              setProfile(prev => ({ ...prev, projects: newProjects }));
                            }}
                            rows={3}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                            placeholder="Describe the project, your role, and key achievements..."
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              GitHub Repository
                            </label>
                            <input
                              type="url"
                              value={project.githubLink || ''}
                              onChange={(e) => {
                                const newProjects = [...profile.projects];
                                newProjects[index].githubLink = e.target.value;
                                setProfile(prev => ({ ...prev, projects: newProjects }));
                              }}
                              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                              placeholder="https://github.com/username/project"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Live Demo
                            </label>
                            <input
                              type="url"
                              value={project.liveLink || ''}
                              onChange={(e) => {
                                const newProjects = [...profile.projects];
                                newProjects[index].liveLink = e.target.value;
                                setProfile(prev => ({ ...prev, projects: newProjects }));
                              }}
                              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                              placeholder="https://project-demo.com"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {profile.projects.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Code className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">No projects added</h4>
                    <p className="text-gray-600">Add your projects to showcase your practical experience</p>
                    <button
                      onClick={handleAddProject}
                      className="mt-4 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all"
                    >
                      Add First Project
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Resume Section */}
            {activeTab === 'resume' && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-900">Resume</h3>
                
                <div className="text-center py-8">
                  {profile.resume?.url ? (
                    <div className="space-y-6 max-w-md mx-auto">
                      <div className="w-20 h-20 bg-green-100 rounded-2xl flex items-center justify-center mx-auto">
                        <Upload className="w-10 h-10 text-green-600" />
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 text-lg">{profile.resume.originalName}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Uploaded on {new Date(profile.resume.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                          onClick={handleViewResume}
                          className="px-6 py-3 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 transition-all flex items-center justify-center space-x-2"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View Resume</span>
                        </button>
                        <button
                          onClick={() => document.getElementById('resume-upload')?.click()}
                          className="px-6 py-3 bg-white border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center space-x-2"
                        >
                          <Upload className="w-4 h-4" />
                          <span>Replace</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6 max-w-md mx-auto">
                      <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
                        <Upload className="w-10 h-10 text-gray-400" />
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 text-lg">No resume uploaded</h4>
                        <p className="text-gray-600 mt-1">
                          Upload your resume to get better job matches and allow AI to analyze your skills
                        </p>
                      </div>
                    </div>
                  )}

                  <input
                    id="resume-upload"
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  <div className="mt-8">
                    <label
                      htmlFor="resume-upload"
                      className="cursor-pointer px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all inline-flex items-center space-x-3"
                    >
                      <Upload className="w-5 h-5" />
                      <span>{profile.resume?.url ? 'Upload New Resume' : 'Upload Resume'}</span>
                    </label>
                  </div>

                  <div className="mt-6 text-sm text-gray-500 space-y-1">
                    <p>Supported formats: PDF, DOC, DOCX, TXT</p>
                    <p>Maximum file size: 5MB</p>
                  </div>

                  {/* AI Resume Analysis Section */}
                  {profile.resume?.url && (
                    <div className="mt-8 pt-8 border-t border-gray-200">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">AI Resume Analysis</h4>
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-200">
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                            <Brain className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h5 className="font-semibold text-gray-900">Get AI-Powered Resume Feedback</h5>
                            <p className="text-blue-700 text-sm">
                              Our AI will analyze your resume and provide detailed feedback on improvements.
                            </p>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <button 
                            onClick={() => navigate('/ai-analysis')}
                            className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium rounded-xl hover:shadow-lg transition-all flex items-center justify-center space-x-2"
                          >
                            <Brain className="w-5 h-5" />
                            <span>{hasAIAnalysis ? 'View AI Analysis Report' : 'Get AI Analysis'}</span>
                          </button>
                          
                          {hasAIAnalysis && (
                            <button 
                              onClick={async () => {
                                try {
                                  const response = await axios.post('/api/candidate/ai-analysis/generate');
                                  if (response.data.status === 'success') {
                                    toast.success('New AI analysis started! Check back in a few moments.');
                                    setHasAIAnalysis(false);
                                  }
                                } catch (error) {
                                  toast.error('Failed to start AI analysis');
                                }
                              }}
                              className="w-full px-6 py-3 bg-white border border-blue-300 text-blue-600 font-medium rounded-xl hover:bg-blue-50 transition-all flex items-center justify-center space-x-2"
                            >
                              <Zap className="w-5 h-5" />
                              <span>Generate New Analysis</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateProfile;