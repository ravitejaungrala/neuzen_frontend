// src/types/index.ts
export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  experience: number;
  skills: string[];
  matchScore: number;
  status: 'new' | 'shortlisted' | 'interview' | 'selected' | 'rejected';
  source: string;
  resumeUrl: string;
  avatar?: string;
  currentCompany?: string;
  currentPosition?: string;
  education: Education[];
  certifications: string[];
}

export interface Education {
  degree: string;
  institution: string;
  year: number;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  experience: number;
  salary: {
    min: number;
    max: number;
    currency: string;
  };
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'remote';
  status: 'active' | 'paused' | 'closed';
}

export interface Integration {
  id: string;
  name: string;
  logo: string;
  description: string;
  connected: boolean;
  type: 'email' | 'storage' | 'social' | 'ats';
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'hr' | 'candidate';
  companyName?: string;
}