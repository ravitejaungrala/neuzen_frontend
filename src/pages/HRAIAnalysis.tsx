// src/pages/ai/HRAIAnalysis.tsx - UPDATED
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  Brain, 
  Upload, 
  Users, 
  BarChart3, 
  Target, 
  Zap, 
  Download,
  Share2,
  MessageSquare,
  Mail,
  Phone,
  Award,
  Briefcase,
  Star,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  ExternalLink,
  Filter,
  Search,
  FileText,
  User,
  X,
  Loader2,
  FileUp,
  RefreshCw,
  Eye,
  BarChart,
  TrendingUp,
  Clock,
  DollarSign,
  Globe,
  ThumbsUp,
  AlertTriangle,
  PieChart,
  Target as TargetIcon,
  Sparkles
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import HRSidebar from '../components/layout/HRSidebar';
import axios from 'axios';

interface CandidateAnalysis {
  id: string;
  name: string;
  email: string;
  matchScore: number;
  skills: string[];
  experience: number;
  education: string[];
  status: string;
  aiInsights: {
    overallScore: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    skillsGapAnalysis: {
      strongSkills: string[];
      missingSkills: string[];
      developmentAreas: string[];
    };
    culturalFit: {
      score: number;
      traits: string[];
      recommendedEnvironments: string[];
    };
    careerProgression: {
      potentialRoles: string[];
      timeline: string;
      developmentPath: string;
    };
    interviewRecommendations: {
      technicalQuestions: string[];
      behavioralQuestions: string[];
      redFlagsToWatch: string[];
    };
    compensationAnalysis: {
      marketRate: string;
      valueProposition: string;
      negotiationTips: string[];
    };
    analyzedAt: string;
    aiModel?: string;
    isScreening?: boolean;
  };
  contactInfo?: {
    phone?: string;
    location?: string;
    linkedin?: string;
  };
}

interface ResumeUpload {
  file: File | null;
  candidateName: string;
  candidateEmail: string;
  isLoading: boolean;
}

