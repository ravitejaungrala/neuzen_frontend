// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from 'react-hot-toast';
import LandingPage from './pages/LandingPage';
import ContactPage from './pages/ContactPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import OTPLogin from './pages/OTPMobileLogin';
import OTPMobileLogin from './pages/OTPMobileLogin';
import HRDashboard from './pages/Dashboard';
import HRCandidates from './pages/Candidates';
import HRShortlisted from './pages/Shortlisted';
import HRConnections from './pages/Connections';
import HRPostJob from './pages/PostJob';
import HRSettings from './pages/Settings';
import Pricing from './pages/Pricing';
import HRAnalytics from './pages/Analytics';
import HRCandidateProfile from './pages/CandidateProfile';
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import CandidateProfile from './pages/candidate/Profile';
import JobSearch from './pages/candidate/JobSearch';
import JobDetails from './pages/candidate/JobDetails';
import Applications from './pages/candidate/Applications';
import Notifications from './pages/candidate/Notifications';
import AIAnalysisReport from './pages/candidate/AIAnalysisReport';
import HRAIAnalysis from './pages/HRAIAnalysis';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Loading Component
const LoadingSpinner = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles: string[] }> = ({ 
  children, 
  allowedRoles 
}) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// Public Only Route Component
const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (user) {
    // Redirect to appropriate dashboard based on role
    if (user.role === 'hr') {
      return <Navigate to="/dashboard" replace />;
    } else if (user.role === 'candidate') {
      return <Navigate to="/candidate/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

// Role-Based Layout Component
const RoleBasedRoutes = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Public routes accessible to all (including logged-in users)
  const publicRoutes = (
    <>
      <Route path="/" element={<LandingPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/pricing" element={<Pricing />} />
    </>
  );

  // Auth routes only accessible when not logged in
  const authRoutes = (
    <>
      <Route path="/login" element={
        <PublicOnlyRoute>
          <Login />
        </PublicOnlyRoute>
      } />
      <Route path="/signup" element={
        <PublicOnlyRoute>
          <Signup />
        </PublicOnlyRoute>
      } />
      <Route path="/otp-login" element={
        <PublicOnlyRoute>
          <OTPLogin />
        </PublicOnlyRoute>
      } />
      <Route path="/mobile-login" element={
        <PublicOnlyRoute>
          <OTPMobileLogin />
        </PublicOnlyRoute>
      } />
      <Route path="/forgot-password" element={
        <PublicOnlyRoute>
          <ForgotPassword />
        </PublicOnlyRoute>
      } />
      <Route path="/reset-password" element={
        <PublicOnlyRoute>
          <ResetPassword />
        </PublicOnlyRoute>
      } />
    </>
  );

  // HR Protected Routes
  const hrRoutes = (
    <>
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRDashboard />
        </ProtectedRoute>
      } />
      <Route path="/candidates" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRCandidates />
        </ProtectedRoute>
      } />
      <Route path="/candidate/:id" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRCandidateProfile />
        </ProtectedRoute>
      } />
      <Route path="/shortlisted" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRShortlisted />
        </ProtectedRoute>
      } />
      <Route path="/connections" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRConnections />
        </ProtectedRoute>
      } />
      <Route path="/post-job" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRPostJob />
        </ProtectedRoute>
      } />
      <Route path="/analytics" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRAnalytics />
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRSettings />
        </ProtectedRoute>
      } />
      <Route path="/ai-analysis" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRAIAnalysis />
        </ProtectedRoute>
      } />
      <Route path="/ai-analysis/:candidateId" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRAIAnalysis />
        </ProtectedRoute>
      } />
      <Route path="/hr/ai-analysis" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRAIAnalysis />
        </ProtectedRoute>
      } />
      <Route path="/hr/ai-analysis/:candidateId" element={
        <ProtectedRoute allowedRoles={['hr']}>
          <HRAIAnalysis />
        </ProtectedRoute>
      } />
    </>
  );

  // Candidate Protected Routes
  const candidateRoutes = (
    <>
      <Route path="/candidate/dashboard" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <CandidateDashboard />
        </ProtectedRoute>
      } />
      <Route path="/candidate/profile" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <CandidateProfile />
        </ProtectedRoute>
      } />
      <Route path="/candidate/jobs" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <JobSearch />
        </ProtectedRoute>
      } />
      <Route path="/candidate/job/:id" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <JobDetails />
        </ProtectedRoute>
      } />
      <Route path="/candidate/applications" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <Applications />
        </ProtectedRoute>
      } />
      <Route path="/candidate/notifications" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <Notifications />
        </ProtectedRoute>
      } />
      <Route path="/candidate/ai-analysis" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <AIAnalysisReport />
        </ProtectedRoute>
      } />
      <Route path="/candidate/ai-analysis/:analysisId" element={
        <ProtectedRoute allowedRoles={['candidate']}>
          <AIAnalysisReport />
        </ProtectedRoute>
      } />
    </>
  );

  // Default redirects based on user role
  const defaultRedirects = () => {
    if (user) {
      if (user.role === 'hr') {
        return <Route path="*" element={<Navigate to="/dashboard" replace />} />;
      } else if (user.role === 'candidate') {
        return <Route path="*" element={<Navigate to="/candidate/dashboard" replace />} />;
      }
    }
    return <Route path="*" element={<Navigate to="/" replace />} />;
  };

  return (
    <Routes>
      {/* Public routes */}
      {publicRoutes}
      
      {/* Auth routes (only accessible when not logged in) */}
      {authRoutes}
      
      {/* HR Routes */}
      {user?.role === 'hr' && hrRoutes}
      
      {/* Candidate Routes */}
      {user?.role === 'candidate' && candidateRoutes}
      
      {/* Default redirects */}
      {defaultRedirects()}
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
                borderRadius: '24px',
              },
              success: {
                style: {
                  background: '#10B981',
                },
              },
              error: {
                style: {
                  background: '#EF4444',
                },
              },
            }}
          />
          <RoleBasedRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;