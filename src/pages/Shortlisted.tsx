// src/pages/Shortlisted.tsx - COMPLETE UPDATED VERSION
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  MoreVertical, 
  User, 
  Mail, 
  Phone, 
  MessageCircle, 
  Clock, 
  CheckCircle, 
  XCircle,
  Star,
  Filter,
  Search,
  Briefcase,
  Calendar,
  MapPin,
  Eye,
  Download,
  MessageSquare,
  MailCheck,
  PhoneCall,
  Award,
  Users,
  Building,
  CalendarDays,
  FileText,
  Upload,
  Send,
  AlertCircle,
  Check,
  X,
  ExternalLink,
  Video,
  FileCheck,
  ClipboardList,
  ThumbsUp,
  ThumbsDown,
  FileUp
} from 'lucide-react';

import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import HRSidebar from '../components/layout/HRSidebar';

interface Candidate {
  _id: string;
  userId?: {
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
    };
  };
  skills?: Array<{
    name: string;
    proficiency: number;
  }>;
  status: 'new' | 'shortlisted' | 'interview' | 'selected' | 'rejected' | 'offer_pending' | 'hired';
  matchScores?: Array<{
    jobId: string;
    score: number;
    calculatedAt: string;
    breakdown?: any;
  }>;
  createdAt: string;
  experience?: Array<any>;
  interviewSchedule?: Array<any>;
  offerDetails?: any;
  tasks?: Array<any>;
}

interface Job {
  _id: string;
  title: string;
  company: {
    name: string;
  };
  location: string;
  type: string;
  applications: number;
}

interface Applicant {
  _id: string;
  userId?: {
    fullName: string;
    email: string;
    avatar?: string;
  };
  appliedAt: string;
  status: string;
  matchScore?: number;
}

// Communication Modal Types
interface InterviewData {
  date: string;
  time: string;
  interviewType: 'online' | 'offline';
  location: string;
  requirements: string[];
  documents: string[];
  duration: number;
  interviewer: string;
  notes: string;
}

interface OfferData {
  salary: string;
  joiningDate: string;
  benefits: string[];
  noticePeriod: string;
  offerLetterUrl: string;
  offerLetterFile?: File;
}

interface TaskData {
  title: string;
  description: string;
  deadline: string;
  requirements: string[];
  submissionType: 'document' | 'link' | 'email';
  instructions: string;
}

interface RejectionData {
  reason: string;
  feedback: string;
}

const Shortlisted: React.FC = () => {
  const { user: hrUser } = useAuth();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applicants, setApplicants] = useState<Record<string, Applicant[]>>({});
  const [loading, setLoading] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [selectedJob, setSelectedJob] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  
  // Communication Modal States
  const [showCommunicationModal, setShowCommunicationModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [communicationType, setCommunicationType] = useState<
    'interview' | 'offer' | 'task' | 'reject' | 'selected' | 'general'
  >('interview');
  
  // Form Data States
  const [interviewData, setInterviewData] = useState<InterviewData>({
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: '10:00',
    interviewType: 'online',
    location: '',
    requirements: ['Laptop with webcam', 'Stable internet connection', 'Quiet environment'],
    documents: ['Updated Resume', 'ID Proof', 'Academic Certificates'],
    duration: 60,
    interviewer: '',
    notes: ''
  });
  
  const [offerData, setOfferData] = useState<OfferData>({
    salary: '',
    joiningDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    benefits: ['Health Insurance', 'Flexible Hours', 'Remote Work Option'],
    noticePeriod: '30 days',
    offerLetterUrl: ''
  });
  
  const [taskData, setTaskData] = useState<TaskData>({
    title: '',
    description: '',
    deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    requirements: [],
    submissionType: 'document',
    instructions: ''
  });
  
  const [rejectionData, setRejectionData] = useState<RejectionData>({
    reason: 'Not the right fit at this time',
    feedback: 'We encourage you to apply for future positions.'
  });
  
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedNotificationMethod, setSelectedNotificationMethod] = useState<'whatsapp' | 'email' | 'both'>('both');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchCandidates();
    fetchJobs();
  }, []);

  useEffect(() => {
    if (selectedJob) {
      fetchApplicants(selectedJob);
    }
  }, [selectedJob]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/hr/candidates');
      
      if (response.data.status === 'success') {
        const candidatesData = response.data.data.candidates || [];
        const validCandidates = candidatesData
          .filter((c: any) => c && c._id)
          .map((c: any) => ({
            ...c,
            userId: c.userId || { 
              fullName: 'Unknown Candidate', 
              email: 'No email available',
              profile: {}
            },
            status: c.status || 'new',
            matchScores: c.matchScores || [],
            skills: c.skills || [],
            experience: c.experience || [],
            interviewSchedule: c.interviewSchedule || [],
            offerDetails: c.offerDetails || null,
            tasks: c.tasks || []
          }));
        
        if (selectedStage !== 'all') {
          setCandidates(validCandidates.filter((c: Candidate) => c.status === selectedStage));
        } else {
          setCandidates(validCandidates);
        }
      } else {
        toast.error(response.data.message || 'Failed to fetch candidates');
        setCandidates([]);
      }
    } catch (error: any) {
      console.error('Error fetching candidates:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch candidates');
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      setLoadingJobs(true);
      const response = await axios.get('/api/jobs');
      if (response.data.status === 'success') {
        setJobs(response.data.data.jobs || []);
        if (response.data.data.jobs?.length > 0) {
          setSelectedJob(response.data.data.jobs[0]._id);
        }
      }
    } catch (error) {
      console.error('Fetch jobs error:', error);
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchApplicants = async (jobId: string) => {
    try {
      const response = await axios.get(`/api/hr/jobs/${jobId}/applications`);
      
      if (response.data.status === 'success') {
        const applicantsData = response.data.data.applications || [];
        const validApplicants = applicantsData.map((app: any) => ({
          ...app,
          userId: app.candidateId || {
            fullName: 'Unknown Applicant',
            email: 'No email available'
          },
          matchScore: app.matchScore || 0
        }));
        setApplicants(prev => ({
          ...prev,
          [jobId]: validApplicants
        }));
      }
    } catch (error) {
      console.error('Fetch applicants error:', error);
      setApplicants(prev => ({
        ...prev,
        [jobId]: []
      }));
    }
  };

  // Calculate stage counts
  const stageCounts = {
    new: candidates.filter(c => (c.status || 'new') === 'new').length,
    shortlisted: candidates.filter(c => (c.status || 'new') === 'shortlisted').length,
    interview: candidates.filter(c => (c.status || 'new') === 'interview').length,
    selected: candidates.filter(c => (c.status || 'new') === 'selected').length,
    rejected: candidates.filter(c => (c.status || 'new') === 'rejected').length,
    offer_pending: candidates.filter(c => (c.status || 'new') === 'offer_pending').length,
    hired: candidates.filter(c => (c.status || 'new') === 'hired').length
  };

  const stages = [
    { 
      id: 'new', 
      title: 'New', 
      color: 'bg-blue-500', 
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      count: stageCounts.new,
      description: 'New candidates to review',
      icon: User
    },
    { 
      id: 'shortlisted', 
      title: 'Shortlisted', 
      color: 'bg-yellow-500', 
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      borderColor: 'border-yellow-200',
      count: stageCounts.shortlisted,
      description: 'Ready for interview',
      icon: Star
    },
    { 
      id: 'interview', 
      title: 'Interview', 
      color: 'bg-purple-500', 
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200',
      count: stageCounts.interview,
      description: 'Interviews scheduled',
      icon: Calendar
    },
    { 
      id: 'offer_pending', 
      title: 'Offer Pending', 
      color: 'bg-orange-500', 
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      borderColor: 'border-orange-200',
      count: stageCounts.offer_pending,
      description: 'Offers sent',
      icon: Send
    },
    { 
      id: 'selected', 
      title: 'Selected', 
      color: 'bg-green-500', 
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200',
      count: stageCounts.selected,
      description: 'Offers accepted',
      icon: CheckCircle
    },
    { 
      id: 'rejected', 
      title: 'Rejected', 
      color: 'bg-red-500', 
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200',
      count: stageCounts.rejected,
      description: 'Not selected',
      icon: XCircle
    }
  ];

  const getCandidatesByStage = (stage: string) => {
    let filtered = candidates.filter(c => c && c.userId);
    
    if (stage !== 'all') {
      filtered = filtered.filter(candidate => (candidate.status || 'new') === stage);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(candidate => {
        const fullName = candidate.userId?.fullName || '';
        const email = candidate.userId?.email || '';
        return (
          fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          email.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }
    
    return filtered;
  };

  const getCandidateSkills = (candidate: Candidate): string[] => {
    const profileSkills = candidate.userId?.profile?.skills?.map(s => 
      typeof s === 'object' ? s.name : s
    ) || [];
    
    const candidateSkills = candidate.skills?.map(s => 
      typeof s === 'object' ? s.name : s
    ) || [];
    
    return [...new Set([...candidateSkills, ...profileSkills])];
  };

  const openCommunicationModal = (
    candidate: Candidate, 
    type: 'interview' | 'offer' | 'task' | 'reject' | 'selected' | 'general'
  ) => {
    setSelectedCandidate(candidate);
    setCommunicationType(type);
    setShowCommunicationModal(true);
    
    // Generate default message based on type
    const defaultMessage = generateDefaultMessage(candidate, type);
    setMessage(defaultMessage);
    
    // Set interviewer name if not set
    if (type === 'interview' && !interviewData.interviewer && hrUser) {
      setInterviewData(prev => ({
        ...prev,
        interviewer: hrUser.fullName || 'HR Manager'
      }));
    }
  };

  const generateDefaultMessage = (candidate: Candidate, type: string): string => {
    const candidateName = candidate.userId?.fullName || 'Candidate';
    const jobTitle = jobs.find(j => j._id === selectedJob)?.title || 'the position';
    const companyName = hrUser?.companyName || 'Your Company';
    const hrName = hrUser?.fullName || 'HR Manager';

    switch (type) {
      case 'interview':
        return `Dear ${candidateName},

Congratulations! You have been shortlisted for the position of ${jobTitle} at ${companyName}.

📅 Interview Details:
Date: ${interviewData.date}
Time: ${interviewData.time}
Type: ${interviewData.interviewType}
${interviewData.interviewType === 'offline' ? `Location: ${interviewData.location}` : 'Platform: Zoom/Google Meet'}

📋 Requirements:
${interviewData.requirements.map(req => `• ${req}`).join('\n')}

📄 Documents to bring:
${interviewData.documents.map(doc => `• ${doc}`).join('\n')}

Best regards,
${hrName}
${companyName}`;

      case 'offer':
        return `Dear ${candidateName},

Congratulations! We are pleased to offer you the position of ${jobTitle} at ${companyName}.

💰 Offer Details:
Salary: ₹${offerData.salary ? Number(offerData.salary).toLocaleString() : 'To be discussed'}
Joining Date: ${new Date(offerData.joiningDate).toLocaleDateString()}
Benefits: ${offerData.benefits.join(', ')}

Please confirm your acceptance within 7 days.

Best regards,
${hrName}
${companyName}`;

      case 'selected':
        return `Dear ${candidateName},

Congratulations! You have been selected for the position of ${jobTitle} at ${companyName}.

We will contact you shortly with the next steps and offer details.

Welcome to the team!

Best regards,
${hrName}
${companyName}`;

      case 'reject':
        return `Dear ${candidateName},

Thank you for applying for the position of ${jobTitle} at ${companyName}.

After careful consideration, we have decided to move forward with other candidates at this time.

${rejectionData.feedback ? `Feedback: ${rejectionData.feedback}` : 'We encourage you to apply for future opportunities.'}

Best regards,
${hrName}
${companyName}`;

      case 'task':
        return `Dear ${candidateName},

You have been assigned a task as part of the recruitment process for ${jobTitle}.

📝 Task: ${taskData.title}
📅 Deadline: ${new Date(taskData.deadline).toLocaleDateString()}
📋 Requirements: ${taskData.requirements.join(', ') || 'None specified'}
📄 Instructions: ${taskData.instructions}

Please submit your work by the deadline.

Best regards,
${hrName}
${companyName}`;

      default:
        return `Dear ${candidateName},

This is a communication regarding your application for ${jobTitle}.

${message}

Best regards,
${hrName}
${companyName}`;
    }
  };

  const handleSendCommunication = async () => {
    if (!selectedCandidate) return;
  // CRITICAL FIX: Validate jobId
  if (!selectedJob || selectedJob.trim() === '') {
    toast.error('Please select a job first');
    return;
  }
    setSending(true);
    try {
      let endpoint = '';
      let data = {};
      let responseData: any = {};

      // Get job details
      const job = jobs.find(j => j._id === selectedJob);
       if (!job) {
      toast.error('Selected job not found');
      setSending(false);
      return;
    }
      switch (communicationType) {
        case 'interview':
          endpoint = `/api/communication/candidate/${selectedCandidate._id}/schedule-interview`;
          data = {
            jobId: selectedJob,
            interviewDate: interviewData.date,
            interviewTime: interviewData.time,
            interviewType: interviewData.interviewType,
            location: interviewData.location || 'Virtual Meeting',
            requirements: interviewData.requirements,
            documents: interviewData.documents,
            duration: interviewData.duration,
            interviewer: interviewData.interviewer || hrUser?.fullName || 'HR Manager',
            notes: interviewData.notes,
            sendWhatsApp: selectedNotificationMethod !== 'email',
            sendEmail: selectedNotificationMethod !== 'whatsapp'
          };
          break;

        case 'offer':
          endpoint = `/api/communication/candidate/${selectedCandidate._id}/send-offer`;
          data = {
            jobId: selectedJob,
            salary: offerData.salary,
            joiningDate: offerData.joiningDate,
            benefits: offerData.benefits,
            noticePeriod: offerData.noticePeriod,
            offerLetterUrl: offerData.offerLetterUrl,
            sendWhatsApp: selectedNotificationMethod !== 'email',
            sendEmail: selectedNotificationMethod !== 'whatsapp'
          };
          break;

        case 'selected':
          endpoint = `/api/communication/candidate/${selectedCandidate._id}/select`;
          data = {
            jobId: selectedJob,
            sendWhatsApp: selectedNotificationMethod !== 'email',
            sendEmail: selectedNotificationMethod !== 'whatsapp',
            feedback: 'Congratulations on your selection!'
          };
          break;

        case 'reject':
          endpoint = `/api/communication/candidate/${selectedCandidate._id}/reject`;
          data = {
            jobId: selectedJob,
            reason: rejectionData.reason,
            feedback: rejectionData.feedback,
            sendWhatsApp: selectedNotificationMethod !== 'email',
            sendEmail: selectedNotificationMethod !== 'whatsapp'
          };
          break;

        default:
          // For general messages, use WhatsApp or Email based on selection
          if (selectedNotificationMethod === 'whatsapp' || selectedNotificationMethod === 'both') {
            endpoint = `/api/communication/candidate/${selectedCandidate._id}/whatsapp`;
            data = {
              jobId: selectedJob,
              message: message,
              messageType: 'general'
            };
          } else {
            endpoint = `/api/communication/candidate/${selectedCandidate._id}/email`;
            data = {
              jobId: selectedJob,
              subject: `Communication from Recruitment Team - ${job?.title || 'Application'}`,
              message: message,
              messageType: 'general'
            };
          }
      }

      console.log('Sending request to:', endpoint, 'with data:', data);
      
      const response = await axios.post(endpoint, data);
      responseData = response.data;
      
      if (responseData.status === 'success') {
        toast.success('Communication sent successfully!');
        
        // Handle WhatsApp URL if present
        if (responseData.data?.communications?.whatsapp?.url) {
          const shouldOpen = window.confirm('WhatsApp message ready! Do you want to open WhatsApp to send the message?');
          if (shouldOpen) {
            window.open(responseData.data.communications.whatsapp.url, '_blank', 'noopener,noreferrer');
          } else {
            // Copy URL to clipboard
            navigator.clipboard.writeText(responseData.data.communications.whatsapp.url)
              .then(() => toast.success('WhatsApp URL copied to clipboard!'));
          }
        } else if (responseData.data?.whatsappUrl) {
          // Direct WhatsApp endpoint response
          const shouldOpen = window.confirm('Do you want to open WhatsApp to send the message?');
          if (shouldOpen) {
            window.open(responseData.data.whatsappUrl, '_blank', 'noopener,noreferrer');
          } else {
            navigator.clipboard.writeText(responseData.data.whatsappUrl)
              .then(() => toast.success('WhatsApp URL copied to clipboard!'));
          }
        }
        
        // Check if email was sent
        if (responseData.data?.communications?.email?.sent) {
          toast.success('✓ Email sent successfully!');
        } else if (responseData.data?.communications?.email?.error) {
          toast.error(`Email failed: ${responseData.data.communications.email.error}`);
        }
        
        // Refresh candidates
        fetchCandidates();
        setShowCommunicationModal(false);
      } else {
        toast.error(responseData.message || 'Failed to send communication');
      }
    } catch (error: any) {
      console.error('Send communication error:', error);
      toast.error(error.response?.data?.message || 'Failed to send communication');
      
      // Try fallback method
      if (selectedCandidate.userId?.mobile && selectedNotificationMethod !== 'email') {
        const shouldTryFallback = window.confirm('Failed to send via API. Do you want to try direct WhatsApp?');
        if (shouldTryFallback) {
          tryDirectWhatsApp();
        }
      }
    } finally {
      setSending(false);
    }
  };

  const tryDirectWhatsApp = () => {
    if (!selectedCandidate) return;

    try {
      // Generate WhatsApp message manually
      const candidateName = selectedCandidate.userId?.fullName || 'Candidate';
      const jobTitle = jobs.find(j => j._id === selectedJob)?.title || 'the position';
      const companyName = hrUser?.companyName || 'Our Company';
      
      let whatsappMessage = '';
      
      switch (communicationType) {
        case 'interview':
          whatsappMessage = `Hi ${candidateName},

Congratulations! You've been shortlisted for ${jobTitle} at ${companyName}.

Interview Details:
Date: ${interviewData.date}
Time: ${interviewData.time}
Type: ${interviewData.interviewType}
${interviewData.interviewType === 'offline' ? `Location: ${interviewData.location}` : 'Platform: Virtual Meeting'}

Requirements:
${interviewData.requirements.map(req => `• ${req}`).join('\n')}

See you then!`;
          break;
          
        case 'offer':
          whatsappMessage = `Hi ${candidateName},

Congratulations! You've been selected for ${jobTitle} at ${companyName}!

Salary: ₹${offerData.salary ? Number(offerData.salary).toLocaleString() : 'To be discussed'}
Joining Date: ${new Date(offerData.joiningDate).toLocaleDateString()}
Benefits: ${offerData.benefits.join(', ')}

Please confirm your acceptance within 7 days.`;
          break;
          
        case 'selected':
          whatsappMessage = `Hi ${candidateName},

Congratulations! You have been SELECTED for ${jobTitle} at ${companyName}!

We will contact you shortly with the next steps.`;
          break;
          
        case 'reject':
          whatsappMessage = `Hi ${candidateName},

Thank you for applying for ${jobTitle} at ${companyName}.

After careful consideration, we've decided to move forward with other candidates.

${rejectionData.feedback ? `Feedback: ${rejectionData.feedback}` : 'We encourage you to apply for future opportunities.'}`;
          break;
          
        default:
          whatsappMessage = message;
      }

      // Format phone number
      const phoneNumber = selectedCandidate.userId?.mobile?.replace(/\D/g, '');
      if (phoneNumber && phoneNumber.length >= 10) {
        const formattedPhone = phoneNumber.length === 10 ? `91${phoneNumber}` : phoneNumber;
        const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(whatsappMessage)}`;
        
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        toast.success('WhatsApp opened in new tab');
      } else {
        toast.error('No valid phone number available for WhatsApp');
      }
      
    } catch (error) {
      console.error('Direct WhatsApp error:', error);
      toast.error('Failed to open WhatsApp');
    }
  };

  const handleWhatsAppDirect = (candidate: Candidate) => {
    const phoneNumber = candidate.userId?.mobile;
    if (!phoneNumber) {
      toast.error('No phone number available for this candidate');
      return;
    }

    const defaultMessage = `Hi ${candidate.userId?.fullName}, I'm reaching out from the recruitment team regarding your application.`;
    const encodedMessage = encodeURIComponent(defaultMessage);
    const cleanedPhone = phoneNumber.replace(/\D/g, '');
    const formattedPhone = cleanedPhone.length === 10 ? `91${cleanedPhone}` : cleanedPhone;
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleEmailDirect = (candidate: Candidate) => {
    const email = candidate.userId?.email;
    if (!email) {
      toast.error('No email available for this candidate');
      return;
    }

    window.location.href = `mailto:${email}?subject=Regarding Your Application`;
  };

  const getStatusBadge = (status: string) => {
    const stage = stages.find(s => s.id === status);
    if (!stage) return null;

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${stage.bgColor} ${stage.textColor}`}>
        <span>{stage.title}</span>
      </span>
    );
  };

  // Quick action functions
  const handleQuickScheduleInterview = async (candidateId: string) => {
    try {
      const response = await axios.post(`/api/communication/candidate/${candidateId}/schedule-interview`, {
        jobId: selectedJob,
        interviewDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        interviewTime: '10:00',
        interviewType: 'online',
        duration: 60,
        requirements: ['Laptop with webcam', 'Stable internet connection'],
        documents: ['Updated Resume'],
        sendNotification: true,
        sendEmail: true
      });
      
      if (response.data.status === 'success') {
        toast.success('Interview scheduled!');
        fetchCandidates();
      } else {
        toast.error(response.data.message || 'Failed to schedule interview');
      }
    } catch (error: any) {
      console.error('Quick schedule error:', error);
      toast.error(error.response?.data?.message || 'Failed to schedule interview');
    }
  };

  const handleQuickSendOffer = async (candidateId: string) => {
    try {
      const response = await axios.post(`/api/communication/candidate/${candidateId}/send-offer`, {
        jobId: selectedJob,
        salary: 80000,
        joiningDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        benefits: ['Health Insurance', 'Flexible Hours'],
        noticePeriod: '30 days',
        sendNotification: true,
        sendEmail: true
      });
      
      if (response.data.status === 'success') {
        toast.success('Offer sent!');
        fetchCandidates();
      } else {
        toast.error(response.data.message || 'Failed to send offer');
      }
    } catch (error: any) {
      console.error('Quick offer error:', error);
      toast.error(error.response?.data?.message || 'Failed to send offer');
    }
  };

  const handleQuickReject = async (candidateId: string) => {
    try {
      const response = await axios.post(`/api/communication/candidate/${candidateId}/reject`, {
        jobId: selectedJob,
        reason: 'Not the right fit at this time',
        feedback: 'We encourage you to apply for future positions.',
        sendNotification: true,
        sendEmail: true
      });
      
      if (response.data.status === 'success') {
        toast.success('Candidate rejected');
        fetchCandidates();
      } else {
        toast.error(response.data.message || 'Failed to reject candidate');
      }
    } catch (error: any) {
      console.error('Quick reject error:', error);
      toast.error(error.response?.data?.message || 'Failed to reject candidate');
    }
  };

  const handleQuickSelect = async (candidateId: string) => {
    try {
      const response = await axios.post(`/api/communication/candidate/${candidateId}/select`, {
        jobId: selectedJob,
        sendNotification: true,
        sendEmail: true,
        feedback: 'Congratulations on your selection!'
      });
      
      if (response.data.status === 'success') {
        toast.success('Candidate selected!');
        fetchCandidates();
      } else {
        toast.error(response.data.message || 'Failed to select candidate');
      }
    } catch (error: any) {
      console.error('Quick select error:', error);
      toast.error(error.response?.data?.message || 'Failed to select candidate');
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <HRSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading pipeline...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Candidate Pipeline</h1>
              <p className="text-gray-600 mt-1">Manage candidates across different hiring stages</p>
            </div>
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/candidates')}
                className="px-6 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all flex items-center space-x-2"
              >
                <Users className="w-5 h-5" />
                <span>View All Candidates</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/post-job')}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
              >
                <Briefcase className="w-5 h-5" />
                <span>Post New Job</span>
              </motion.button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {stages.map((stage) => (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`${stage.bgColor} rounded-2xl p-4 shadow-soft border ${stage.borderColor}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 ${stage.color} rounded-xl flex items-center justify-center`}>
                    <stage.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className={`text-2xl font-bold ${stage.textColor}`}>{stage.count}</div>
                    <div className="text-sm text-gray-600">{stage.title}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Job Selection & Search */}
          <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Job Selection */}
              <div className="w-full lg:w-64">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Building className="w-4 h-4 inline mr-2" />
                  Select Job
                </label>
                <select
                  value={selectedJob}
                  onChange={(e) => setSelectedJob(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                >
                  {loadingJobs ? (
                    <option>Loading jobs...</option>
                  ) : jobs.length > 0 ? (
                    jobs.map(job => (
                      <option key={job._id} value={job._id}>
                        {job.title} ({job.applications || 0} applicants)
                      </option>
                    ))
                  ) : (
                    <option>No jobs posted</option>
                  )}
                </select>
              </div>

              {/* Stage Filter */}
              <div className="w-full lg:w-48">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Filter className="w-4 h-4 inline mr-2" />
                  Filter by Stage
                </label>
                <select
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                >
                  <option value="all">All Stages</option>
                  {stages.map(stage => (
                    <option key={stage.id} value={stage.id}>
                      {stage.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search candidates by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Candidate Pipeline */}
            <div className="lg:col-span-2">
              <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Candidate Pipeline</h2>
                  <span className="text-sm text-gray-500">
                    {getCandidatesByStage(selectedStage).length} candidates
                  </span>
                </div>

                <div className="space-y-4">
                  {getCandidatesByStage(selectedStage).length > 0 ? (
                    getCandidatesByStage(selectedStage).map((candidate) => {
                      const candidateName = candidate.userId?.fullName || 'Unknown Candidate';
                      const candidateEmail = candidate.userId?.email || 'No email';
                      const candidateMobile = candidate.userId?.mobile;
                      const candidateAvatar = candidate.userId?.avatar;
                      const candidateSkills = getCandidateSkills(candidate);
                      
                      const hasInterview = candidate.interviewSchedule && candidate.interviewSchedule.length > 0;
                      const hasOffer = candidate.offerDetails;
                      const hasTasks = candidate.tasks && candidate.tasks.length > 0;

                      return (
                        <motion.div
                          key={candidate._id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-all"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                                {candidateAvatar ? (
                                  <img 
                                    src={candidateAvatar} 
                                    alt={candidateName}
                                    className="w-10 h-10 rounded-xl object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <User className="w-5 h-5 text-white" />
                                )}
                              </div>
                              <div className="flex-1">
                                <h3 
                                  className="font-semibold text-gray-900 hover:text-orange-600 cursor-pointer"
                                  onClick={() => navigate(`/candidate/${candidate._id}`)}
                                >
                                  {candidateName}
                                </h3>
                                <p className="text-sm text-gray-600">{candidateEmail}</p>
                                
                                <div className="flex items-center space-x-3 text-xs text-gray-500 mt-1">
                                  {candidateMobile && (
                                    <span className="flex items-center">
                                      <Phone className="w-3 h-3 mr-1" />
                                      {candidateMobile}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Skills & Status */}
                          <div className="mt-3">
                            <div className="flex items-center justify-between">
                              <div className="flex flex-wrap gap-1">
                                {candidateSkills.slice(0, 3).map((skill, index) => (
                                  <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-lg">
                                    {skill}
                                  </span>
                                ))}
                                {candidateSkills.length > 3 && (
                                  <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-lg">
                                    +{candidateSkills.length - 3}
                                  </span>
                                )}
                              </div>
                              {getStatusBadge(candidate.status)}
                            </div>
                          </div>

                          {/* Status Indicators */}
                          <div className="flex items-center space-x-2 mt-2">
                            {hasInterview && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                <CalendarDays className="w-3 h-3 mr-1" />
                                Interview Scheduled
                              </span>
                            )}
                            {hasOffer && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                <Send className="w-3 h-3 mr-1" />
                                Offer Sent
                              </span>
                            )}
                            {hasTasks && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                <ClipboardList className="w-3 h-3 mr-1" />
                                Task Assigned
                              </span>
                            )}
                          </div>

                          {/* ACTION BUTTONS SECTION */}
                          <div className="mt-4 pt-3 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                              <div className="flex space-x-2">
                                {/* Quick Schedule Interview Button */}
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => openCommunicationModal(candidate, 'interview')}
                                  className="px-3 py-1.5 bg-purple-100 text-purple-700 text-sm font-medium rounded-lg hover:bg-purple-200 transition-all flex items-center space-x-1"
                                >
                                  <Video className="w-4 h-4" />
                                  <span>Schedule Interview</span>
                                </motion.button>

                                {/* Quick Send Offer Button */}
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => openCommunicationModal(candidate, 'offer')}
                                  className="px-3 py-1.5 bg-green-100 text-green-700 text-sm font-medium rounded-lg hover:bg-green-200 transition-all flex items-center space-x-1"
                                >
                                  <FileCheck className="w-4 h-4" />
                                  <span>Send Offer</span>
                                </motion.button>

                                {/* Quick Select Button */}
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => openCommunicationModal(candidate, 'selected')}
                                  className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-200 transition-all flex items-center space-x-1"
                                >
                                  <ThumbsUp className="w-4 h-4" />
                                  <span>Select</span>
                                </motion.button>
                              </div>

                              <div className="flex space-x-2">
                                {/* Quick Reject Button */}
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => openCommunicationModal(candidate, 'reject')}
                                  className="px-3 py-1.5 bg-red-100 text-red-700 text-sm font-medium rounded-lg hover:bg-red-200 transition-all flex items-center space-x-1"
                                >
                                  <ThumbsDown className="w-4 h-4" />
                                  <span>Reject</span>
                                </motion.button>

                                {/* View Details Button */}
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => navigate(`/candidate/${candidate._id}`)}
                                  className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-all flex items-center space-x-1"
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>Details</span>
                                </motion.button>
                              </div>
                            </div>

                            {/* Quick Communication Buttons */}
                            <div className="flex space-x-2 mt-2">
                              {candidateMobile && (
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleWhatsAppDirect(candidate)}
                                  className="flex-1 py-1.5 bg-green-50 text-green-700 text-sm font-medium rounded-lg hover:bg-green-100 transition-all flex items-center justify-center space-x-1"
                                >
                                  <MessageSquare className="w-4 h-4" />
                                  <span>WhatsApp</span>
                                </motion.button>
                              )}
                              
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleEmailDirect(candidate)}
                                className="flex-1 py-1.5 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-100 transition-all flex items-center justify-center space-x-1"
                              >
                                <Mail className="w-4 h-4" />
                                <span>Email</span>
                              </motion.button>

                              {/* More Options Dropdown */}
                              <div className="relative group">
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  className="px-3 py-1.5 bg-gray-50 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-100 transition-all flex items-center space-x-1"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                  <span>More</span>
                                </motion.button>
                                
                                <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10 hidden group-hover:block">
                                  <div className="py-1">
                                    <button
                                      onClick={() => openCommunicationModal(candidate, 'task')}
                                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                                    >
                                      <ClipboardList className="w-4 h-4 mr-2" />
                                      Assign Task
                                    </button>
                                    <button
                                      onClick={() => openCommunicationModal(candidate, 'general')}
                                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                                    >
                                      <MessageCircle className="w-4 h-4 mr-2" />
                                      Send Message
                                    </button>
                                    <div className="border-t border-gray-100 my-1"></div>
                                    <button
                                      onClick={() => handleQuickScheduleInterview(candidate._id)}
                                      className="w-full text-left px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 flex items-center"
                                    >
                                      <CalendarDays className="w-4 h-4 mr-2" />
                                      Quick Schedule
                                    </button>
                                    <button
                                      onClick={() => handleQuickSendOffer(candidate._id)}
                                      className="w-full text-left px-4 py-2 text-sm text-green-600 hover:bg-green-50 flex items-center"
                                    >
                                      <Send className="w-4 h-4 mr-2" />
                                      Quick Offer
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12">
                      <div className="text-gray-400 text-6xl mb-4">👤</div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No candidates found</h3>
                      <p className="text-gray-600">
                        {searchTerm || selectedStage !== 'all'
                          ? 'Try adjusting your search criteria'
                          : 'No candidates in the pipeline'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Job Applicants & Quick Actions */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/post-job')}
                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-xl flex items-center justify-center space-x-2"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Post New Job</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/candidates')}
                    className="w-full py-3 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center space-x-2"
                  >
                    <Users className="w-4 h-4" />
                    <span>View All Candidates</span>
                  </motion.button>
                </div>
              </div>

              {/* Job Applicants */}
              {selectedJob && (
                <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-900">Job Applicants</h3>
                    <span className="text-sm text-gray-500">
                      {applicants[selectedJob]?.length || 0} total
                    </span>
                  </div>
                  
                  {applicants[selectedJob]?.length > 0 ? (
                    <div className="space-y-3">
                      {applicants[selectedJob].slice(0, 5).map((applicant, index) => {
                        const applicantName = applicant.userId?.fullName || 'Unknown Applicant';
                        const applicantEmail = applicant.userId?.email || 'No email';
                        const applicantAvatar = applicant.userId?.avatar;
                        
                        return (
                          <motion.div
                            key={applicant._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                                {applicantAvatar ? (
                                  <img 
                                    src={applicantAvatar} 
                                    alt={applicantName}
                                    className="w-8 h-8 rounded-lg object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <User className="w-4 h-4 text-white" />
                                )}
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900 text-sm">
                                  {applicantName}
                                </h4>
                                <p className="text-xs text-gray-500">{applicantEmail}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-500">
                                {new Date(applicant.appliedAt).toLocaleDateString()}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                      
                      {applicants[selectedJob].length > 5 && (
                        <button
                          onClick={() => navigate(`/job/${selectedJob}/applications`)}
                          className="w-full py-2 text-center text-sm text-orange-600 hover:text-orange-700"
                        >
                          View all {applicants[selectedJob].length} applicants →
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-400">
                      <div className="text-4xl mb-2">📄</div>
                      <p className="text-sm">No applicants yet</p>
                    </div>
                  )}
                </div>
              )}

              {/* Stage Guide */}
              <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Pipeline Stages</h3>
                <div className="space-y-3">
                  {stages.map((stage) => (
                    <div key={stage.id} className="flex items-center space-x-3">
                      <div className={`w-3 h-3 ${stage.color} rounded-full`}></div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{stage.title}</div>
                        <div className="text-xs text-gray-500">{stage.description}</div>
                      </div>
                      <span className="text-sm font-medium text-gray-600">{stage.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Communication Modal */}
      {showCommunicationModal && selectedCandidate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                {communicationType === 'interview' && 'Schedule Interview'}
                {communicationType === 'offer' && 'Send Offer Letter'}
                {communicationType === 'task' && 'Assign Task'}
                {communicationType === 'reject' && 'Reject Candidate'}
                {communicationType === 'selected' && 'Mark as Selected'}
                {communicationType === 'general' && 'Send Message'}
                {' to '}{selectedCandidate.userId?.fullName}
              </h3>
              <button
                onClick={() => setShowCommunicationModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Notification Method */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notification Method
              </label>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setSelectedNotificationMethod('whatsapp')}
                  className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
                    selectedNotificationMethod === 'whatsapp'
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Only</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedNotificationMethod('email')}
                  className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
                    selectedNotificationMethod === 'email'
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Only</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedNotificationMethod('both')}
                  className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
                    selectedNotificationMethod === 'both'
                      ? 'bg-purple-100 text-purple-700 border border-purple-300'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  <span>Both</span>
                </button>
              </div>
            </div>

            {/* Form Fields Based on Type */}
            {communicationType === 'interview' && (
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Interview Date
                    </label>
                    <input
                      type="date"
                      value={interviewData.date}
                      onChange={(e) => setInterviewData({...interviewData, date: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Interview Time
                    </label>
                    <input
                      type="time"
                      value={interviewData.time}
                      onChange={(e) => setInterviewData({...interviewData, time: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Interview Type
                  </label>
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setInterviewData({...interviewData, interviewType: 'online'})}
                      className={`px-4 py-2 rounded-lg ${
                        interviewData.interviewType === 'online'
                          ? 'bg-blue-100 text-blue-700 border border-blue-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Online
                    </button>
                    <button
                      type="button"
                      onClick={() => setInterviewData({...interviewData, interviewType: 'offline'})}
                      className={`px-4 py-2 rounded-lg ${
                        interviewData.interviewType === 'offline'
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Offline
                    </button>
                  </div>
                </div>

                {interviewData.interviewType === 'offline' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={interviewData.location}
                      onChange={(e) => setInterviewData({...interviewData, location: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      placeholder="Office address or meeting point"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Interviewer Name
                  </label>
                  <input
                    type="text"
                    value={interviewData.interviewer}
                    onChange={(e) => setInterviewData({...interviewData, interviewer: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Enter interviewer name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    value={interviewData.duration}
                    onChange={(e) => setInterviewData({...interviewData, duration: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    min={15}
                    max={240}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Requirements
                  </label>
                  <div className="space-y-2">
                    {interviewData.requirements.map((req, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={req}
                          onChange={(e) => {
                            const newReqs = [...interviewData.requirements];
                            newReqs[index] = e.target.value;
                            setInterviewData({...interviewData, requirements: newReqs});
                          }}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newReqs = interviewData.requirements.filter((_, i) => i !== index);
                            setInterviewData({...interviewData, requirements: newReqs});
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setInterviewData({
                        ...interviewData, 
                        requirements: [...interviewData.requirements, '']
                      })}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      + Add Requirement
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Documents Required
                  </label>
                  <div className="space-y-2">
                    {interviewData.documents.map((doc, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={doc}
                          onChange={(e) => {
                            const newDocs = [...interviewData.documents];
                            newDocs[index] = e.target.value;
                            setInterviewData({...interviewData, documents: newDocs});
                          }}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newDocs = interviewData.documents.filter((_, i) => i !== index);
                            setInterviewData({...interviewData, documents: newDocs});
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setInterviewData({
                        ...interviewData, 
                        documents: [...interviewData.documents, '']
                      })}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      + Add Document
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={interviewData.notes}
                    onChange={(e) => setInterviewData({...interviewData, notes: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    rows={3}
                    placeholder="Additional instructions or notes..."
                  />
                </div>
              </div>
            )}

            {communicationType === 'offer' && (
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Salary (₹)
                  </label>
                  <input
                    type="number"
                    value={offerData.salary}
                    onChange={(e) => setOfferData({...offerData, salary: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Enter salary amount"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    value={offerData.joiningDate}
                    onChange={(e) => setOfferData({...offerData, joiningDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Benefits
                  </label>
                  <div className="space-y-2">
                    {offerData.benefits.map((benefit, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={benefit}
                          onChange={(e) => {
                            const newBenefits = [...offerData.benefits];
                            newBenefits[index] = e.target.value;
                            setOfferData({...offerData, benefits: newBenefits});
                          }}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newBenefits = offerData.benefits.filter((_, i) => i !== index);
                            setOfferData({...offerData, benefits: newBenefits});
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setOfferData({
                        ...offerData, 
                        benefits: [...offerData.benefits, '']
                      })}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      + Add Benefit
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notice Period
                  </label>
                  <input
                    type="text"
                    value={offerData.noticePeriod}
                    onChange={(e) => setOfferData({...offerData, noticePeriod: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="e.g., 30 days"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Offer Letter URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={offerData.offerLetterUrl}
                    onChange={(e) => setOfferData({...offerData, offerLetterUrl: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="https://drive.google.com/... or any URL"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Provide a link to the offer letter document
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Or Upload Offer Letter
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        // You would handle file upload here
                        // After upload, set the URL to offerLetterUrl
                        toast.success('File selected. Note: Upload functionality needs backend implementation.');
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            )}

            {communicationType === 'task' && (
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Title
                  </label>
                  <input
                    type="text"
                    value={taskData.title}
                    onChange={(e) => setTaskData({...taskData, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Enter task title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Description
                  </label>
                  <textarea
                    value={taskData.description}
                    onChange={(e) => setTaskData({...taskData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    rows={3}
                    placeholder="Describe the task in detail..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={taskData.deadline}
                    onChange={(e) => setTaskData({...taskData, deadline: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Submission Type
                  </label>
                  <select
                    value={taskData.submissionType}
                    onChange={(e) => setTaskData({...taskData, submissionType: e.target.value as any})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="document">Document Upload</option>
                    <option value="link">Link Submission</option>
                    <option value="email">Email Response</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Instructions
                  </label>
                  <textarea
                    value={taskData.instructions}
                    onChange={(e) => setTaskData({...taskData, instructions: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    rows={2}
                    placeholder="Specific instructions for the task..."
                  />
                </div>
              </div>
            )}

            {communicationType === 'reject' && (
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason for Rejection
                  </label>
                  <select
                    value={rejectionData.reason}
                    onChange={(e) => setRejectionData({...rejectionData, reason: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="Not the right fit at this time">Not the right fit at this time</option>
                    <option value="Skills mismatch">Skills mismatch</option>
                    <option value="Experience level mismatch">Experience level mismatch</option>
                    <option value="Position filled">Position filled</option>
                    <option value="Budget constraints">Budget constraints</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Feedback (Optional)
                  </label>
                  <textarea
                    value={rejectionData.feedback}
                    onChange={(e) => setRejectionData({...rejectionData, feedback: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    rows={3}
                    placeholder="Constructive feedback for the candidate..."
                  />
                </div>
              </div>
            )}

            {/* Message Preview */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message Preview
              </label>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 max-h-60 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm text-gray-700">
                  {message}
                </pre>
              </div>
            </div>

            {/* Custom Message */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customize Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl min-h-[120px]"
                placeholder="Customize the message as needed..."
              />
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendCommunication}
                disabled={sending}
                className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-xl flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {sending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send {communicationType === 'interview' ? 'Interview Invite' : 
                            communicationType === 'offer' ? 'Offer Letter' :
                            communicationType === 'task' ? 'Task' :
                            communicationType === 'reject' ? 'Rejection' :
                            communicationType === 'selected' ? 'Selection' : 'Message'}</span>
                  </>
                )}
              </motion.button>
              
              <button
                onClick={() => setShowCommunicationModal(false)}
                className="px-6 py-3 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Shortlisted;