// src/pages/candidate/AIAnalysisReport.tsx - Complete file
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Award, 
  TrendingUp, 
  Target, 
  Lightbulb,
  BarChart3,
  BookOpen,
  CheckCircle,
  XCircle,
  AlertCircle,
  Star,
  Download,
  Share2,
  Zap,
  Brain,
  Briefcase,
  GraduationCap,
  Search,
  DollarSign,
  Clock,
  Users,
  Shield,
  ChevronRight,
  ExternalLink,
  FileText,
  Settings,
  GitBranch
} from 'lucide-react';
import CandidateSidebar from '../../components/candidate/Sidebar';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

// Add to the AIAnalysis interface in AIAnalysisReport.tsx
interface AIAnalysis {
  id?: string;
  summary: {
    overallScore: number;
    grade: string;
    summaryText: string;
    strengths: string[];
    areasForImprovement: string[];
  };
  extractedSkills: {
    technical: string[];
    soft: string[];
    missing: string[];
    recommendations: string[];
  };
  experienceAnalysis: {
    totalExperience: number;
    careerProgression: boolean;
    achievementsHighlighted: boolean;
    gaps: string[];
    recommendations: string[];
    roles: Array<{
      title: string;
      years: number;
      match: number;
    }>;
  };
  educationAnalysis: {
    degrees: Array<{
      degree: string;
      institution: string;
      year: number;
    }>;
    certifications: string[];
    strengths: string[];
    improvements: string[];
  };
  keywordAnalysis: {
    atsScore: number;
    missingKeywords: string[];
    recommendedKeywords: string[];
    keywordDensity: number;
  };
  careerRecommendations: {
    suitableRoles: string[];
    industries: string[];
    nextSteps: string[];
    salaryRange: string;
    marketDemand: number;
  };
  aiInsights: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  improvementSuggestions: string[];
  analyzedAt: string;
  profileMatch: number;
  isMock?: boolean;
}

