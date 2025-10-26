import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const SelectRolePage = () => {
  const { user, updateProfile } = useAuth();
  const [selectedRole, setSelectedRole] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // Handle role selection
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
  };

  // Handle continue button click
  const handleContinue = async () => {
    if (!selectedRole) return;
    
    setIsSubmitting(true);
    
    try {
      // Just store the selected role in session for now
      // We'll keep the user_type as 'both' in the database
      sessionStorage.setItem('nwayo_active_role', selectedRole);
      
      // Navigate to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Error updating role:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // If user doesn't have 'both' role, redirect to dashboard
  if (user?.user_type !== 'both') {
    navigate('/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            How would you like to use Nwayo today?
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            You can switch roles anytime from your profile
          </p>
        </div>
        
        <div className="mt-8 space-y-6">
          <div className="space-y-4">
            <div
              onClick={() => handleRoleSelect('job_seeker')}
              className={`relative rounded-lg border ${
                selectedRole === 'job_seeker'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-white'
              } p-6 shadow-sm hover:border-blue-500 focus:outline-none cursor-pointer transition`}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-10 w-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Looking for Jobs</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Browse jobs, apply to positions, and manage your applications
                  </p>
                </div>
              </div>
              {selectedRole === 'job_seeker' && (
                <div className="absolute top-4 right-4">
                  <svg className="h-6 w-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            
            <div
              onClick={() => handleRoleSelect('employer')}
              className={`relative rounded-lg border ${
                selectedRole === 'employer'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-white'
              } p-6 shadow-sm hover:border-blue-500 focus:outline-none cursor-pointer transition`}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-10 w-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Hiring Talent</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Post jobs, review applications, and manage your hiring process
                  </p>
                </div>
              </div>
              {selectedRole === 'employer' && (
                <div className="absolute top-4 right-4">
                  <svg className="h-6 w-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
          </div>
          
          <div>
            <button
              onClick={handleContinue}
              disabled={!selectedRole || isSubmitting}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400"
            >
              {isSubmitting ? 'Processing...' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SelectRolePage;