import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const FreelancerDashboard = ({ profileData, dashboardData }) => {
  // Format date function (reused from DashboardPage)
  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Not specified';
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      return date.toLocaleDateString(undefined, options);
    } catch (error) {
      return 'Not specified';
    }
  };

  // Status badge class function (reused from DashboardPage)
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'interview':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'reviewing':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    if (!profileData) return 0;
    
    let completedFields = 0;
    const totalFields = 8;
    
    // Check required/important fields
    if (profileData.bio) completedFields++;
    if (profileData.location) completedFields++;
    if (profileData.phone_number) completedFields++;
    if (profileData.skills && profileData.skills.length > 0) completedFields++;
    if (profileData.profile_picture) completedFields++;
    if (profileData.user?.first_name || profileData.first_name) completedFields++;
    if (profileData.user?.last_name || profileData.last_name) completedFields++;
    if (profileData.hourly_rate) completedFields++;
    
    return Math.round((completedFields / totalFields) * 100);
  };

  const profileCompletion = calculateProfileCompletion();
  
  return (
    <div className="space-y-6">
      {/* Freelancer Welcome Banner */}
      <div className="bg-blue-600 text-white rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Welcome back, {profileData?.user?.first_name || profileData?.first_name || 'Member'}</h2>
            <p className="mt-1">Find your next opportunity and manage your job applications</p>
          </div>
          <div className="mt-4 md:mt-0">
            <Link
              to="/search"
              className="inline-block bg-white text-blue-600 font-medium px-4 py-2 rounded-md shadow-sm hover:bg-blue-50 transition"
            >
              Find Jobs
            </Link>
          </div>
        </div>
      </div>
      
      {/* Applications Overview */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">My Applications</h3>
          <Link to="/search" className="text-sm text-blue-600 hover:text-blue-800">
            Find More Jobs
          </Link>
        </div>
        
        {dashboardData.applications.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied On</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData.applications.map(application => (
                  <tr key={application.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{application.job_details?.title || application.jobTitle}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{application.job_details?.company || application.company || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{formatDate(application.created_at || application.appliedDate)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(application.status)}`}>
                        {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link to={`/jobs/${application.job_details?.id || application.job || application.jobId}`} className="text-blue-600 hover:text-blue-900">
                        View Job
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="mt-2 text-gray-500">You haven't applied to any jobs yet.</p>
            <Link to="/search" className="mt-3 inline-block text-blue-600 hover:text-blue-800">
              Browse Jobs Now
            </Link>
          </div>
        )}
      </div>
      
      {/* Skills and Profile Completion */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Your Profile</h3>
        
        <div className="space-y-4">
          {/* Profile completion progress */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <p className="text-sm font-medium text-gray-700">Profile Completion</p>
              <p className="text-sm font-medium text-gray-700">{profileCompletion}%</p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                style={{ width: `${profileCompletion}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {profileCompletion < 100 
                ? 'Complete your profile to increase visibility to employers' 
                : 'Your profile is complete! Great job!'}
            </p>
          </div>
          
          {/* Skills section */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Your Skills</h4>
            <div className="flex flex-wrap gap-2">
              {profileData?.skills?.length > 0 ? (
                profileData.skills.map((skill, index) => (
                  <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                    {skill.name || skill}
                  </span>
                ))
              ) : (
                <Link to="/profile/edit" className="text-blue-600 hover:text-blue-800 text-sm">
                  Add skills to your profile
                </Link>
              )}
            </div>
          </div>
          
          <Link to="/profile/edit" className="inline-block text-blue-600 hover:text-blue-800 text-sm mt-2">
            Complete Your Profile →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FreelancerDashboard;