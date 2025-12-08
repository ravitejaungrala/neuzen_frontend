// src/pages/Settings.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Bell, 
  Moon, 
  Sun, 
  Link2, 
  Shield, 
  Download,
  Upload,
  Save,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Globe,
  MessageSquare,
  Edit,
  Star
} from 'lucide-react';
import Sidebar from '../components/layout/HRSidebar';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import HRSidebar from '../components/layout/HRSidebar';

interface ProfileData {
  fullName: string;
  email: string;
  mobile: string;
  companyName?: string;
  profile?: {
    location: string;
    bio: string;
    website: string;
    linkedin: string;
    github: string;
    skills: Array<{
      name: string;
      proficiency: number;
      yearsOfExperience: number;
    }>;
    experience: Array<{
      company: string;
      position: string;
      startDate: string;
      endDate?: string;
      current: boolean;
      description: string;
    }>;
    education: Array<{
      degree: string;
      institution: string;
      year: number;
      fieldOfStudy: string;
    }>;
  };
  preferences?: {
    notifications: {
      email: boolean;
      push: boolean;
    };
    jobAlerts: {
      active: boolean;
      frequency: 'daily' | 'weekly';
    };
    theme: 'light' | 'dark' | 'auto';
    language: string;
  };
}

const Settings: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'testimonials' | 'notifications' | 'appearance' | 'security'>('profile');
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    fullName: '',
    email: '',
    mobile: '',
    companyName: '',
    profile: {
      location: '',
      bio: '',
      website: '',
      linkedin: '',
      github: '',
      skills: [],
      experience: [],
      education: []
    },
    preferences: {
      notifications: {
        email: true,
        push: true
      },
      jobAlerts: {
        active: true,
        frequency: 'weekly'
      },
      theme: 'light',
      language: 'en'
    }
  });

  // Testimonial state
  const [testimonial, setTestimonial] = useState({
    content: '',
    position: '',
    rating: 5
  });
  const [showTestimonialModal, setShowTestimonialModal] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        email: user.email || '',
        mobile: user.mobile || '',
        companyName: user.companyName || '',
        profile: {
          location: user.profile?.location || '',
          bio: user.profile?.bio || '',
          website: user.profile?.website || '',
          linkedin: user.profile?.linkedin || '',
          github: user.profile?.github || '',
          skills: user.profile?.skills || [],
          experience: user.profile?.experience || [],
          education: user.profile?.education || []
        },
        preferences: user.preferences || {
          notifications: {
            email: true,
            push: true
          },
          jobAlerts: {
            active: true,
            frequency: 'weekly'
          },
          theme: 'light',
          language: 'en'
        }
      });
      setDarkMode(user.preferences?.theme === 'dark');
      
      // Fetch user's testimonial
      fetchUserTestimonial();
    }
  }, [user]);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Sun },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const fetchUserTestimonial = async () => {
    try {
      const response = await axios.get('/api/hr/testimonials/my');
      if (response.data.status === 'success') {
        const userTestimonial = response.data.data.testimonial;
        if (userTestimonial) {
          setTestimonial({
            content: userTestimonial.content || '',
            position: userTestimonial.position || '',
            rating: userTestimonial.rating || 5
          });
        }
      }
    } catch (error) {
      console.error('Error fetching testimonial:', error);
    }
  };

  const handleSubmitTestimonial = async () => {
    try {
      if (!testimonial.content || !testimonial.position) {
        toast.error('Please fill all required fields');
        return;
      }

      const response = await axios.put('/api/hr/testimonials', testimonial);
      if (response.data.status === 'success') {
        toast.success('Testimonial updated successfully!');
        setShowTestimonialModal(false);
        fetchUserTestimonial();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save testimonial');
    }
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      
      // Prepare update data
      const updateData = {
        fullName: profileData.fullName,
        mobile: profileData.mobile,
        companyName: profileData.companyName,
        profile: profileData.profile
      };
      
      // Use auth profile endpoint
      const response = await axios.put('/api/auth/profile', updateData);
      
      if (response.data.status === 'success') {
        // Update local auth context
        await updateUserProfile(updateData);
        toast.success('Profile updated successfully!');
      } else {
        throw new Error(response.data.message || 'Update failed');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    try {
      setLoading(true);
      await axios.put('/api/auth/profile', {
        preferences: {
          ...profileData.preferences,
          theme: darkMode ? 'dark' : 'light'
        }
      });
      toast.success('Preferences updated successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async () => {
    try {
      const response = await axios.get('/api/settings/export', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `profile-data-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Data exported successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to export data');
    }
  };

  const handleUploadAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      setLoading(true);
      const response = await axios.post('/api/settings/upload-avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast.success('Profile picture updated!');
      // Update user context or reload
      window.location.reload();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to upload avatar');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    // This would typically open a modal
    toast.success('Change password feature coming soon!');
  };

  return (
    <div className="flex h-screen bg-background">
      <HRSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
              <p className="text-gray-600 mt-1">Manage your account preferences and settings</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1 bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
            >
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </motion.div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-3 space-y-6"
            >
              {activeTab === 'profile' && (
                <div className="bg-surface rounded-3xl p-8 shadow-soft border border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Settings</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <User className="w-4 h-4 mr-2" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profileData.fullName}
                        onChange={(e) => setProfileData({...profileData, fullName: e.target.value})}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Mail className="w-4 h-4 mr-2" />
                        Email
                      </label>
                      <input
                        type="email"
                        value={profileData.email}
                        disabled
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-gray-500 cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Phone className="w-4 h-4 mr-2" />
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={profileData.mobile}
                        onChange={(e) => setProfileData({...profileData, mobile: e.target.value})}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <MapPin className="w-4 h-4 mr-2" />
                        Location
                      </label>
                      <input
                        type="text"
                        value={profileData.profile?.location || ''}
                        onChange={(e) => setProfileData({
                          ...profileData, 
                          profile: {...profileData.profile!, location: e.target.value}
                        })}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        placeholder="City, Country"
                      />
                    </div>
                    {user?.role === 'hr' && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                          <Briefcase className="w-4 h-4 mr-2" />
                          Company Name
                        </label>
                        <input
                          type="text"
                          value={profileData.companyName || ''}
                          onChange={(e) => setProfileData({...profileData, companyName: e.target.value})}
                          className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                          placeholder="Your company name"
                        />
                      </div>
                    )}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Globe className="w-4 h-4 mr-2" />
                        Bio
                      </label>
                      <textarea
                        value={profileData.profile?.bio || ''}
                        onChange={(e) => setProfileData({
                          ...profileData, 
                          profile: {...profileData.profile!, bio: e.target.value}
                        })}
                        rows={3}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                        placeholder="Tell us about yourself..."
                      />
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSaveProfile}
                      disabled={loading}
                      className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 disabled:opacity-50"
                    >
                      <Save className="w-5 h-5" />
                      <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                    </motion.button>
                    
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadAvatar}
                        className="hidden"
                        disabled={loading}
                      />
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-6 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all flex items-center space-x-2"
                      >
                        <Upload className="w-5 h-5" />
                        <span>Upload Photo</span>
                      </motion.div>
                    </label>
                  </div>
                </div>
              )}

              {activeTab === 'testimonials' && (
                <div className="bg-surface rounded-3xl p-8 shadow-soft border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">Your Testimonial</h2>
                      <p className="text-gray-600 mt-1">Share your experience with AI Hire</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowTestimonialModal(true)}
                      className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                    >
                      <Edit className="w-5 h-5" />
                      <span>{testimonial.content ? 'Edit' : 'Add'} Testimonial</span>
                    </motion.button>
                  </div>

                  {testimonial.content ? (
                    <div className="space-y-6">
                      <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                        <div className="flex items-center space-x-2 mb-4">
                          <div className="flex items-center space-x-1">
                            {[...Array(testimonial.rating)].map((_, i) => (
                              <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                            ))}
                          </div>
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                            Active
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-2">{testimonial.position}</h4>
                        <p className="text-gray-700 mb-4">{testimonial.content}</p>
                        <div className="text-sm text-gray-500">
                          Your testimonial will be displayed on the public testimonials page.
                        </div>
                      </div>
                      
                      <div className="p-6 bg-orange-50 rounded-2xl border border-orange-200">
                        <h4 className="font-semibold text-orange-900 mb-2">Preview</h4>
                        <p className="text-orange-800 mb-4">This is how your testimonial will appear to others:</p>
                        <div className="bg-white p-6 rounded-xl border border-orange-300">
                          <div className="flex items-center space-x-1 mb-4">
                            {[...Array(testimonial.rating)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                            ))}
                          </div>
                          <p className="text-gray-700 italic mb-4">"{testimonial.content}"</p>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center text-white">
                              {user?.fullName?.charAt(0) || 'H'}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{user?.fullName}</div>
                              <div className="text-sm text-gray-600">{testimonial.position}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="text-gray-400 text-6xl mb-4">💬</div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No testimonial yet</h3>
                      <p className="text-gray-600 mb-6">Share your experience to help others discover AI Hire</p>
                      <button
                        onClick={() => setShowTestimonialModal(true)}
                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl"
                      >
                        Share Your Story
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="bg-surface rounded-3xl p-8 shadow-soft border border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Notification Preferences</h2>
                  
                  <div className="space-y-6">
                    {[
                      { 
                        label: 'Email Notifications', 
                        description: 'Receive updates via email',
                        key: 'email' as const
                      },
                      { 
                        label: 'Push Notifications', 
                        description: 'Get real-time browser notifications',
                        key: 'push' as const
                      },
                      { 
                        label: 'Weekly Reports', 
                        description: 'Get weekly hiring analytics',
                        key: 'weeklyReports' as const
                      },
                      { 
                        label: 'Candidate Alerts', 
                        description: 'New candidate matches',
                        key: 'candidateAlerts' as const
                      },
                    ].map((item, index) => (
                      <div key={item.label} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                        <div>
                          <div className="font-medium text-gray-900">{item.label}</div>
                          <div className="text-sm text-gray-600">{item.description}</div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={item.key === 'email' ? profileData.preferences?.notifications.email : 
                                    item.key === 'push' ? profileData.preferences?.notifications.push :
                                    item.key === 'weeklyReports' ? true :
                                    item.key === 'candidateAlerts' ? true : false}
                            onChange={(e) => {
                              if (item.key === 'email' || item.key === 'push') {
                                setProfileData({
                                  ...profileData,
                                  preferences: {
                                    ...profileData.preferences!,
                                    notifications: {
                                      ...profileData.preferences!.notifications,
                                      [item.key]: e.target.checked
                                    }
                                  }
                                });
                              }
                            }}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Alert Frequency</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {['daily', 'weekly'].map((freq) => (
                        <button
                          key={freq}
                          onClick={() => setProfileData({
                            ...profileData,
                            preferences: {
                              ...profileData.preferences!,
                              jobAlerts: {
                                ...profileData.preferences!.jobAlerts,
                                frequency: freq as 'daily' | 'weekly'
                              }
                            }
                          })}
                          className={`p-4 rounded-2xl border-2 transition-all ${
                            profileData.preferences?.jobAlerts.frequency === freq
                              ? 'border-orange-500 bg-orange-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="font-medium text-gray-900 capitalize">{freq}</div>
                          <div className="text-sm text-gray-600">
                            {freq === 'daily' ? 'Get updates every day' : 'Get updates every week'}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSavePreferences}
                    disabled={loading}
                    className="mt-8 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                  >
                    <Save className="w-5 h-5" />
                    <span>{loading ? 'Saving...' : 'Save Preferences'}</span>
                  </motion.button>
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="bg-surface rounded-3xl p-8 shadow-soft border border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Appearance</h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl">
                      <div className="flex items-center space-x-3">
                        {darkMode ? <Moon className="w-6 h-6 text-gray-900" /> : <Sun className="w-6 h-6 text-gray-900" />}
                        <div>
                          <div className="font-medium text-gray-900">Dark Mode</div>
                          <div className="text-sm text-gray-600">Switch between light and dark themes</div>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={darkMode}
                          onChange={(e) => setDarkMode(e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                      </label>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Layout Density</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {['Default', 'Compact', 'Comfortable', 'Spacious'].map((layout) => (
                          <motion.button
                            key={layout}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-4 bg-white border-2 border-gray-200 rounded-2xl hover:border-orange-500 transition-all text-center"
                          >
                            <div className="font-medium text-gray-900">{layout}</div>
                            <div className="text-sm text-gray-600 mt-1">Layout</div>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Language</h3>
                      <select
                        value={profileData.preferences?.language || 'en'}
                        onChange={(e) => setProfileData({
                          ...profileData,
                          preferences: {
                            ...profileData.preferences!,
                            language: e.target.value
                          }
                        })}
                        className="w-full md:w-64 px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="hi">Hindi</option>
                      </select>
                    </div>

                    <div className="flex space-x-4">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleExportData}
                        className="px-6 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all flex items-center space-x-2"
                      >
                        <Download className="w-5 h-5" />
                        <span>Export Settings</span>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSavePreferences}
                        disabled={loading}
                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                      >
                        <Save className="w-5 h-5" />
                        <span>{loading ? 'Saving...' : 'Save Appearance'}</span>
                      </motion.button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="bg-surface rounded-3xl p-8 shadow-soft border border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Security</h2>
                  
                  <div className="space-y-6">
                    <div className="p-6 bg-gray-50 rounded-2xl">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
                      <p className="text-gray-600 mb-4">Update your password to keep your account secure</p>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleChangePassword}
                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                      >
                        Change Password
                      </motion.button>
                    </div>

                    <div className="p-6 bg-gray-50 rounded-2xl">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Two-Factor Authentication</h3>
                      <p className="text-gray-600 mb-4">Add an extra layer of security to your account</p>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Status: <span className="font-semibold text-red-600">Not enabled</span></span>
                        <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-2xl hover:bg-gray-50 transition-all">
                          Enable 2FA
                        </button>
                      </div>
                    </div>

                    <div className="p-6 bg-red-50 rounded-2xl border border-red-200">
                      <h3 className="text-lg font-semibold text-red-900 mb-4">Danger Zone</h3>
                      <p className="text-red-700 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                      <button className="px-6 py-3 bg-red-600 text-white font-semibold rounded-2xl hover:bg-red-700 transition-all">
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Testimonial Modal */}
      {showTestimonialModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              Share Your Experience
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Position/Role *
                </label>
                <input
                  type="text"
                  value={testimonial.position}
                  onChange={(e) => setTestimonial({...testimonial, position: e.target.value})}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  placeholder="e.g., HR Director, Talent Acquisition Lead, Founder"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating (1-5 stars)
                </label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setTestimonial({...testimonial, rating: star})}
                      className="p-2 hover:scale-110 transition-transform"
                    >
                      <Star className={`w-8 h-8 ${
                        star <= testimonial.rating 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-gray-300'
                      }`} />
                    </button>
                  ))}
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  How would you rate your experience with AI Hire?
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Testimonial *
                </label>
                <textarea
                  value={testimonial.content}
                  onChange={(e) => setTestimonial({...testimonial, content: e.target.value})}
                  rows={6}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                  placeholder="Share your experience with AI Hire. How has it helped your hiring process? What do you like most about it?"
                  maxLength={500}
                />
                <div className="text-xs text-gray-500 mt-2 text-right">
                  {testimonial.content.length}/500 characters
                </div>
              </div>
              
              <div className="flex space-x-4 pt-4">
                <button
                  onClick={() => setShowTestimonialModal(false)}
                  className="flex-1 px-6 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitTestimonial}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
                >
                  {testimonial.content ? 'Update' : 'Publish'} Testimonial
                </button>
              </div>
              
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  <strong>Note:</strong> Your testimonial will be publicly visible on the testimonials page. 
                  Please ensure it's appropriate and reflects your honest experience.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;