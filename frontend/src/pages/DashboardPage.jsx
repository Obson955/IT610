import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authAPI, userAPI, jobsAPI } from '../utils/api';
import { isJobSeeker as checkIfJobSeeker, getActiveRole } from '../utils/roleHelpers';
import JobSeekerDashboard from '../components/dashboard/FreelancerDashboard';
import EmployerDashboard from '../components/dashboard/EmployerDashboard';

const DashboardPage = ({ defaultTab = 'overview' }) => {
  const { user, token, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Check if there's a tab parameter in the URL
  const tabFromUrl = searchParams.get('tab');
  const initialTab = tabFromUrl || defaultTab;
  
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    applications: [],
    jobPostings: [],
    notifications: [],
    recentMessages: []
  });
  
  // Get active role from helper function (handles both direct user_type and session-stored role)
  const activeRole = getActiveRole(user);

  // Sync activeTab with URL parameter changes
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  // Function to change tab and update URL
  const changeTab = (tabName) => {
    setActiveTab(tabName);
    setSearchParams({ tab: tabName });
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch the user's complete profile data from the backend if needed
        // We already have the user_type from AuthContext, but we get additional profile details here
        if (token) {
          const profile = await authAPI.getProfile(token);
          setProfileData(profile);
        }
        
        // Fetch real dashboard data from APIs
        const isJobSeeker = checkIfJobSeeker(user);
        
        if (isJobSeeker) {
          // Fetch real job seeker data
          const fetchJobSeekerData = async () => {
            try {
              // Fetch user's job applications
              const applicationsResponse = await jobsAPI.getMyJobApplications({}, token);
              console.log('Dashboard: Fetched', applicationsResponse.count || applicationsResponse.length || 0, 'applications');
              console.log('Job Seeker Applications data:', applicationsResponse);
              
              // Handle paginated response
              const applications = applicationsResponse.results || applicationsResponse;
              
              setDashboardData({
                applications: Array.isArray(applications) ? applications : [],
                jobPostings: [],
                notifications: [], // TODO: Fetch real notifications
                recentMessages: [] // TODO: Fetch real messages
              });
              setIsLoading(false);
            } catch (error) {
              console.error('Error fetching job seeker dashboard data:', error);
              // Fallback to empty data
              setDashboardData({
                applications: [],
                jobPostings: [],
                notifications: [],
                recentMessages: []
              });
              setIsLoading(false);
            }
          };
          
          fetchJobSeekerData();
        } else {
          // Fetch real employer data
          const fetchEmployerData = async () => {
            try {
              // Fetch user's job postings
              const myJobsResponse = await jobsAPI.getMyJobListings({}, token);
              console.log('Dashboard: Fetched', myJobsResponse.count || myJobsResponse.length || 0, 'job postings');
              
              // Handle paginated response
              const myJobs = myJobsResponse.results || myJobsResponse;
              
              // Fetch applications for employer's jobs
              const applicationsResponse = await jobsAPI.getJobApplications({}, token);
              console.log('Dashboard: Fetched', applicationsResponse.count || applicationsResponse.length || 0, 'applications');
              console.log('Applications data:', applicationsResponse);
              
              // Handle paginated response
              const applications = applicationsResponse.results || applicationsResponse;
              
              setDashboardData({
                applications: Array.isArray(applications) ? applications : [],
                jobPostings: Array.isArray(myJobs) ? myJobs : [],
                notifications: [], // TODO: Fetch real notifications
                recentMessages: [] // TODO: Fetch real messages
              });
              setIsLoading(false);
            } catch (error) {
              console.error('Error fetching employer dashboard data:', error);
              // Fallback to empty data
              setDashboardData({
                applications: [],
                jobPostings: [],
                notifications: [],
                recentMessages: []
              });
              setIsLoading(false);
            }
          };
          
          fetchEmployerData();
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchUserData();
    }
  }, [isAuthenticated, user]);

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
      case 'active':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const isJobSeeker = checkIfJobSeeker(user);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>
      
      {/* Dashboard Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex -mb-px">
          <button
            onClick={() => changeTab('overview')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Overview
          </button>
          
          <button
            onClick={() => changeTab('profile')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
              activeTab === 'profile'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            My Profile
          </button>
          
          <button
            onClick={() => changeTab('applications')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
              activeTab === 'applications'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {isJobSeeker ? 'My Applications' : 'Received Applications'}
          </button>
          
          {!isJobSeeker && (
            <button
              onClick={() => changeTab('jobs')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'jobs'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Job Postings
            </button>
          )}
          
          <button
            onClick={() => changeTab('messages')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
              activeTab === 'messages'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Messages
          </button>
          
          <button
            onClick={() => changeTab('notifications')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
              activeTab === 'notifications'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Notifications
          </button>
        </nav>
      </div>
      
      {/* Overview Tab - Role-specific Dashboards */}
      {activeTab === 'overview' && (
        isJobSeeker ? (
          <JobSeekerDashboard profileData={profileData} dashboardData={dashboardData} />
        ) : (
          <EmployerDashboard 
            profileData={profileData} 
            dashboardData={{
              postedJobs: dashboardData.jobPostings,
              recentApplications: dashboardData.applications.slice(0, 3) // Just show first 3
            }} 
          />
        )
      )}
      
      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">My Profile</h2>
            <Link 
              to="/profile/edit" 
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition"
            >
              Edit Profile
            </Link>
          </div>
          
          {profileData ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <div className="bg-gradient-to-b from-blue-50 to-white p-6 rounded-lg border border-gray-200">
                  <div className="flex flex-col items-center">
                    <div className="w-32 h-32 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                      {profileData.profile_picture ? (
                        <img 
                          src={profileData.profile_picture} 
                          alt="Profile" 
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <span className="text-4xl font-bold text-white">
                          {profileData.user?.first_name?.charAt(0) || profileData.first_name?.charAt(0) || '?'}
                          {profileData.user?.last_name?.charAt(0) || profileData.last_name?.charAt(0) || '?'}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {profileData.user?.first_name || profileData.first_name} {profileData.user?.last_name || profileData.last_name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">{profileData.user?.email || profileData.email}</p>
                    <p className="text-sm text-gray-500 mt-1">@{profileData.user?.username || profileData.username}</p>
                    
                    <div className="mt-4 w-full">
                      <div className="inline-flex items-center justify-center w-full px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm font-medium">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 00-2 2H8a2 2 0 00-2-2V6m8 0h2a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h2" />
                        </svg>
                        {profileData.user_type === 'job_seeker' ? 'Member' : 
                         profileData.user_type === 'employer' ? 'Employer' : 
                         profileData.user_type === 'both' ? 'Member & Employer' : 'User'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="md:col-span-2">
                <div className="space-y-6">
                  {/* Personal Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Personal Information
                    </h3>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase">Full Name</p>
                          <p className="text-base text-gray-900 mt-1">
                            {profileData.user?.first_name || profileData.first_name} {profileData.user?.last_name || profileData.last_name}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase">Username</p>
                          <p className="text-base text-gray-900 mt-1">{profileData.user?.username || profileData.username}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase">Email</p>
                          <p className="text-base text-gray-900 mt-1">{profileData.user?.email || profileData.email}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase">Phone</p>
                          <p className="text-base text-gray-900 mt-1">{profileData.phone_number || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase">Location</p>
                          <p className="text-base text-gray-900 mt-1">{profileData.location || 'Not specified'}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase">Member Since</p>
                          <p className="text-base text-gray-900 mt-1">
                            {profileData.user?.date_joined ? formatDate(profileData.user.date_joined) : 
                             profileData.created_at ? formatDate(profileData.created_at) : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Professional Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 00-2 2H8a2 2 0 00-2-2V6m8 0h2a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h2" />
                      </svg>
                      Professional Information
                    </h3>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase">Bio</p>
                        <p className="text-base text-gray-900 mt-1 leading-relaxed">
                          {profileData.bio || 'No bio provided. Add a bio to help others learn more about you.'}
                        </p>
                      </div>
                      
                      {(profileData.user_type === 'employer' || profileData.user_type === 'both') && (
                        <>
                          <div>
                            <p className="text-xs font-medium text-gray-500 uppercase">Company Name</p>
                            <p className="text-base text-gray-900 mt-1">
                              {profileData.company_name || 'Not specified'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 uppercase">Company Website</p>
                            <p className="text-base text-gray-900 mt-1">
                              {profileData.company_website ? (
                                <a href={profileData.company_website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                  {profileData.company_website}
                                </a>
                              ) : 'Not specified'}
                            </p>
                          </div>
                        </>
                      )}
                      
                      {(profileData.user_type === 'job_seeker' || profileData.user_type === 'both') && profileData.hourly_rate && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase">Hourly Rate</p>
                          <p className="text-base text-gray-900 mt-1">${profileData.hourly_rate}/hour</p>
                        </div>
                      )}
                      
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase mb-2">Skills</p>
                        <div className="flex flex-wrap gap-2">
                          {profileData.skills && profileData.skills.length > 0 ? (
                            profileData.skills.map((skill, index) => (
                              <span key={index} className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                                {skill.name || skill}
                              </span>
                            ))
                          ) : (
                            <p className="text-sm text-gray-500 italic">No skills listed yet. Add your skills to showcase your expertise.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Additional Sections for Job Seekers */}
                  {(profileData.user_type === 'job_seeker' || profileData.user_type === 'both') && (
                    <>
                      {/* Education */}
                      {profileData.education && profileData.education.length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                            </svg>
                            Education
                          </h3>
                          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
                            {profileData.education.map((edu, index) => (
                              <div key={index} className="border-l-4 border-blue-500 pl-4">
                                <p className="font-medium text-gray-900">{edu.degree || edu.title}</p>
                                <p className="text-sm text-gray-600">{edu.institution || edu.school}</p>
                                <p className="text-xs text-gray-500">{edu.year || edu.duration}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Work Experience */}
                      {profileData.work_experience && profileData.work_experience.length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 00-2 2H8a2 2 0 00-2-2V6m8 0h2a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h2" />
                            </svg>
                            Work Experience
                          </h3>
                          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-3">
                            {profileData.work_experience.map((exp, index) => (
                              <div key={index} className="border-l-4 border-green-500 pl-4">
                                <p className="font-medium text-gray-900">{exp.title || exp.position}</p>
                                <p className="text-sm text-gray-600">{exp.company}</p>
                                <p className="text-xs text-gray-500">{exp.duration || exp.period}</p>
                                {exp.description && <p className="text-sm text-gray-700 mt-1">{exp.description}</p>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading profile information...</p>
            </div>
          )}
        </div>
      )}
      
      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {isJobSeeker ? 'My Applications' : 'Received Applications'}
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {isJobSeeker ? (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                    </>
                  ) : (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applicant</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                    </>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData.applications.map(application => (
                  <tr key={application.id}>
                    {isJobSeeker ? (
                      <>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{application.jobTitle}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{application.company}</div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {application.applicant_details?.first_name} {application.applicant_details?.last_name}
                          </div>
                          <div className="text-xs text-gray-400">{application.applicant_details?.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Link 
                            to={`/jobs/${application.job_details?.id || application.job}/applications`}
                            className="text-sm text-blue-600 hover:text-blue-900 font-medium"
                          >
                            {application.job_details?.title}
                          </Link>
                        </td>
                      </>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{formatDate(application.created_at)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(application.status)}`}>
                        {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {isJobSeeker ? (
                        <Link to={`/jobs/${application.job_details?.id || application.job}`} className="text-blue-600 hover:text-blue-900">
                          View Job
                        </Link>
                      ) : (
                        <Link 
                          to={`/jobs/${application.job_details?.id || application.job}/applications`}
                          className="text-indigo-600 hover:text-indigo-900 font-medium"
                        >
                          Manage Applications
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Job Postings Tab (Employers only) */}
      {activeTab === 'jobs' && !isJobSeeker && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">My Job Postings</h2>
            <div className="flex space-x-3">
              <Link 
                to="/jobs" 
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg text-sm transition"
              >
                Manage All Jobs
              </Link>
              <Link 
                to="/jobs/create" 
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition"
              >
                Post a New Job
              </Link>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Posted Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applicants</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData.jobPostings.map(job => (
                  <tr key={job.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{job.title}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{formatDate(job.postedDate)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{job.applicants}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(job.status)}`}>
                        {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                      <Link to={`/jobs/${job.id}`} className="text-blue-600 hover:text-blue-900">
                        View
                      </Link>
                      <button 
                        onClick={() => navigate(`/jobs/${job.id}/edit`)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Recent Messages</h2>
            <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">
              Coming Soon
            </span>
          </div>
          
          <div className="p-12 text-center">
            <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Messaging Feature Coming Soon</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              We're working hard to bring you a powerful messaging system. Soon you'll be able to communicate directly with employers and job seekers.
            </p>
          </div>
        </div>
      )}
      
      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
            <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">
              Coming Soon
            </span>
          </div>
          
          <div className="p-12 text-center">
            <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Notifications Feature Coming Soon</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Stay tuned! We're building a comprehensive notification system to keep you updated on applications, messages, and job matches.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