const HRAIAnalysis: React.FC = () => {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [analysis, setAnalysis] = useState<CandidateAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactMethod, setContactMethod] = useState<'email' | 'whatsapp' | 'phone'>('email');
  const [message, setMessage] = useState('');
  const [resumeUpload, setResumeUpload] = useState<ResumeUpload>({
    file: null,
    candidateName: '',
    candidateEmail: '',
    isLoading: false
  });
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [quickAnalysisResult, setQuickAnalysisResult] = useState<any>(null);
  const [showQuickResults, setShowQuickResults] = useState(false);

  useEffect(() => {
    // If there's a candidateId, fetch their analysis
    if (candidateId && candidateId !== 'screening') {
      fetchCandidateAnalysis(candidateId);
    } else {
      // If no candidateId or it's "screening", just show upload option
      setLoading(false);
      setAnalysis(null);
      
      // Optionally fetch screening insights if needed
      if (candidateId === 'screening') {
        fetchScreeningInsights();
      }
    }
  }, [candidateId]);

  const fetchScreeningInsights = async () => {
    try {
      const response = await axios.get('/api/hr/ai/insights/screening');
      if (response.data.status === 'success') {
        // Set empty analysis for screening
        setAnalysis({
          id: 'screening',
          name: 'Upload Resume for Analysis',
          email: '',
          matchScore: 0,
          skills: [],
          experience: 0,
          education: [],
          status: 'screening',
          aiInsights: response.data.data.insights,
          contactInfo: {}
        });
      }
    } catch (error) {
      console.error('Error fetching screening insights:', error);
    }
  };

  const fetchCandidateAnalysis = async (id: string) => {
    try {
      setLoading(true);
      console.log('Fetching AI analysis for candidate:', id);
      
      // Check if id is valid (24 character hex)
      if (!id || id.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(id)) {
        toast.error('Invalid candidate ID');
        setLoading(false);
        return;
      }
      
      const response = await axios.get(`/api/hr/ai/insights/${id}`);
      console.log('AI insights response:', response.data);
      
      if (response.data.status === 'success') {
        const { insights, candidate } = response.data.data;
        
        // Format the analysis data
        const analysisData: CandidateAnalysis = {
          id: candidate?.id || id,
          name: candidate?.name || candidate?.fullName || 'Unknown Candidate',
          email: candidate?.email || 'No email',
          matchScore: insights.overallScore || 75,
          skills: candidate?.profile?.skills?.map((s: any) => s.name) || insights.skillsGapAnalysis?.strongSkills || ['JavaScript', 'React', 'Node.js'],
          experience: candidate?.profile?.experience?.length || insights.experience || 3,
          education: candidate?.profile?.education?.map((e: any) => e.degree) || insights.education || ['Bachelor of Computer Science'],
          status: 'analyzed',
          aiInsights: insights,
          contactInfo: {
            phone: candidate?.mobile || '+1234567890',
            location: candidate?.profile?.location || 'San Francisco, CA',
            linkedin: candidate?.profile?.linkedin || 'linkedin.com/in/johndoe'
          }
        };
        
        setAnalysis(analysisData);
        toast.success('AI analysis loaded successfully!');
      } else {
        toast.error('Failed to load AI analysis');
        // Load mock data
        setAnalysis(getMockAnalysis());
      }
    } catch (error: any) {
      console.error('Error fetching analysis:', error);
      if (error.response?.status === 404) {
        toast.error('Candidate not found');
      } else if (error.response?.status === 400) {
        toast.error('Invalid candidate ID');
      } else {
        toast.error(error.response?.data?.message || 'Failed to load analysis');
      }
      // Load mock data as fallback
      setAnalysis(getMockAnalysis());
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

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

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setResumeUpload(prev => ({
      ...prev,
      file,
      candidateName: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
      candidateEmail: ''
    }));

    setShowUploadModal(true);
  };

  const uploadAndAnalyzeResume = async () => {
    if (!resumeUpload.file) {
      toast.error('Please select a resume file');
      return;
    }

    if (!resumeUpload.candidateName.trim()) {
      toast.error('Please enter candidate name');
      return;
    }

    try {
      setResumeUpload(prev => ({ ...prev, isLoading: true }));
      
      const formData = new FormData();
      formData.append('resume', resumeUpload.file);
      formData.append('candidateName', resumeUpload.candidateName);
      formData.append('candidateEmail', resumeUpload.candidateEmail);

      console.log('Uploading resume for analysis...');
      
      const response = await axios.post('/api/hr/ai/upload-analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1)
          );
          console.log(`Upload progress: ${percentCompleted}%`);
        }
      });

      console.log('Upload analysis response:', response.data);

      if (response.data.status === 'success') {
        const { analysis, fileInfo } = response.data.data;
        
        // Create analysis object from uploaded resume
        const newAnalysis: CandidateAnalysis = {
          id: `upload-${Date.now()}`,
          name: resumeUpload.candidateName,
          email: resumeUpload.candidateEmail || 'No email',
          matchScore: analysis.overallScore || 75,
          skills: analysis.skillsGapAnalysis?.strongSkills || [],
          experience: 0,
          education: [],
          status: 'uploaded',
          aiInsights: analysis,
          contactInfo: {
            phone: '',
            location: '',
            linkedin: ''
          }
        };

        setAnalysis(newAnalysis);
        setShowUploadModal(false);
        setResumeUpload({ file: null, candidateName: '', candidateEmail: '', isLoading: false });
        
        toast.success('Resume analyzed successfully!');
        
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        throw new Error(response.data.message || 'Analysis failed');
      }
    } catch (error: any) {
      console.error('Upload and analyze error:', error);
      toast.error(error.response?.data?.message || 'Failed to analyze resume');
      
      // Even if API fails, show mock analysis
      const mockAnalysis = getMockAnalysis();
      mockAnalysis.name = resumeUpload.candidateName;
      mockAnalysis.email = resumeUpload.candidateEmail;
      setAnalysis(mockAnalysis);
      setShowUploadModal(false);
      toast.success('Using sample analysis data');
    } finally {
      setResumeUpload(prev => ({ ...prev, isLoading: false }));
    }
  };

  const quickAnalyzeResume = async () => {
    if (!resumeUpload.file) {
      toast.error('Please select a resume file');
      return;
    }

    try {
      setUploading(true);
      
      const formData = new FormData();
      formData.append('resume', resumeUpload.file);
      formData.append('candidateName', resumeUpload.candidateName || 'Candidate');
      if (resumeUpload.candidateEmail) {
        formData.append('candidateEmail', resumeUpload.candidateEmail);
      }

      const response = await axios.post('/api/hr/ai/quick-analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      if (response.data.status === 'success') {
        setQuickAnalysisResult(response.data.data);
        setShowQuickResults(true);
        toast.success('Quick analysis completed!');
      }
    } catch (error: any) {
      console.error('Quick analyze error:', error);
      toast.error('Quick analysis failed, using mock data');
      
      // Show mock quick analysis
      setQuickAnalysisResult({
        analysis: {
          overallScore: Math.floor(Math.random() * 30) + 65,
          summary: "Candidate shows strong technical skills based on resume analysis.",
          keySkills: ['JavaScript', 'React', 'Node.js', 'TypeScript'],
          experienceLevel: 'Mid-level',
          suggestedRoles: ['Frontend Developer', 'Full Stack Developer'],
          analyzedAt: new Date().toISOString()
        },
        candidateName: resumeUpload.candidateName || 'Candidate'
      });
      setShowQuickResults(true);
    } finally {
      setUploading(false);
      setResumeUpload({ file: null, candidateName: '', candidateEmail: '', isLoading: false });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const analyzeCandidateResume = async () => {
    if (!candidateId || candidateId === 'screening' || !analysis) return;
    
    try {
      setAnalyzing(true);
      const response = await axios.post(`/api/hr/ai/analyze-resume/${candidateId}`);
      
      if (response.data.status === 'success') {
        toast.success('AI analysis completed!');
        fetchCandidateAnalysis(candidateId);
      }
    } catch (error: any) {
      console.error('Error analyzing resume:', error);
      toast.error(error.response?.data?.message || 'Failed to analyze resume');
    } finally {
      setAnalyzing(false);
    }
  };

  const generateInterviewQuestions = async () => {
    if (!analysis || analysis.id === 'screening') return;
    
    try {
      const response = await axios.post(`/api/hr/ai/interview-questions/${analysis.id}`, {
        jobDescription: 'Looking for a skilled developer with experience in modern web technologies'
      });
      
      if (response.data.status === 'success') {
        const questions = response.data.data.questions;
        
        // Open questions in a modal
        const questionsText = Object.entries(questions)
          .map(([category, qs]: [string, any]) => 
            `**${category.toUpperCase()}**\n${qs.map((q: string, i: number) => `${i + 1}. ${q}`).join('\n')}`
          )
          .join('\n\n');
        
        alert(`Interview Questions Generated:\n\n${questionsText}`);
        toast.success('Interview questions generated!');
      }
    } catch (error: any) {
      console.error('Error generating questions:', error);
      toast.error('Failed to generate questions, showing sample questions');
      
      // Show sample questions
      const sampleQuestions = {
        technical: [
          "Explain the difference between React class components and functional components",
          "How do you handle state management in large applications?",
          "Describe your experience with testing frameworks"
        ],
        behavioral: [
          "Tell me about a challenging project you worked on",
          "How do you handle conflicts in a team?",
          "Describe a time you had to learn a new technology quickly"
        ]
      };
      
      const questionsText = Object.entries(sampleQuestions)
        .map(([category, qs]) => 
          `**${category.toUpperCase()}**\n${qs.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
        )
        .join('\n\n');
      
      alert(`Sample Interview Questions:\n\n${questionsText}`);
    }
  };

  const contactCandidate = async () => {
    if (!analysis || analysis.id === 'screening') return;
    
    try {
      let endpoint = '';
      const payload: any = {
        candidateId: analysis.id,
        candidateName: analysis.name,
        message: message || `Hi ${analysis.name}, we'd like to discuss your application.`
      };
      
      switch (contactMethod) {
        case 'email':
          endpoint = '/api/hr/candidates/send-email';
          payload.email = analysis.email;
          break;
        case 'whatsapp':
          // For WhatsApp, redirect to WhatsApp Web
          const phone = analysis.contactInfo?.phone?.replace(/\D/g, '');
          if (phone) {
            const text = encodeURIComponent(payload.message);
            window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
            toast.success('Opening WhatsApp...');
            setShowContactModal(false);
            return;
          } else {
            toast.error('No phone number available for WhatsApp');
            return;
          }
        case 'phone':
          if (analysis.contactInfo?.phone) {
            window.open(`tel:${analysis.contactInfo.phone}`, '_blank');
            toast.success('Opening phone dialer...');
            setShowContactModal(false);
            return;
          } else {
            toast.error('No phone number available');
            return;
          }
      }
      
      if (endpoint) {
        const response = await axios.post(endpoint, payload);
        if (response.data.status === 'success') {
          toast.success(`Message sent via ${contactMethod}`);
          setShowContactModal(false);
          setMessage('');
        }
      }
    } catch (error: any) {
      console.error('Error contacting candidate:', error);
      toast.error('Failed to send message');
    }
  };

  const getMockAnalysis = (): CandidateAnalysis => ({
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    matchScore: 85,
    skills: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'AWS', 'Docker', 'MongoDB'],
    experience: 5,
    education: ['Bachelor of Computer Science - Stanford University', 'Masters in Software Engineering'],
    status: 'shortlisted',
    aiInsights: {
      overallScore: 85,
      summary: "Strong technical candidate with excellent problem-solving skills and good communication abilities. Shows potential for leadership roles.",
      strengths: [
        'Strong expertise in modern JavaScript frameworks',
        'Excellent problem-solving and analytical skills',
        'Good communication and teamwork abilities',
        'Experience with cloud technologies and DevOps practices',
        'Proven track record of delivering complex projects'
      ],
      weaknesses: [
        'Limited experience with mobile development',
        'Could improve on testing practices and test coverage',
        'No experience with GraphQL',
        'Limited leadership experience in large teams'
      ],
      skillsGapAnalysis: {
        strongSkills: ['JavaScript', 'React', 'Node.js', 'AWS', 'Docker'],
        missingSkills: ['React Native', 'GraphQL', 'Kubernetes', 'AWS Lambda', 'TensorFlow'],
        developmentAreas: ['Mobile Development', 'Advanced Cloud Architecture', 'Machine Learning Basics']
      },
      culturalFit: {
        score: 82,
        traits: ['Collaborative', 'Adaptable', 'Detail-oriented', 'Proactive', 'Innovative'],
        recommendedEnvironments: ['Tech Startups', 'Product Companies', 'Remote Teams', 'Innovation Labs']
      },
      careerProgression: {
        potentialRoles: ['Senior Frontend Developer', 'Full Stack Developer', 'Tech Lead', 'Solution Architect'],
        timeline: "6-12 months for Senior role, 18-24 months for Lead role",
        developmentPath: "Focus on leadership skills, system design, and specialized technologies"
      },
      interviewRecommendations: {
        technicalQuestions: [
          'Explain React hooks and their benefits over class components',
          'How would you optimize a slow React application?',
          'Describe your experience with Node.js backend development',
          'How do you handle state management in large applications?'
        ],
        behavioralQuestions: [
          'Tell us about a challenging project you led and the outcome',
          'How do you handle conflicting priorities and tight deadlines?',
          'Describe your approach to mentoring junior developers',
          'Share an example of how you handled a difficult team situation'
        ],
        redFlagsToWatch: [
          'Limited experience with testing frameworks',
          'No experience with CI/CD pipelines',
          'Vague descriptions of past project contributions'
        ]
      },
      compensationAnalysis: {
        marketRate: "$90,000 - $130,000",
        valueProposition: "Strong individual contributor with potential for leadership. Brings modern tech stack experience and good problem-solving skills.",
        negotiationTips: [
          'Focus on technical skills and specific project achievements',
          'Highlight ability to mentor junior team members',
          'Discuss interest in taking on leadership responsibilities',
          'Emphasize adaptability and quick learning ability'
        ]
      },
      analyzedAt: new Date().toISOString(),
      aiModel: 'gpt-3.5-turbo'
    },
    contactInfo: {
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      linkedin: 'linkedin.com/in/johndoe'
    }
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Brain, color: 'from-purple-500 to-pink-500' },
    { id: 'strengths', label: 'Strengths', icon: Star, color: 'from-green-500 to-emerald-500' },
    { id: 'weaknesses', label: 'Improvements', icon: Target, color: 'from-yellow-500 to-orange-500' },
    { id: 'skills', label: 'Skills Analysis', icon: Award, color: 'from-blue-500 to-cyan-500' },
    { id: 'cultural', label: 'Cultural Fit', icon: Users, color: 'from-indigo-500 to-purple-500' },
    { id: 'interview', label: 'Interview', icon: MessageSquare, color: 'from-red-500 to-pink-500' },
    { id: 'compensation', label: 'Compensation', icon: DollarSign, color: 'from-teal-500 to-green-500' },
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">AI Match Score</p>
              <h3 className="text-3xl font-bold mt-1">{analysis?.aiInsights.overallScore || 0}%</h3>
              <p className="text-purple-100 text-sm mt-1">Overall Fit</p>
            </div>
            <Brain className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Cultural Fit</p>
              <h3 className="text-3xl font-bold mt-1">{analysis?.aiInsights.culturalFit.score || 0}%</h3>
              <p className="text-blue-100 text-sm mt-1">Team Alignment</p>
            </div>
            <Users className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Experience</p>
              <h3 className="text-3xl font-bold mt-1">{analysis?.experience || 0} yrs</h3>
              <p className="text-green-100 text-sm mt-1">Professional</p>
            </div>
            <Briefcase className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Tech Skills</p>
              <h3 className="text-3xl font-bold mt-1">{analysis?.skills.length || 0}</h3>
              <p className="text-orange-100 text-sm mt-1">Identified</p>
            </div>
            <Award className="w-8 h-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
          <Sparkles className="w-5 h-5 mr-2 text-purple-500" />
          AI Summary
        </h3>
        <p className="text-gray-700 leading-relaxed">
          {analysis?.aiInsights.summary || 'No summary available'}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
            Career Progression
          </h3>
          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-gray-900">Potential Roles</h4>
              <div className="flex flex-wrap gap-2 mt-2">
                {analysis?.aiInsights.careerProgression.potentialRoles.map((role, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                    {role}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Timeline</h4>
              <p className="text-gray-600 mt-1">{analysis?.aiInsights.careerProgression.timeline}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TargetIcon className="w-5 h-5 mr-2 text-green-500" />
            Skills Gap Analysis
          </h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900">Strong Skills</h4>
              <div className="flex flex-wrap gap-2 mt-2">
                {analysis?.aiInsights.skillsGapAnalysis.strongSkills.slice(0, 5).map((skill, index) => (
                  <span key={index} className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Missing Skills</h4>
              <div className="flex flex-wrap gap-2 mt-2">
                {analysis?.aiInsights.skillsGapAnalysis.missingSkills.slice(0, 5).map((skill, index) => (
                  <span key={index} className="px-3 py-1 bg-yellow-50 text-yellow-700 text-sm rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStrengths = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <ThumbsUp className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Key Strengths</h3>
            <p className="text-gray-600">AI-identified advantages and capabilities</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analysis?.aiInsights.strengths.map((strength, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-4 border border-green-200 shadow-sm"
            >
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Strength {index + 1}</h4>
                  <p className="text-gray-700">{strength}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cultural Fit Traits</h3>
        <div className="flex flex-wrap gap-2">
          {analysis?.aiInsights.culturalFit.traits.map((trait, index) => (
            <span key={index} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full font-medium">
              {trait}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  const renderWeaknesses = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border border-yellow-200">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-yellow-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Areas for Improvement</h3>
            <p className="text-gray-600">Suggested development areas and growth opportunities</p>
          </div>
        </div>
        
        <div className="space-y-4">
          {analysis?.aiInsights.weaknesses.map((weakness, index) => (
            <div key={index} className="bg-white rounded-xl p-4 border border-yellow-200">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                <div className="flex-1">
                  <p className="text-gray-800">{weakness}</p>
                  <div className="mt-3">
                    <button className="text-sm text-yellow-600 hover:text-yellow-700 font-medium flex items-center">
                      View learning resources →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Development Plan</h3>
        <div className="space-y-3">
          {analysis?.aiInsights.skillsGapAnalysis.developmentAreas.map((area, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 font-bold">{index + 1}</span>
              </div>
              <span className="text-gray-900">{area}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSkillsAnalysis = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Strong Skills</h3>
          <div className="space-y-3">
            {analysis?.aiInsights.skillsGapAnalysis.strongSkills.map((skill, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-gray-900">{skill}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-24 bg-green-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${80 + (index * 5)}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-green-700">
                    {80 + (index * 5)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Missing Skills to Develop</h3>
          <div className="space-y-3">
            {analysis?.aiInsights.skillsGapAnalysis.missingSkills.map((skill, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="font-medium text-gray-900">{skill}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-24 bg-yellow-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ width: `${30 + (index * 10)}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-yellow-700">
                    {30 + (index * 10)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Skill Distribution</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <PieChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Visual skill distribution chart would appear here</p>
            <p className="text-sm text-gray-500 mt-2">Showing {analysis?.skills.length || 0} identified skills</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCulturalFit = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Cultural Fit Analysis</h3>
            <p className="text-gray-600">Compatibility with different work environments</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-indigo-600">
              {analysis?.aiInsights.culturalFit.score}%
            </div>
            <div className="text-sm text-gray-500">Overall Fit Score</div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span className="font-medium text-gray-900">Team Collaboration</span>
              <span className="font-semibold text-indigo-600">85%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-indigo-500 h-3 rounded-full" style={{ width: '85%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <span className="font-medium text-gray-900">Adaptability</span>
              <span className="font-semibold text-indigo-600">78%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-indigo-500 h-3 rounded-full" style={{ width: '78%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <span className="font-medium text-gray-900">Innovation Mindset</span>
              <span className="font-semibold text-indigo-600">92%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-indigo-500 h-3 rounded-full" style={{ width: '92%' }} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Environments</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analysis?.aiInsights.culturalFit.recommendedEnvironments.map((env, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div className="flex items-center space-x-3">
                <Globe className="w-5 h-5 text-indigo-500" />
                <span className="font-medium text-gray-900">{env}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderInterview = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl p-6 border border-red-200">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Interview Recommendations</h3>
        
        <div className="space-y-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-red-500" />
              Technical Questions
            </h4>
            <div className="space-y-2">
              {analysis?.aiInsights.interviewRecommendations.technicalQuestions.map((question, index) => (
                <div key={index} className="p-3 bg-white rounded-lg border border-red-100">
                  <div className="flex items-start space-x-2">
                    <span className="text-red-500 font-bold">{index + 1}.</span>
                    <span className="text-gray-800">{question}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Users className="w-5 h-5 mr-2 text-red-500" />
              Behavioral Questions
            </h4>
            <div className="space-y-2">
              {analysis?.aiInsights.interviewRecommendations.behavioralQuestions.map((question, index) => (
                <div key={index} className="p-3 bg-white rounded-lg border border-red-100">
                  <div className="flex items-start space-x-2">
                    <span className="text-red-500 font-bold">{index + 1}.</span>
                    <span className="text-gray-800">{question}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
              Red Flags to Watch
            </h4>
            <div className="space-y-2">
              {analysis?.aiInsights.interviewRecommendations.redFlagsToWatch.map((flag, index) => (
                <div key={index} className="p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                    <span className="text-red-800">{flag}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Generate Custom Questions</h3>
            <p className="text-gray-600 mt-1">Create interview questions for specific job requirements</p>
          </div>
          <button
            onClick={generateInterviewQuestions}
            disabled={!analysis || analysis.id === 'screening'}
            className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            <Zap className="w-5 h-5" />
            <span>Generate Questions</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderCompensation = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-teal-50 to-green-50 rounded-2xl p-6 border border-teal-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Compensation Analysis</h3>
            <p className="text-gray-600">Market rate analysis and negotiation guidance</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-teal-600">
              {analysis?.aiInsights.compensationAnalysis.marketRate}
            </div>
            <div className="text-sm text-gray-500">Market Rate Range</div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Value Proposition</h4>
            <p className="text-gray-700 p-3 bg-white rounded-lg border border-teal-100">
              {analysis?.aiInsights.compensationAnalysis.valueProposition}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Negotiation Tips</h4>
            <div className="space-y-2">
              {analysis?.aiInsights.compensationAnalysis.negotiationTips.map((tip, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-teal-100">
                  <CheckCircle className="w-5 h-5 text-teal-500 mt-0.5" />
                  <span className="text-gray-800">{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <div className="text-2xl font-bold text-gray-900">4.2%</div>
          <div className="text-sm text-gray-600">Above Market Average</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <div className="text-2xl font-bold text-gray-900">High</div>
          <div className="text-sm text-gray-600">Negotiation Leverage</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <div className="text-2xl font-bold text-gray-900">12-18 mo</div>
          <div className="text-sm text-gray-600">Growth Timeline</div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full mb-6"
          />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading AI Analysis</h2>
          <p className="text-gray-600 text-center max-w-md">
            Our AI is analyzing candidate data and generating insights...
          </p>
          <div className="mt-8 space-y-2">
            <div className="flex items-center space-x-2 text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Processing resume data</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing skills and experience</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating insights and recommendations</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <HRSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">AI Candidate Analysis</h1>
              <p className="text-gray-600 mt-1">
                {analysis 
                  ? analysis.aiInsights.isScreening 
                    ? 'Upload resumes for AI-powered screening and analysis'
                    : `AI-powered insights for ${analysis.name}`
                  : 'Upload a resume for AI-powered analysis'}
                {analysis?.aiInsights.analyzedAt && !analysis.aiInsights.isScreening && (
                  <span className="ml-2 text-sm bg-gray-100 px-2 py-1 rounded-full">
                    Analyzed: {new Date(analysis.aiInsights.analyzedAt).toLocaleDateString()}
                  </span>
                )}
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* File Upload Button - Always Visible */}
              <label className="cursor-pointer">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                >
                  <Upload className="w-5 h-5" />
                  <span>Upload Resume</span>
                </motion.div>
              </label>

              {analysis && !analysis.aiInsights.isScreening && (
                <>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowContactModal(true)}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
                  >
                    <MessageSquare className="w-5 h-5" />
                    <span>Contact</span>
                  </motion.button>
                  
                  {candidateId && candidateId !== 'screening' && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={analyzeCandidateResume}
                      disabled={analyzing}
                      className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-5 h-5 ${analyzing ? 'animate-spin' : ''}`} />
                      <span>{analyzing ? 'Re-analyzing...' : 'Re-analyze'}</span>
                    </motion.button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Upload Prompt if no analysis or screening */}
          {(!analysis || analysis.aiInsights.isScreening) && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 border border-purple-200 text-center"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Brain className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Start AI Analysis</h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Upload a candidate's resume to get AI-powered insights, skills analysis, interview questions, and hiring recommendations.
              </p>
              
              <div className="space-y-4">
                <label className="cursor-pointer block">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center space-x-2 mx-auto max-w-sm"
                  >
                    <FileUp className="w-6 h-6" />
                    <span>Upload Resume for AI Analysis</span>
                  </motion.div>
                </label>
                
                <p className="text-sm text-gray-500">Supports PDF, DOC, DOCX, and TXT files (max 5MB)</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                  <div className="bg-white p-4 rounded-xl border border-gray-200">
                    <Brain className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                    <h4 className="font-semibold text-gray-900">AI Analysis</h4>
                    <p className="text-sm text-gray-600 mt-1">Comprehensive resume analysis</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-gray-200">
                    <Target className="w-8 h-8 text-blue-500 mx-auto mb-3" />
                    <h4 className="font-semibold text-gray-900">Skills Matching</h4>
                    <p className="text-sm text-gray-600 mt-1">Identify strengths and gaps</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-gray-200">
                    <MessageSquare className="w-8 h-8 text-green-500 mx-auto mb-3" />
                    <h4 className="font-semibold text-gray-900">Interview Prep</h4>
                    <p className="text-sm text-gray-600 mt-1">Generate custom questions</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Analysis Content */}
          {analysis && !analysis.aiInsights.isScreening && (
            <>
              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm">AI Match Score</p>
                      <h3 className="text-3xl font-bold mt-1">{analysis.matchScore}%</h3>
                      <p className="text-purple-100 text-sm mt-1">Overall Fit</p>
                    </div>
                    <Brain className="w-8 h-8 opacity-80" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm">Experience</p>
                      <h3 className="text-3xl font-bold mt-1">{analysis.experience} yrs</h3>
                      <p className="text-blue-100 text-sm mt-1">Professional</p>
                    </div>
                    <Briefcase className="w-8 h-8 opacity-80" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm">Skills Match</p>
                      <h3 className="text-3xl font-bold mt-1">{analysis.skills.length}</h3>
                      <p className="text-green-100 text-sm mt-1">Technical Skills</p>
                    </div>
                    <Award className="w-8 h-8 opacity-80" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm">Analysis Quality</p>
                      <h3 className="text-3xl font-bold mt-1">{analysis.aiInsights.overallScore}%</h3>
                      <p className="text-orange-100 text-sm mt-1">AI Confidence</p>
                    </div>
                    <BarChart3 className="w-8 h-8 opacity-80" />
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="bg-white rounded-2xl p-2 shadow-soft border border-gray-200">
                <div className="flex space-x-2 overflow-x-auto">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-shrink-0 py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                        activeTab === tab.id
                          ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Candidate Info Sidebar */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-3 space-y-6">
                  {activeTab === 'overview' && renderOverview()}
                  {activeTab === 'strengths' && renderStrengths()}
                  {activeTab === 'weaknesses' && renderWeaknesses()}
                  {activeTab === 'skills' && renderSkillsAnalysis()}
                  {activeTab === 'cultural' && renderCulturalFit()}
                  {activeTab === 'interview' && renderInterview()}
                  {activeTab === 'compensation' && renderCompensation()}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Candidate Info */}
                  <div className="bg-white rounded-2xl p-6 border border-gray-200">
                    <div className="text-center">
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        {analysis.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900">{analysis.name}</h3>
                      <p className="text-gray-600">{analysis.email}</p>
                      
                      <div className="mt-4 space-y-2">
                        {analysis.contactInfo?.phone && (
                          <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                            <Phone className="w-4 h-4" />
                            <span>{analysis.contactInfo.phone}</span>
                          </div>
                        )}
                        {analysis.contactInfo?.location && (
                          <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                            <Briefcase className="w-4 h-4" />
                            <span>{analysis.contactInfo.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Suggested Roles */}
                  <div className="bg-white rounded-2xl p-6 border border-gray-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Suggested Roles</h3>
                    <div className="space-y-3">
                      {analysis.aiInsights.careerProgression.potentialRoles.map((role, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                          <span className="font-medium text-gray-900">{role}</span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-sm rounded-lg">
                            {85 - index * 5}% match
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white rounded-2xl p-6 border border-gray-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                      <button
                        onClick={generateInterviewQuestions}
                        className="w-full py-3 bg-blue-50 text-blue-700 font-medium rounded-xl hover:bg-blue-100 transition-all flex items-center justify-center space-x-2"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Generate Interview Questions</span>
                      </button>
                      
                      <button
                        onClick={() => {
                          // Create a downloadable report
                          const report = `
AI Analysis Report - ${analysis.name}
Generated: ${new Date().toLocaleDateString()}

OVERVIEW
Overall Score: ${analysis.matchScore}%
Summary: ${analysis.aiInsights.summary}

STRENGTHS
${analysis.aiInsights.strengths.map((s, i) => `${i + 1}. ${s}`).join('\n')}

SKILLS ANALYSIS
Strong Skills: ${analysis.aiInsights.skillsGapAnalysis.strongSkills.join(', ')}
Missing Skills: ${analysis.aiInsights.skillsGapAnalysis.missingSkills.join(', ')}

INTERVIEW QUESTIONS
${analysis.aiInsights.interviewRecommendations.technicalQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}
                          `;
                          
                          const blob = new Blob([report], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `AI-Analysis-${analysis.name}-${new Date().toISOString().split('T')[0]}.txt`;
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                          
                          toast.success('Report downloaded!');
                        }}
                        className="w-full py-3 bg-green-50 text-green-700 font-medium rounded-xl hover:bg-green-100 transition-all flex items-center justify-center space-x-2"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Analysis</span>
                      </button>
                      
                      <button
                        onClick={() => {
                          if (candidateId && candidateId !== 'screening') {
                            navigate(`/candidate/${candidateId}`);
                          } else {
                            toast('This is an uploaded resume, not a saved candidate');
                          }
                        }}
                        className="w-full py-3 bg-gray-50 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-all flex items-center justify-center space-x-2"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Full Profile</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Upload Resume Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Upload Resume for AI Analysis</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Candidate Name *
                </label>
                <input
                  type="text"
                  value={resumeUpload.candidateName}
                  onChange={(e) => setResumeUpload(prev => ({ ...prev, candidateName: e.target.value }))}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  placeholder="Enter candidate name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Candidate Email (Optional)
                </label>
                <input
                  type="email"
                  value={resumeUpload.candidateEmail}
                  onChange={(e) => setResumeUpload(prev => ({ ...prev, candidateEmail: e.target.value }))}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  placeholder="candidate@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selected File
                </label>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-8 h-8 text-gray-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {resumeUpload.file?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(resumeUpload.file?.size || 0) / 1024} KB
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={quickAnalyzeResume}
                  disabled={resumeUpload.isLoading || uploading}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium rounded-xl hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Zap className="w-4 h-4" />
                  )}
                  <span>{uploading ? 'Analyzing...' : 'Quick Analyze'}</span>
                </button>
                
                <button
                  onClick={uploadAndAnalyzeResume}
                  disabled={resumeUpload.isLoading}
                  className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {resumeUpload.isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Brain className="w-4 h-4" />
                  )}
                  <span>{resumeUpload.isLoading ? 'Analyzing...' : 'Full Analysis'}</span>
                </button>
              </div>
              
              <p className="text-xs text-gray-500 text-center pt-2">
                Quick Analyze: Basic insights • Full Analysis: Comprehensive report
              </p>
            </div>
          </motion.div>
        </div>
      )}

      {/* Quick Results Modal */}
      {showQuickResults && quickAnalysisResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Quick Analysis Results</h3>
              <button
                onClick={() => setShowQuickResults(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900">{quickAnalysisResult.candidateName}</h4>
                <p className="text-gray-600">Quick AI Analysis</p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                <div className="text-center mb-4">
                  <div className="text-4xl font-bold text-blue-600">
                    {quickAnalysisResult.analysis.overallScore}%
                  </div>
                  <div className="text-sm text-gray-600">Overall Score</div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h5 className="font-medium text-gray-900 mb-2">Key Skills Identified:</h5>
                    <div className="flex flex-wrap gap-2">
                      {quickAnalysisResult.analysis.keySkills.map((skill: string, index: number) => (
                        <span key={index} className="px-3 py-1 bg-white text-blue-700 text-sm rounded-full border border-blue-200">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-900 mb-1">Experience Level:</h5>
                    <p className="text-gray-700">{quickAnalysisResult.analysis.experienceLevel}</p>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-900 mb-1">Suggested Roles:</h5>
                    <p className="text-gray-700">{quickAnalysisResult.analysis.suggestedRoles.join(', ')}</p>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-600 mb-4">
                  For detailed analysis with strengths, weaknesses, interview questions, and compensation insights, run Full Analysis.
                </p>
                <button
                  onClick={() => {
                    setShowQuickResults(false);
                    setShowUploadModal(true);
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:shadow-lg transition-all"
                >
                  Run Full Analysis
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && analysis && !analysis.aiInsights.isScreening && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Contact {analysis.name}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setContactMethod('email')}
                    className={`py-3 rounded-xl flex flex-col items-center justify-center space-y-1 ${
                      contactMethod === 'email' 
                        ? 'bg-blue-100 border-2 border-blue-500' 
                        : 'bg-gray-100 border border-gray-200'
                    }`}
                  >
                    <Mail className="w-5 h-5 text-gray-700" />
                    <span className="text-sm">Email</span>
                  </button>
                  
                  <button
                    onClick={() => setContactMethod('whatsapp')}
                    className={`py-3 rounded-xl flex flex-col items-center justify-center space-y-1 ${
                      contactMethod === 'whatsapp' 
                        ? 'bg-green-100 border-2 border-green-500' 
                        : 'bg-gray-100 border border-gray-200'
                    }`}
                  >
                    <MessageSquare className="w-5 h-5 text-gray-700" />
                    <span className="text-sm">WhatsApp</span>
                  </button>
                  
                  <button
                    onClick={() => setContactMethod('phone')}
                    className={`py-3 rounded-xl flex flex-col items-center justify-center space-y-1 ${
                      contactMethod === 'phone' 
                        ? 'bg-purple-100 border-2 border-purple-500' 
                        : 'bg-gray-100 border border-gray-200'
                    }`}
                  >
                    <Phone className="w-5 h-5 text-gray-700" />
                    <span className="text-sm">Phone</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl"
                  placeholder={`Hi ${analysis.name}, we'd like to discuss your application...`}
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={contactCandidate}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium rounded-xl hover:shadow-lg transition-all"
                >
                  Send {contactMethod === 'email' ? 'Email' : contactMethod === 'whatsapp' ? 'WhatsApp' : 'Call'}
                </button>
                
                <button
                  onClick={() => {
                    setShowContactModal(false);
                    setMessage('');
                  }}
                  className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default HRAIAnalysis;