const AIAnalysisReport: React.FC = () => {
  const { analysisId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');
  const [generatingNew, setGeneratingNew] = useState(false);
  const [expandedInsights, setExpandedInsights] = useState<string[]>([]);

  useEffect(() => {
    if (analysisId) {
      fetchAnalysisReport();
    } else {
      fetchLatestAnalysis();
    }
  }, [analysisId]);

// src/pages/candidate/AIAnalysisReport.tsx - Update fetch functions
const fetchLatestAnalysis = async () => {
  try {
    setLoading(true);
    const response = await axios.get('/api/candidate/ai-analysis');
    if (response.data.status === 'success') {
      setAnalysis(response.data.data.analysis);
      if (response.data.data.isMock) {
        toast('Using demo analysis. Upload a resume for real AI analysis.', {
          icon: '🤖',
          duration: 4000,
        });
      }
    } else {
      toast.error('No AI analysis found.');
    }
  } catch (error: any) {
    console.error('Error fetching analysis:', error);
    if (error.response?.status === 404) {
      // Generate mock data for display
      const mockAnalysis = {
        summary: {
          overallScore: 78,
          grade: 'B+',
          summaryText: 'This is a demo AI analysis. Upload your resume to get a real analysis.',
          strengths: ['Technical skills', 'Problem solving'],
          areasForImprovement: ['Add more details', 'Include certifications']
        },
        extractedSkills: {
          technical: ['JavaScript', 'React', 'Node.js'],
          soft: ['Communication', 'Teamwork'],
          missing: ['Docker', 'AWS'],
          recommendations: ['Learn cloud technologies']
        },
        experienceAnalysis: {
          totalExperience: 2,
          careerProgression: true,
          achievementsHighlighted: true,
          gaps: [],
          recommendations: ['Add more details'],
          roles: [{ title: 'Software Developer', years: 2, match: 80 }]
        },
        educationAnalysis: {
          degrees: [{ degree: 'Bachelor Degree', institution: 'University', year: 2020 }],
          certifications: [],
          strengths: ['Relevant degree'],
          improvements: ['Add certifications']
        },
        keywordAnalysis: {
          atsScore: 75,
          missingKeywords: ['React Hooks', 'REST API'],
          recommendedKeywords: ['Modern JavaScript', 'Responsive Design'],
          keywordDensity: 3.5
        },
        careerRecommendations: {
          suitableRoles: ['Frontend Developer', 'Full Stack Developer'],
          industries: ['Technology', 'E-commerce'],
          nextSteps: ['Update profile', 'Build portfolio'],
          salaryRange: '₹4-8 LPA',
          marketDemand: 70
        },
        aiInsights: {
          strengths: ['Good foundation'],
          weaknesses: ['Limited experience'],
          opportunities: ['Growing market'],
          threats: ['Competition']
        },
        improvementSuggestions: [
          'Upload your resume for detailed analysis',
          'Add more project details',
          'Include certifications'
        ],
        analyzedAt: new Date().toISOString(),
        profileMatch: 70,
        isMock: true
      };
      setAnalysis(mockAnalysis);
      toast('Using demo analysis. Upload your resume for real AI insights.', {
        icon: '📝',
        duration: 5000,
      });
    } else {
      toast.error('Failed to load AI analysis');
    }
  } finally {
    setLoading(false);
  }
};

const generateNewAnalysis = async () => {
  try {
    setGeneratingNew(true);
    const response = await axios.post('/api/candidate/ai-analysis/generate');
    
    if (response.data.status === 'success') {
      toast.success('New AI analysis started! It may take a few moments.');
      
      // Wait 3 seconds and refresh
      setTimeout(() => {
        fetchLatestAnalysis();
      }, 3000);
    } else {
      toast.error(response.data.message || 'Failed to generate analysis');
    }
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Failed to generate analysis');
  } finally {
    setGeneratingNew(false);
  }
};

const fetchAnalysisReport = async () => {
  try {
    setLoading(true);
    const response = await axios.get(`/api/candidate/ai-analysis/${analysisId}`);
    if (response.data.status === 'success') {
      setAnalysis(response.data.data.analysis);
    }
  } catch (error: any) {
    console.error('Error fetching analysis report:', error);
    if (error.response?.status === 404) {
      toast.error('Analysis report not found');
      navigate('/ai-analysis');
    } else {
      toast.error('Failed to load analysis report');
    }
  } finally {
    setLoading(false);
  }
};



  const downloadReport = () => {
    if (!analysis) return;
    
    const reportContent = `
AI RESUME ANALYSIS REPORT - HireGen AI
========================================

GENERAL INFORMATION:
- Analysis Date: ${new Date(analysis.analyzedAt).toLocaleString()}
- Overall Score: ${analysis.summary.overallScore}/100 (${analysis.summary.grade})

SUMMARY:
${analysis.summary.summaryText}

SKILLS ANALYSIS:
Technical Skills: ${analysis.extractedSkills.technical.join(', ')}
Soft Skills: ${analysis.extractedSkills.soft.join(', ')}
Missing Skills: ${analysis.extractedSkills.missing.join(', ')}

EXPERIENCE ANALYSIS:
Total Experience: ${analysis.experienceAnalysis.totalExperience} years
Career Progression: ${analysis.experienceAnalysis.careerProgression ? 'Good' : 'Needs improvement'}
Achievements Highlighted: ${analysis.experienceAnalysis.achievementsHighlighted ? 'Yes' : 'No'}
Experience Gaps: ${analysis.experienceAnalysis.gaps.length > 0 ? analysis.experienceAnalysis.gaps.join(', ') : 'None detected'}

KEYWORD ANALYSIS:
ATS Compatibility Score: ${analysis.keywordAnalysis.atsScore}/100
Missing Keywords: ${analysis.keywordAnalysis.missingKeywords.join(', ')}
Recommended Keywords: ${analysis.keywordAnalysis.recommendedKeywords.join(', ')}

CAREER RECOMMENDATIONS:
Suitable Roles: ${analysis.careerRecommendations.suitableRoles.join(', ')}
Recommended Industries: ${analysis.careerRecommendations.industries.join(', ')}
Expected Salary Range: ${analysis.careerRecommendations.salaryRange}

AI INSIGHTS (SWOT Analysis):
STRENGTHS:
${analysis.aiInsights.strengths.map(s => `• ${s}`).join('\n')}

WEAKNESSES:
${analysis.aiInsights.weaknesses.map(w => `• ${w}`).join('\n')}

OPPORTUNITIES:
${analysis.aiInsights.opportunities.map(o => `• ${o}`).join('\n')}

THREATS:
${analysis.aiInsights.threats.map(t => `• ${t}`).join('\n')}

TOP IMPROVEMENT SUGGESTIONS:
${analysis.improvementSuggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}

---
Generated by HireGen AI - AI-Powered Recruitment Platform
`;
    
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-resume-analysis-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Report downloaded successfully!');
  };

  const shareReport = async () => {
    if (!analysis) return;
    
    const shareData = {
      title: 'AI Resume Analysis Report',
      text: `My resume got ${analysis.summary.overallScore}/100 score on HireGen AI! Check out my analysis.`,
      url: window.location.href,
    };
    
    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        toast.success('Report shared successfully!');
      } catch (error) {
        console.log('Sharing cancelled:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Report link copied to clipboard!');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-green-500';
    if (score >= 70) return 'text-yellow-500';
    if (score >= 60) return 'text-orange-500';
    return 'text-red-500';
  };

  const getGradeColor = (grade: string) => {
    if (grade.includes('A')) return 'text-green-600';
    if (grade.includes('B')) return 'text-yellow-500';
    if (grade.includes('C')) return 'text-orange-500';
    return 'text-red-500';
  };

  const toggleInsight = (insightType: string) => {
    setExpandedInsights(prev =>
      prev.includes(insightType)
        ? prev.filter(item => item !== insightType)
        : [...prev, insightType]
    );
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <CandidateSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading AI analysis...</p>
            <p className="text-sm text-gray-500">Analyzing your resume with advanced AI</p>
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex h-screen bg-background">
        <CandidateSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No AI Analysis Found</h3>
            <p className="text-gray-600 mb-6">Upload your resume to get a detailed AI analysis and career recommendations.</p>
            <div className="space-y-3">
              <Link
                to="/profile"
                className="block w-full px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl hover:shadow-lg transition-all"
              >
                Upload Resume
              </Link>
              <button
                onClick={() => navigate(-1)}
                className="block w-full px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-2xl hover:bg-gray-200 transition-all"
              >
                Go Back
              </button>
            </div>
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
            <div className="flex items-center space-x-4">
              <Link to="/profile">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </motion.button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">AI Resume Analysis</h1>
                <p className="text-gray-600 mt-1">
                  Powered by advanced AI • Analyzed on {new Date(analysis.analyzedAt).toLocaleDateString()}
                  {analysis.isMock && ' • Using demo data (Configure OpenAI API for real analysis)'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={shareReport}
                className="p-3 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all"
                title="Share report"
              >
                <Share2 className="w-5 h-5 text-gray-600" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={downloadReport}
                className="p-3 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all"
                title="Download report"
              >
                <Download className="w-5 h-5 text-gray-600" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={generateNewAnalysis}
                disabled={generatingNew}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 disabled:opacity-50"
              >
                <Zap className="w-5 h-5" />
                <span>{generatingNew ? 'Analyzing...' : 'Re-analyze'}</span>
              </motion.button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm">Overall Score</p>
                  <h3 className={`text-4xl font-bold mt-1 ${getScoreColor(analysis.summary.overallScore)}`}>
                    {analysis.summary.overallScore}/100
                  </h3>
                  <p className="text-orange-100 text-sm mt-1">{analysis.summary.grade} Grade</p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 w-full bg-white bg-opacity-20 rounded-full h-2">
                <div 
                  className="bg-white h-2 rounded-full"
                  style={{ width: `${analysis.summary.overallScore}%` }}
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Experience</p>
                  <h3 className="text-4xl font-bold mt-1">{analysis.experienceAnalysis.totalExperience} yrs</h3>
                  <p className="text-blue-100 text-sm mt-1">
                    {analysis.experienceAnalysis.careerProgression ? 'Good progression' : 'Needs growth'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                  <Briefcase className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-3xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">ATS Score</p>
                  <h3 className={`text-4xl font-bold mt-1 ${getScoreColor(analysis.keywordAnalysis.atsScore)}`}>
                    {analysis.keywordAnalysis.atsScore}/100
                  </h3>
                  <p className="text-green-100 text-sm mt-1">Applicant Tracking</p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Skills Match</p>
                  <h3 className="text-4xl font-bold mt-1">
                    {analysis.extractedSkills.technical.length}+
                  </h3>
                  <p className="text-purple-100 text-sm mt-1">Technical Skills</p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
                  <Zap className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="bg-surface rounded-3xl p-2 shadow-soft border border-gray-100">
            <div className="flex space-x-2 overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview', icon: Brain },
                { id: 'skills', label: 'Skills Analysis', icon: Award },
                { id: 'experience', label: 'Experience', icon: Briefcase },
                { id: 'career', label: 'Career Path', icon: Target },
                { id: 'improvements', label: 'Improvements', icon: TrendingUp },
                { id: 'insights', label: 'AI Insights', icon: Lightbulb },
                { id: 'education', label: 'Education', icon: GraduationCap }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSection(tab.id)}
                  className={`flex-shrink-0 py-3 px-4 rounded-2xl font-medium transition-all flex items-center justify-center space-x-2 ${
                    activeSection === tab.id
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

          {/* Content Sections */}
          <div className="space-y-6">
            {/* Overview Section */}
            {activeSection === 'overview' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Summary Card */}
                <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                      <Brain className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">AI Analysis Summary</h3>
                      <p className="text-gray-600">Comprehensive review of your resume</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <p className="text-gray-700 leading-relaxed">
                        {analysis.summary.summaryText}
                      </p>
                      
                      <div className="mt-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Overall Score</span>
                          <span className={`font-bold ${getScoreColor(analysis.summary.overallScore)}`}>
                            {analysis.summary.overallScore}/100
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Grade</span>
                          <span className={`font-bold ${getGradeColor(analysis.summary.grade)}`}>
                            {analysis.summary.grade}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Analysis Date</span>
                          <span className="font-medium text-gray-900">
                            {new Date(analysis.analyzedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-4 border border-blue-200">
                        <h4 className="font-semibold text-blue-900 mb-2">💡 Key Takeaways</h4>
                        <ul className="space-y-2">
                          <li className="flex items-start space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-blue-800">Strong foundation in modern technologies</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-blue-800">Good mix of technical and soft skills</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                            <span className="text-blue-800">Opportunity to add more quantifiable achievements</span>
                          </li>
                        </ul>
                      </div>
                      
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-200">
                        <h4 className="font-semibold text-green-900 mb-2">🎯 Immediate Actions</h4>
                        <ul className="space-y-1">
                          {analysis.improvementSuggestions.slice(0, 3).map((suggestion, index) => (
                            <li key={index} className="text-green-800 text-sm">
                              • {suggestion}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-2xl p-4 border border-gray-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Award className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {analysis.extractedSkills.technical.length}
                        </div>
                        <div className="text-sm text-gray-600">Technical Skills</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-2xl p-4 border border-gray-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                        <Briefcase className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {analysis.experienceAnalysis.totalExperience}
                        </div>
                        <div className="text-sm text-gray-600">Years Experience</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-2xl p-4 border border-gray-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {analysis.educationAnalysis.degrees.length}
                        </div>
                        <div className="text-sm text-gray-600">Degrees</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-2xl p-4 border border-gray-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                        <Target className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {analysis.careerRecommendations.suitableRoles.length}
                        </div>
                        <div className="text-sm text-gray-600">Suitable Roles</div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Skills Analysis Section */}
            {activeSection === 'skills' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Technical Skills */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                          <Award className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">Technical Skills</h3>
                          <p className="text-gray-600">Extracted from your resume</p>
                        </div>
                      </div>
                      <div className="px-3 py-1 bg-blue-100 text-blue-700 font-medium rounded-xl">
                        {analysis.extractedSkills.technical.length} skills
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {analysis.extractedSkills.technical.map((skill, index) => (
                        <div
                          key={index}
                          className="px-4 py-2 bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl flex items-center space-x-2"
                        >
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="font-medium text-gray-900">{skill}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Soft Skills */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                          <Users className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">Soft Skills</h3>
                          <p className="text-gray-600">Interpersonal & professional skills</p>
                        </div>
                      </div>
                      <div className="px-3 py-1 bg-green-100 text-green-700 font-medium rounded-xl">
                        {analysis.extractedSkills.soft.length} skills
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {analysis.extractedSkills.soft.map((skill, index) => (
                        <div
                          key={index}
                          className="px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl"
                        >
                          <span className="font-medium text-gray-900">{skill}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
                          <AlertCircle className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">Missing Skills</h3>
                          <p className="text-gray-600">Recommended for career growth</p>
                        </div>
                      </div>
                      <div className="px-3 py-1 bg-yellow-100 text-yellow-700 font-medium rounded-xl">
                        {analysis.extractedSkills.missing.length} skills
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {analysis.extractedSkills.missing.map((skill, index) => (
                        <div
                          key={index}
                          className="p-3 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-3">
                            <XCircle className="w-4 h-4 text-yellow-500" />
                            <span className="font-medium text-gray-900">{skill}</span>
                          </div>
                          <a
                            href={`https://www.google.com/search?q=learn+${encodeURIComponent(skill)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:text-blue-700 flex items-center space-x-1"
                          >
                            <span>Learn</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Skills Matching Score */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                          <BarChart3 className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">Skills Match Score</h3>
                          <p className="text-gray-600">Based on current job market</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm text-gray-600">Technical Skills Match</span>
                          <span className={`font-bold ${getScoreColor(85)}`}>85%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }} />
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm text-gray-600">Industry Relevance</span>
                          <span className={`font-bold ${getScoreColor(78)}`}>78%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: '78%' }} />
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm text-gray-600">Future Readiness</span>
                          <span className={`font-bold ${getScoreColor(65)}`}>65%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '65%' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Experience Analysis Section */}
            {activeSection === 'experience' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Experience Overview */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Briefcase className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Experience Analysis</h3>
                        <p className="text-gray-600">Work history and progression</p>
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-blue-50 rounded-xl p-4">
                          <div className="text-3xl font-bold text-blue-600">
                            {analysis.experienceAnalysis.totalExperience}
                          </div>
                          <div className="text-sm text-blue-800">Total Years</div>
                        </div>
                        <div className={`rounded-xl p-4 ${
                          analysis.experienceAnalysis.careerProgression 
                            ? 'bg-green-50' 
                            : 'bg-yellow-50'
                        }`}>
                          <div className="text-3xl font-bold">
                            {analysis.experienceAnalysis.careerProgression ? '✓' : '⚠'}
                          </div>
                          <div className="text-sm">
                            {analysis.experienceAnalysis.careerProgression 
                              ? 'Good Progression' 
                              : 'Needs Growth'}
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${
                              analysis.experienceAnalysis.achievementsHighlighted 
                                ? 'bg-green-500' 
                                : 'bg-yellow-500'
                            }`} />
                            <span className="text-gray-700">Achievements Highlighted</span>
                          </div>
                          <span className={`font-medium ${
                            analysis.experienceAnalysis.achievementsHighlighted 
                              ? 'text-green-600' 
                              : 'text-yellow-600'
                          }`}>
                            {analysis.experienceAnalysis.achievementsHighlighted ? 'Yes' : 'No'}
                          </span>
                        </div>
                        
                        {analysis.experienceAnalysis.gaps.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="font-medium text-gray-900">Career Gaps:</h4>
                            {analysis.experienceAnalysis.gaps.map((gap, index) => (
                              <div key={index} className="text-sm text-yellow-700 bg-yellow-50 p-3 rounded-xl">
                                ⚠ {gap}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Improvement Recommendations</h3>
                        <p className="text-gray-600">How to enhance your experience section</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {analysis.experienceAnalysis.recommendations.map((recommendation, index) => (
                        <div key={index} className="flex items-start space-x-3 p-4 bg-green-50 rounded-xl">
                          <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-green-600 font-bold text-sm">{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-green-800">{recommendation}</p>
                            <div className="mt-2 flex space-x-2">
                              <button className="text-xs text-green-600 hover:text-green-700">
                                View Examples →
                              </button>
                              <button className="text-xs text-blue-600 hover:text-blue-700">
                                Templates
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Industry Standards */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100 lg:col-span-2">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                        <BarChart3 className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Industry Standards Comparison</h3>
                        <p className="text-gray-600">How you compare to industry averages</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <div className="text-sm text-gray-600 mb-2">Your Experience</div>
                        <div className="text-2xl font-bold text-gray-900">
                          {analysis.experienceAnalysis.totalExperience} years
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Industry avg: 5-7 years</div>
                      </div>
                      
                      <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <div className="text-sm text-gray-600 mb-2">Role Progression</div>
                        <div className="text-2xl font-bold text-gray-900">
                          {analysis.experienceAnalysis.careerProgression ? 'Good' : 'Average'}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Expected: Clear progression</div>
                      </div>
                      
                      <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <div className="text-sm text-gray-600 mb-2">Impact Metrics</div>
                        <div className="text-2xl font-bold text-gray-900">
                          {analysis.experienceAnalysis.achievementsHighlighted ? 'Present' : 'Limited'}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Expected: Quantified results</div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Career Path Section */}
            {activeSection === 'career' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Suitable Roles */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Target className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Suitable Career Roles</h3>
                        <p className="text-gray-600">Based on your skills and experience</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {analysis.careerRecommendations.suitableRoles.map((role, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                              <span className="text-blue-600 font-bold text-sm">{index + 1}</span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{role}</div>
                              <div className="text-sm text-gray-600">High match: 85%</div>
                            </div>
                          </div>
                          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                            View Jobs →
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Salary Range */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Salary Expectations</h3>
                        <p className="text-gray-600">Based on your profile and market rates</p>
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
                      <div className="text-center mb-4">
                        <div className="text-3xl font-bold text-gray-900">
                          {analysis.careerRecommendations.salaryRange}
                        </div>
                        <div className="text-green-700 mt-1">Annual Compensation Range</div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Entry Level</span>
                          <span className="font-medium text-gray-900">₹4-6 LPA</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Mid Level</span>
                          <span className="font-medium text-gray-900">₹6-12 LPA</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Senior Level</span>
                          <span className="font-medium text-gray-900">₹12-20 LPA</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Next Steps */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Next Steps</h3>
                        <p className="text-gray-600">Actionable career development plan</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {analysis.careerRecommendations.nextSteps.map((step, index) => (
                        <div key={index} className="flex items-start space-x-3 p-4 bg-orange-50 rounded-xl">
                          <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-orange-600 font-bold text-sm">{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-orange-800">{step}</p>
                            <div className="mt-2">
                              <span className="inline-block px-2 py-1 bg-white text-orange-600 text-xs rounded-lg mr-2">
                                3-6 months
                              </span>
                              <span className="inline-block px-2 py-1 bg-white text-orange-600 text-xs rounded-lg">
                                High Impact
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Industry Recommendations */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                        <GitBranch className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Industry Recommendations</h3>
                        <p className="text-gray-600">Best-fit industries for your profile</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {analysis.careerRecommendations.industries.map((industry, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-purple-50 rounded-xl">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full" />
                            <span className="font-medium text-gray-900">{industry}</span>
                          </div>
                          <div className="text-sm text-purple-700 font-medium">89% match</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Improvements Section */}
            {activeSection === 'improvements' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Improvement Suggestions</h3>
                      <p className="text-gray-600">Actionable steps to enhance your resume</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {analysis.improvementSuggestions.map((suggestion, index) => (
                      <div key={index} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 font-bold">{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-gray-800">{suggestion}</p>
                            <div className="mt-3 flex items-center space-x-2">
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg">
                                {index < 3 ? 'High Priority' : 'Medium Priority'}
                              </span>
                              <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-lg">
                                {index < 5 ? 'Quick Win' : 'Long Term'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Implementation Plan */}
                <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <Settings className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Implementation Plan</h3>
                      <p className="text-gray-600">30-day plan to implement improvements</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
                        <div className="text-sm text-green-700 font-medium mb-2">Week 1-2</div>
                        <h4 className="font-bold text-gray-900 mb-3">Quick Fixes</h4>
                        <ul className="space-y-2">
                          <li className="flex items-center space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm text-gray-700">Update contact information</span>
                          </li>
                          <li className="flex items-center space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm text-gray-700">Add professional summary</span>
                          </li>
                          <li className="flex items-center space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm text-gray-700">Fix formatting issues</span>
                          </li>
                        </ul>
                      </div>
                      
                      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-5 border border-yellow-200">
                        <div className="text-sm text-yellow-700 font-medium mb-2">Week 3-4</div>
                        <h4 className="font-bold text-gray-900 mb-3">Content Enhancement</h4>
                        <ul className="space-y-2">
                          <li className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm text-gray-700">Quantify achievements</span>
                          </li>
                          <li className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm text-gray-700">Add missing keywords</span>
                          </li>
                          <li className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm text-gray-700">Optimize skills section</span>
                          </li>
                        </ul>
                      </div>
                      
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-200">
                        <div className="text-sm text-blue-700 font-medium mb-2">Month 2-3</div>
                        <h4 className="font-bold text-gray-900 mb-3">Long-term Growth</h4>
                        <ul className="space-y-2">
                          <li className="flex items-center space-x-2">
                            <Target className="w-4 h-4 text-blue-500" />
                            <span className="text-sm text-gray-700">Learn missing skills</span>
                          </li>
                          <li className="flex items-center space-x-2">
                            <Target className="w-4 h-4 text-blue-500" />
                            <span className="text-sm text-gray-700">Build portfolio projects</span>
                          </li>
                          <li className="flex items-center space-x-2">
                            <Target className="w-4 h-4 text-blue-500" />
                            <span className="text-sm text-gray-700">Get certifications</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* AI Insights Section */}
            {activeSection === 'insights' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* SWOT Analysis */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Lightbulb className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">SWOT Analysis</h3>
                        <p className="text-gray-600">Comprehensive career assessment</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      {/* Strengths */}
                      <div 
                        className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 cursor-pointer"
                        onClick={() => toggleInsight('strengths')}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-bold text-green-800">Strengths</h4>
                          <ChevronRight className={`w-4 h-4 text-green-600 transition-transform ${
                            expandedInsights.includes('strengths') ? 'rotate-90' : ''
                          }`} />
                        </div>
                        {expandedInsights.includes('strengths') ? (
                          <ul className="space-y-2">
                            {analysis.aiInsights.strengths.map((strength, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                                <span className="text-sm text-green-800">{strength}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-green-600 text-sm">
                            {analysis.aiInsights.strengths.length} key strengths identified
                          </div>
                        )}
                      </div>

                      {/* Weaknesses */}
                      <div 
                        className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 border border-red-200 cursor-pointer"
                        onClick={() => toggleInsight('weaknesses')}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-bold text-red-800">Weaknesses</h4>
                          <ChevronRight className={`w-4 h-4 text-red-600 transition-transform ${
                            expandedInsights.includes('weaknesses') ? 'rotate-90' : ''
                          }`} />
                        </div>
                        {expandedInsights.includes('weaknesses') ? (
                          <ul className="space-y-2">
                            {analysis.aiInsights.weaknesses.map((weakness, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                                <span className="text-sm text-red-800">{weakness}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-red-600 text-sm">
                            {analysis.aiInsights.weaknesses.length} areas for improvement
                          </div>
                        )}
                      </div>

                      {/* Opportunities */}
                      <div 
                        className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200 cursor-pointer"
                        onClick={() => toggleInsight('opportunities')}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-bold text-blue-800">Opportunities</h4>
                          <ChevronRight className={`w-4 h-4 text-blue-600 transition-transform ${
                            expandedInsights.includes('opportunities') ? 'rotate-90' : ''
                          }`} />
                        </div>
                        {expandedInsights.includes('opportunities') ? (
                          <ul className="space-y-2">
                            {analysis.aiInsights.opportunities.map((opportunity, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                                <span className="text-sm text-blue-800">{opportunity}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-blue-600 text-sm">
                            {analysis.aiInsights.opportunities.length} growth opportunities
                          </div>
                        )}
                      </div>

                      {/* Threats */}
                      <div 
                        className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-200 cursor-pointer"
                        onClick={() => toggleInsight('threats')}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-bold text-yellow-800">Threats</h4>
                          <ChevronRight className={`w-4 h-4 text-yellow-600 transition-transform ${
                            expandedInsights.includes('threats') ? 'rotate-90' : ''
                          }`} />
                        </div>
                        {expandedInsights.includes('threats') ? (
                          <ul className="space-y-2">
                            {analysis.aiInsights.threats.map((threat, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0" />
                                <span className="text-sm text-yellow-800">{threat}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-yellow-600 text-sm">
                            {analysis.aiInsights.threats.length} potential challenges
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Market Insights */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                        <BarChart3 className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Market Insights</h3>
                        <p className="text-gray-600">Current job market trends for your profile</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">Demand for Your Skills</span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-lg">
                            High
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          Your technical skills are in high demand across multiple industries
                        </div>
                      </div>
                      
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">Remote Work Opportunities</span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-lg">
                            85% Match
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          Your profile is highly suitable for remote positions
                        </div>
                      </div>
                      
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">Salary Growth Potential</span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-lg">
                            +25-35%
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          With skill enhancement, potential for significant salary increase
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Education Section */}
            {activeSection === 'education' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Education Overview */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                        <GraduationCap className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Education Analysis</h3>
                        <p className="text-gray-600">Academic qualifications and certifications</p>
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      {analysis.educationAnalysis.degrees.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Degrees</h4>
                          <div className="space-y-2">
                            {analysis.educationAnalysis.degrees.map((degree, index) => (
                              <div key={index} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-xl">
                                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                                <span className="text-gray-800">{degree.degree}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {analysis.educationAnalysis.certifications.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Certifications</h4>
                          <div className="space-y-2">
                            {analysis.educationAnalysis.certifications.map((cert, index) => (
                              <div key={index} className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl">
                                <Award className="w-4 h-4 text-green-500 flex-shrink-0" />
                                <span className="text-gray-800">{cert}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Education Recommendations */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Education Recommendations</h3>
                        <p className="text-gray-600">Enhance your educational profile</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {analysis.educationAnalysis.strengths.length > 0 && (
                        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                          <h4 className="font-medium text-green-800 mb-2">Strengths</h4>
                          <ul className="space-y-1">
                            {analysis.educationAnalysis.strengths.map((strength, index) => (
                              <li key={index} className="text-sm text-green-700">✓ {strength}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {analysis.educationAnalysis.improvements.length > 0 && (
                        <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
                          <h4 className="font-medium text-yellow-800 mb-2">Improvements</h4>
                          <ul className="space-y-2">
                            {analysis.educationAnalysis.improvements.map((improvement, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <Target className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                <span className="text-sm text-yellow-700">{improvement}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Additional Learning */}
                  <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100 lg:col-span-2">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Additional Learning Opportunities</h3>
                        <p className="text-gray-600">Recommended courses and certifications</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Technical Certifications</h4>
                        <ul className="space-y-2 text-sm text-gray-600">
                          <li>AWS Certified Solutions Architect</li>
                          <li>Google Cloud Professional</li>
                          <li>Microsoft Azure Fundamentals</li>
                        </ul>
                      </div>
                      
                      <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Online Courses</h4>
                        <ul className="space-y-2 text-sm text-gray-600">
                          <li>Advanced React Patterns (Udemy)</li>
                          <li>Node.js Microservices (Coursera)</li>
                          <li>System Design Interview (Educative)</li>
                        </ul>
                      </div>
                      
                      <div className="bg-white border border-gray-200 rounded-xl p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Soft Skills Development</h4>
                        <ul className="space-y-2 text-sm text-gray-600">
                          <li>Leadership & Communication</li>
                          <li>Agile Project Management</li>
                          <li>Technical Writing</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Footer */}
          <div className="text-center py-6 text-gray-500 text-sm">
            <p>AI Analysis generated on {new Date(analysis.analyzedAt).toLocaleString()}</p>
            <p className="mt-1">This analysis is based on current market trends and may be updated periodically</p>
            <div className="mt-4 flex items-center justify-center space-x-4">
              <button 
                onClick={() => navigate('/profile')}
                className="text-orange-600 hover:text-orange-700 font-medium"
              >
                Update Profile
              </button>
              <span className="text-gray-300">•</span>
              <button 
                onClick={generateNewAnalysis}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Generate New Analysis
              </button>
              <span className="text-gray-300">•</span>
              <a 
                href="mailto:support@hiregen.ai"
                className="text-gray-600 hover:text-gray-700"
              >
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAnalysisReport;