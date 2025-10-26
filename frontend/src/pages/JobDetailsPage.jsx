import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { jobsAPI } from '../utils/api';
import JobApplicationForm from '../components/jobs/JobApplicationForm';

const JobDetailsPage = () => {
  const { id } = useParams();
  const { isAuthenticated, user, token } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applicationStatus, setApplicationStatus] = useState('not_applied'); // not_applied, applying, applied, error
  const [applicationNote, setApplicationNote] = useState('');
  const [showApplicationForm, setShowApplicationForm] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('Fetching job with ID:', id);
        
        // Fetch real job data from API - pass token if available
        const jobData = await jobsAPI.getJobListing(id, token || null);
        console.log('Job data received:', jobData);
        
        setJob(jobData);
        
        // Set similar jobs from the API response if available
        if (jobData.similar_jobs) {
          setSimilarJobs(jobData.similar_jobs);
        }
        
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching job details:', err);
        console.error('Error details:', err.message, err.response);
        
        // Create detailed error message
        let errorMessage = 'Failed to load job details. ';
        
        if (err.message) {
          errorMessage += `Error: ${err.message}. `;
        }
        
        if (err.response) {
          errorMessage += `Status: ${err.response?.status || 'unknown'}. `;
        }
        
        if (!navigator.onLine) {
          errorMessage += 'Please check your internet connection.';
        } else {
          errorMessage += 'The job might not exist or the server is unavailable. Please try again later.';
        }
        
        setError(errorMessage);
        setIsLoading(false);
      }
    };

    if (id) {
      fetchJobDetails();
    }
  }, [id, token]);

  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/jobs/${id}`, message: 'Please log in to apply for this job' } });
      return;
    }

    // Show application form instead of directly applying
    setShowApplicationForm(true);
  };

  const handleApplicationSuccess = () => {
    setApplicationStatus('applied');
    setShowApplicationForm(false);
  };

  const handleApplicationCancel = () => {
    setShowApplicationForm(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Not specified';
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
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

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-sm font-medium text-red-800 mb-1">Job Not Found</h3>
              <p className="text-sm text-red-700">This job posting is no longer available or has been removed.</p>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4">
          <Link 
            to="/search" 
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Browse Other Jobs
          </Link>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Job Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <div className="flex flex-wrap items-center text-sm text-gray-600 mb-4">
                <span className="mr-4">{job.category_details?.name || 'No Category'}</span>
                <span className="mr-4">Posted {formatDate(job.created_at)}</span>
                <span className="mr-4">{job.location}</span>
                <span className="mr-4">{job.applications_count || 0} applications</span>
                {job.remote && <span className="mr-4 text-green-600">Remote</span>}
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {job.skills_required_details && job.skills_required_details.map((skill) => (
                  <span 
                    key={skill.id} 
                    className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 md:mt-0">
              <div className="text-xl font-bold text-blue-600 mb-1">
                {job.salary_min && job.salary_max ? (
                  `$${job.salary_min} - $${job.salary_max}`
                ) : job.salary_min ? (
                  `$${job.salary_min}+`
                ) : (
                  'Salary TBD'
                )}
              </div>
              <div className="text-sm text-gray-600 mb-4">{job.job_type?.replace('_', ' ').toUpperCase()}</div>
              
              {applicationStatus === 'not_applied' && !showApplicationForm && (
                <button
                  onClick={handleApply}
                  className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition"
                >
                  Apply Now
                </button>
              )}
              
              {applicationStatus === 'applying' && (
                <button
                  disabled
                  className="w-full md:w-auto bg-blue-600 opacity-70 cursor-not-allowed text-white font-medium py-2 px-6 rounded-lg"
                >
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Applying...
                </button>
              )}
              
              {applicationStatus === 'applied' && (
                <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg">
                  <svg className="inline-block h-4 w-4 mr-1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Application Submitted
                </div>
              )}
              
              {applicationStatus === 'error' && (
                <div className="bg-red-100 text-red-800 px-4 py-2 rounded-lg">
                  <svg className="inline-block h-4 w-4 mr-1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  Error submitting application
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Application Form */}
        {showApplicationForm && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <JobApplicationForm 
              jobId={job.id}
              jobTitle={job.title}
              onSuccess={handleApplicationSuccess}
              onCancel={handleApplicationCancel}
            />
          </div>
        )}

        {/* Job Details */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Job Description</h2>
            <div className="prose max-w-none">
              <div className="mb-6">
                <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
              </div>
              
              {job.requirements && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">Requirements</h3>
                  <p className="text-gray-700 whitespace-pre-line">{job.requirements}</p>
                </div>
              )}
              
              {job.responsibilities && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">Responsibilities</h3>
                  <p className="text-gray-700 whitespace-pre-line">{job.responsibilities}</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Similar Jobs */}
          {similarJobs && similarJobs.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Similar Jobs</h2>
              <div className="space-y-4">
                {similarJobs.map(similarJob => (
                  <Link key={similarJob.id} to={`/jobs/${similarJob.id}`} className="block">
                    <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">{similarJob.title}</h3>
                      <div className="flex justify-between mb-2">
                        <span className="text-blue-600 font-bold">
                          {similarJob.salary_min && similarJob.salary_max ? (
                            `$${similarJob.salary_min} - $${similarJob.salary_max}`
                          ) : similarJob.salary_min ? (
                            `$${similarJob.salary_min}+`
                          ) : (
                            'Salary TBD'
                          )}
                        </span>
                        <span className="text-gray-500 text-sm">{similarJob.job_type?.replace('_', ' ')}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>{similarJob.employer_details?.first_name} {similarJob.employer_details?.last_name}</span>
                        <span>Posted {formatDate(similarJob.created_at)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Employer Info */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">About the Employer</h2>
            <div className="flex items-center mb-4">
              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center mr-4">
                <span className="text-white text-xl font-bold">
                  {job.employer_details?.first_name?.charAt(0) || 'E'}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  {job.employer_details?.first_name} {job.employer_details?.last_name}
                </h3>
                <p className="text-sm text-gray-600">{job.employer_details?.email}</p>
              </div>
            </div>
            
            <div className="border-t border-gray-200 pt-4 mb-4">
              <div className="flex items-center mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm text-gray-600">Member since {formatDate(job.employer_details?.date_joined)}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Job Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Salary Range:</span>
                <span className="font-medium">
                  {job.salary_min && job.salary_max ? (
                    `$${job.salary_min} - $${job.salary_max}`
                  ) : job.salary_min ? (
                    `$${job.salary_min}+`
                  ) : (
                    'TBD'
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Job Type:</span>
                <span className="font-medium">{job.job_type?.replace('_', ' ').toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Experience Level:</span>
                <span className="font-medium">{job.experience_level?.replace('_', ' ').toUpperCase()}</span>
              </div>
              {job.application_deadline && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Application Deadline:</span>
                  <span className="font-medium">{formatDate(job.application_deadline)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Location:</span>
                <span className="font-medium">{job.location} {job.remote && '(Remote)'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Category:</span>
                <span className="font-medium">{job.category_details?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-medium capitalize">{job.status}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsPage;
