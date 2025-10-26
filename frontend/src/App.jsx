import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { WebSocketProvider } from './contexts/WebSocketContext';
import MessagingPage from './pages/MessagingPage';
import Navbar from './components/layout/Navbar';
import RoleSwitcher from './components/layout/RoleSwitcher';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import SearchPage from './pages/SearchPage';
import JobDetailsPage from './pages/JobDetailsPage';
import CreateJobPage from './pages/CreateJobPage';
import EditJobPage from './pages/EditJobPage';
import SelectRolePage from './pages/SelectRolePage';
import JobsListPage from './pages/JobsListPage';
import DashboardPage from './pages/DashboardPage';
import JobApplicationsPage from './pages/JobApplicationsPage';

import { needsRoleSelection } from './utils/roleHelpers';
import { RoleProtectedRoute } from './utils/roleRoutes';

// Protected route component
const ProtectedRoute = ({ children, checkRole = false, allowedRoles = [] }) => {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // If this route should check for role selection and the user needs to select a role
  if (checkRole && needsRoleSelection(user)) {
    return <Navigate to="/select-role" replace />;
  }
  
  // If we have specific allowed roles for this route
  if (allowedRoles.length > 0) {
    return (
      <RoleProtectedRoute user={user} allowedRoles={allowedRoles} redirectTo="/dashboard">
        {children}
      </RoleProtectedRoute>
    );
  }
  
  return children;
};

// Main App component
const App = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Router>
      <WebSocketProvider>
        <div className="min-h-screen bg-gray-100">
          <Navbar />
          {/* Show role switcher only for authenticated users with both roles */}
          {isAuthenticated && user?.user_type === 'both' && <RoleSwitcher />}
          
          <main className="py-4">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/jobs/:id" element={<JobDetailsPage />} />
              
              {/* Protected routes */}
              <Route path="/profile" element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } />
              <Route path="/profile/edit" element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } />
              <Route path="/dashboard" element={
                <ProtectedRoute checkRole={true}>
                  <DashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/select-role" element={
                <ProtectedRoute>
                  <SelectRolePage />
                </ProtectedRoute>
              } />
              <Route path="/jobs/create" element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <CreateJobPage />
                </ProtectedRoute>
              } />
              <Route path="/jobs/:id/edit" element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <EditJobPage />
                </ProtectedRoute>
              } />
              <Route path="/jobs" element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <JobsListPage />
                </ProtectedRoute>
              } />
              {/* View applications for a specific job */}
              <Route path="/jobs/:jobId/applications" element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <JobApplicationsPage />
                </ProtectedRoute>
              } />
              {/* New Job management route for employers */}
              <Route path="/jobs/manage" element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <JobsListPage managementMode={true} />
                </ProtectedRoute>
              } />
              {/* Applications page for job seekers */}
              <Route path="/applications" element={
                <ProtectedRoute allowedRoles={['job_seeker']}>
                  <DashboardPage applicationsView={true} />
                </ProtectedRoute>
              } />
              {/* Job seekers search page for employers */}
              <Route path="/job-seekers" element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <SearchPage searchType="job_seekers" />
                </ProtectedRoute>
              } />

              <Route path="/messaging/*" element={
                <ProtectedRoute>
                  <MessagingPage />
                </ProtectedRoute>
              } />
              
              {/* Fallback route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
          <footer className="bg-white shadow-inner mt-8 py-4">
            <div className="container mx-auto px-4 text-center text-gray-500">
              <p>&copy; {new Date().getFullYear()} Nwayo Job Platform. All rights reserved.</p>
            </div>
          </footer>
        </div>
      </WebSocketProvider>
    </Router>
  );
};

export default App;
