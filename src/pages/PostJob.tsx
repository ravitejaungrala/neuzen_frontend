// src/pages/PostJob.tsx - UPDATED with company name
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Wand2, DollarSign, MapPin, Calendar, Building } from 'lucide-react';
import Sidebar from '../components/layout/HRSidebar';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import HRSidebar from '../components/layout/HRSidebar';

const PostJob: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    companyName: user?.companyName || '',
    requiredSkills: [] as string[],
    experience: '',
    salary: { min: '', max: '', currency: 'USD' },
    location: '',
    type: 'full-time' as 'full-time' | 'part-time' | 'contract' | 'remote',
    status: 'active' as 'active' | 'paused' | 'closed'
  });

  const [currentSkill, setCurrentSkill] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Redirect if not HR
    if (user && user.role !== 'hr') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const addSkill = () => {
    if (currentSkill.trim() && !formData.requiredSkills.includes(currentSkill.trim())) {
      setFormData({
        ...formData,
        requiredSkills: [...formData.requiredSkills, currentSkill.trim()]
      });
      setCurrentSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({
      ...formData,
      requiredSkills: formData.requiredSkills.filter(s => s !== skill)
    });
  };

  const generateDescription = async () => {
    setIsGenerating(true);
    try {
      const response = await axios.post('/api/jobs/generate-description', {
        title: formData.title,
        requiredSkills: formData.requiredSkills,
        experience: formData.experience,
        companyName: formData.companyName || user?.companyName || 'Our Company'
      });

      if (response.data.status === 'success') {
        setFormData({
          ...formData,
          description: response.data.data.description
        });
        toast.success('AI description generated!');
      } else {
        toast.error('Failed to generate description');
      }
    } catch (error: any) {
      console.error('Generate description error:', error);
      // Fallback to default description if AI fails
      setFormData({
        ...formData,
        description: `We are looking for a skilled ${formData.title} to join our dynamic team at ${formData.companyName || user?.companyName || 'our company'}. The ideal candidate will have strong experience in ${formData.requiredSkills.slice(0, 3).join(', ')} and a passion for innovation.

Responsibilities:
- Develop and maintain high-quality software solutions
- Collaborate with cross-functional teams
- Participate in code reviews and technical discussions
- Stay updated with emerging technologies

Requirements:
- ${formData.experience}+ years of professional experience
- Proficiency in ${formData.requiredSkills.join(', ')}
- Strong problem-solving skills
- Excellent communication abilities

Join us and be part of an innovative team that values creativity and technical excellence!`
      });
      toast.success('Description generated!');
    } finally {
      setIsGenerating(false);
    }
  };

  // src/pages/PostJob.tsx - Update handleSubmit function
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (isSubmitting) return;
  
  setIsSubmitting(true);
  
  try {
    // Validate required fields
    if (!formData.title || !formData.description || !formData.location || !formData.experience) {
      toast.error('Please fill all required fields');
      setIsSubmitting(false);
      return;
    }

    if (!formData.companyName && user?.role === 'hr') {
      toast.error('Company name is required for HR users');
      setIsSubmitting(false);
      return;
    }

    // Prepare job data
    const jobData = {
      title: formData.title,
      description: formData.description,
      companyName: formData.companyName || user?.companyName,
      location: formData.location,
      type: formData.type,
      experience: {
        min: parseInt(formData.experience) || 0,
        max: parseInt(formData.experience) + 5 || 5
      },
      salary: {
        min: parseInt(formData.salary.min) || 0,
        max: parseInt(formData.salary.max) || 0,
        currency: formData.salary.currency,
        isNegotiable: false
      },
      requiredSkills: formData.requiredSkills,
      responsibilities: [
        'Develop and maintain software applications',
        'Collaborate with cross-functional teams',
        'Write clean, maintainable code',
        'Participate in code reviews'
      ],
      requirements: [
        'Bachelor\'s degree in Computer Science or related field',
        'Strong problem-solving skills',
        'Excellent communication abilities'
      ],
      benefits: [
        'Health insurance',
        'Flexible work hours',
        'Remote work options',
        'Professional development'
      ],
      status: 'active'
    };

    console.log('Posting job with data:', jobData);
    
    // Use jobs endpoint (not hr/jobs since that route might not exist)
    const response = await axios.post('/api/jobs', jobData);
    console.log('Job creation response:', response.data);
    
    if (response.data.status === 'success') {
      toast.success('Job posted successfully!');
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        companyName: user?.companyName || '',
        requiredSkills: [],
        experience: '',
        salary: { min: '', max: '', currency: 'USD' },
        location: '',
        type: 'full-time',
        status: 'active'
      });
      
      // Navigate to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } else {
      throw new Error(response.data.message || 'Failed to post job');
    }
    
  } catch (error: any) {
    console.error('Error posting job:', error);
    
    let errorMessage = 'Failed to post job';
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    toast.error(errorMessage);
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="flex h-screen bg-background">
      <HRSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Post New Job</h1>
              <p className="text-gray-600 mt-1">Create a new job posting that will be visible to all candidates</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100"
                >
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Job Details</h2>

                  {/* Company Name */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Building className="w-4 h-4 inline mr-2" />
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="Enter company name"
                    />
                    <p className="text-xs text-gray-500 mt-1">This will be visible to all candidates</p>
                  </div>

                  {/* Job Title */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      placeholder="e.g. Senior Frontend Developer"
                    />
                  </div>

                  {/* Job Description */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Job Description *
                      </label>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={generateDescription}
                        disabled={isGenerating || !formData.title}
                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 text-sm disabled:opacity-50"
                      >
                        <Wand2 className="w-4 h-4" />
                        <span>{isGenerating ? 'Generating...' : 'AI Generate'}</span>
                      </motion.button>
                    </div>
                    <textarea
                      required
                      rows={8}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                      placeholder="Describe the job responsibilities, requirements, and what you're looking for in a candidate..."
                    />
                  </div>

                  {/* Required Skills */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Required Skills *
                    </label>
                    <div className="flex space-x-2 mb-3">
                      <input
                        type="text"
                        value={currentSkill}
                        onChange={(e) => setCurrentSkill(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                        className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        placeholder="Add a skill and press Enter"
                      />
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={addSkill}
                        className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-2xl hover:bg-gray-200 transition-all"
                      >
                        <Plus className="w-5 h-5" />
                      </motion.button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.requiredSkills.map((skill) => (
                        <motion.span
                          key={skill}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="px-3 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl flex items-center space-x-2"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => removeSkill(skill)}
                            className="hover:bg-orange-600 rounded-full p-0.5 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  {/* Experience and Location */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Experience (years) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={formData.experience}
                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        placeholder="e.g. 5"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin className="w-4 h-4 inline mr-2" />
                        Location *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        placeholder="e.g. San Francisco, CA or Remote"
                      />
                    </div>
                  </div>

                  {/* Salary and Job Type */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <DollarSign className="w-4 h-4 inline mr-2" />
                        Salary Range
                      </label>
                      <div className="flex space-x-2">
                        <input
                          type="number"
                          value={formData.salary.min}
                          onChange={(e) => setFormData({
                            ...formData,
                            salary: { ...formData.salary, min: e.target.value }
                          })}
                          className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                          placeholder="Min"
                        />
                        <input
                          type="number"
                          value={formData.salary.max}
                          onChange={(e) => setFormData({
                            ...formData,
                            salary: { ...formData.salary, max: e.target.value }
                          })}
                          className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                          placeholder="Max"
                        />
                        <select
                          value={formData.salary.currency}
                          onChange={(e) => setFormData({
                            ...formData,
                            salary: { ...formData.salary, currency: e.target.value }
                          })}
                          className="w-24 px-3 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                        >
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="GBP">GBP</option>
                          <option value="INR">INR</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Job Type *
                      </label>
                      <select
                        required
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      >
                        <option value="full-time">Full-time</option>
                        <option value="part-time">Part-time</option>
                        <option value="contract">Contract</option>
                        <option value="remote">Remote</option>
                      </select>
                    </div>
                  </div>
                </motion.div>

                {/* Submit Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all text-lg disabled:opacity-50"
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Job Posting'}
                </motion.button>
              </form>
            </div>

            {/* Preview */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100 sticky top-8"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-4">Job Preview</h3>
                
                {formData.title ? (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 text-lg">{formData.title}</h4>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-2">
                        <span>{formData.type}</span>
                        <span>•</span>
                        <span>{formData.location}</span>
                        {formData.experience && (
                          <>
                            <span>•</span>
                            <span>{formData.experience} years</span>
                          </>
                        )}
                      </div>
                      {formData.companyName && (
                        <div className="text-sm text-blue-600 mt-1">
                          <Building className="w-3 h-3 inline mr-1" />
                          {formData.companyName}
                        </div>
                      )}
                    </div>

                    {formData.salary.min && formData.salary.max && (
                      <div className="text-sm text-gray-600">
                        <strong>Salary:</strong> {formData.salary.min} - {formData.salary.max} {formData.salary.currency}
                      </div>
                    )}

                    {formData.requiredSkills.length > 0 && (
                      <div>
                        <strong className="text-sm text-gray-700">Skills:</strong>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {formData.requiredSkills.slice(0, 5).map(skill => (
                            <span key={skill} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-lg">
                              {skill}
                            </span>
                          ))}
                          {formData.requiredSkills.length > 5 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-lg">
                              +{formData.requiredSkills.length - 5}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {formData.description && (
                      <div className="text-sm text-gray-600">
                        <p className="line-clamp-4">{formData.description}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <div className="text-4xl mb-2">📝</div>
                    <p>Fill in the job details to see preview</p>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostJob;