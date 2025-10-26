import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { switchRole, isJobSeeker, isEmployer } from '../../utils/roleHelpers';

const RoleSwitcher = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const isUserJobSeeker = isJobSeeker(user);
  const isUserEmployer = isEmployer(user);
  
  const handleRoleSwitch = (role) => {
    switchRole(role);
    // Redirect to the dashboard to reflect the role change
    navigate('/dashboard');
    // Force page reload to ensure all components re-render with the new role
    window.location.reload();
  };
  
  // If user doesn't have both roles, don't render anything
  if (user?.user_type !== 'both') {
    return null;
  }
  
  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 py-3">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row justify-between items-center">
        <div className="text-sm text-blue-700 mb-2 sm:mb-0">
          <span className="font-medium">You're currently in:</span>{' '}
          <span className="bg-white px-2 py-1 rounded-md border border-blue-200 font-semibold">
            {isUserJobSeeker ? 'Job Seeker Mode' : 'Employer Mode'}
          </span>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => handleRoleSwitch('job_seeker')}
            className={`flex items-center text-sm px-4 py-2 rounded-md transition-all ${
              isUserJobSeeker 
              ? 'bg-blue-600 text-white shadow-sm' 
              : 'bg-white text-blue-600 border border-blue-300 hover:bg-blue-50'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Job Seeker View
          </button>
          <button
            onClick={() => handleRoleSwitch('employer')}
            className={`flex items-center text-sm px-4 py-2 rounded-md transition-all ${
              isUserEmployer
              ? 'bg-indigo-600 text-white shadow-sm' 
              : 'bg-white text-indigo-600 border border-indigo-300 hover:bg-indigo-50'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            Employer View
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleSwitcher;