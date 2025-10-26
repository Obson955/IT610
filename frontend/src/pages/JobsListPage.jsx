import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { jobsAPI } from '../utils/api';

const JobsListPage = ({ managementMode = false }) => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingJobId, setDeletingJobId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, job: null });
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [filters, setFilters] = useState({
    category: '',
    minSalary: '',
    maxSalary: '',
    jobType: '',
    experienceLevel: '',
    remote: ''
  });

  // Categories and job types - will be loaded from API
  const [categories, setCategories] = useState([]);
  const [loading2, setLoading2] = useState(false);

  // Job type and experience level options
  const jobTypeOptions = [
    { value: '', label: 'Any Job Type' },
    { value: 'full_time', label: 'Full Time' },
    { value: 'part_time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'freelance', label: 'Freelance' },
    { value: 'internship', label: 'Internship' }
  ];

  const experienceLevelOptions = [
    { value: '', label: 'Any Experience Level' },
    { value: 'entry', label: 'Entry Level' },
    { value: 'mid', label: 'Mid Level' },
    { value: 'senior', label: 'Senior Level' },
    { value: 'lead', label: 'Lead' },
    { value: 'executive', label: 'Executive' }
  ];

  const remoteOptions = [
    { value: '', label: 'Any Location' },
    { value: 'true', label: 'Remote Only' },
    { value: 'false', label: 'On-site Only' }
  ];

  // Helper function to safely format dates
  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Not specified';
      return date.toLocaleDateString();
    } catch (error) {
      return 'Not specified';
    }
  };

  // Load categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      if (!token) return;
      
      try {
        setLoading2(true);
        const categoriesData = await jobsAPI.getCategories(token);
        const categoryList = categoriesData.results || categoriesData;
        setCategories([{ id: '', name: 'All Categories' }, ...categoryList]);
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setLoading2(false);
      }
    };

    fetchCategories();
  }, [token]);

  // Load jobs when component mounts
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError(null);
      
      try {
        let jobsData;
        
        if (managementMode) {
          // Get user's own job listings
          jobsData = await jobsAPI.getMyJobListings({}, token);
        } else {
          // Get all published jobs
          jobsData = await jobsAPI.getJobListings({ status: 'published' }, token);
        }
        
        console.log('Fetched jobs:', jobsData);
        
        // Handle pagination response
        const jobs = jobsData.results || jobsData;
        setJobs(Array.isArray(jobs) ? jobs : []);
        setLoading(false);
        
      } catch (err) {
        console.error('Error fetching jobs:', err);
        setError(err.message || 'Failed to load jobs. Please try again.');
        setLoading(false);
      }
    };
    
    fetchJobs();
  }, [user, managementMode, token]);  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  // Show delete confirmation modal
  const showDeleteModal = (job) => {
    setDeleteModal({ show: true, job });
  };

  // Hide delete modal
  const hideDeleteModal = () => {
    setDeleteModal({ show: false, job: null });
  };

  // Handle job deletion
  const handleDeleteJob = async () => {
    const { job } = deleteModal;
    if (!job) return;

    setDeletingJobId(job.id);
    hideDeleteModal();

    try {
      await jobsAPI.deleteJobListing(job.id, token);
      // Remove the deleted job from the state
      setJobs(prevJobs => prevJobs.filter(j => j.id !== job.id));
      // Show success notification
      showNotification('success', 'Job deleted successfully!');
    } catch (error) {
      console.error('Error deleting job:', error);
      showNotification('error', 'Failed to delete job. Please try again.');
    } finally {
      setDeletingJobId(null);
    }
  };

  // Show notification
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    // Auto hide after 3 seconds
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 3000);
  };

  // Apply filters to jobs
  const filteredJobs = jobs.filter(job => {
    // Filter by category
    if (filters.category && filters.category !== '' && job.category !== parseInt(filters.category)) {
      return false;
    }
    
    // Filter by minimum salary
    if (filters.minSalary && job.salary_min && parseFloat(job.salary_min) < parseFloat(filters.minSalary)) {
      return false;
    }
    
    // Filter by maximum salary
    if (filters.maxSalary && job.salary_max && parseFloat(job.salary_max) > parseFloat(filters.maxSalary)) {
      return false;
    }
    
    // Filter by job type
    if (filters.jobType && filters.jobType !== '' && job.job_type !== filters.jobType) {
      return false;
    }
    
    // Filter by experience level
    if (filters.experienceLevel && filters.experienceLevel !== '' && job.experience_level !== filters.experienceLevel) {
      return false;
    }
    
    // Filter by remote
    if (filters.remote && filters.remote !== '') {
      const isRemote = filters.remote === 'true';
      if (job.remote !== isRemote) {
        return false;
      }
    }
    
    return true;
  });

  // Format date to relative time (e.g., "2 days ago")
  const formatRelativeDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
    } else {
      const months = Math.floor(diffDays / 30);
      return `${months} ${months === 1 ? 'month' : 'months'} ago`;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {managementMode ? 'Manage Job Postings' : 'Find Jobs'}
          </h1>
          {user && (
            <Link
              to="/jobs/create"
              className={`${
                managementMode ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-blue-600 hover:bg-blue-700'
              } text-white px-4 py-2 rounded-lg transition`}
            >
              {managementMode ? 'Create New Job' : 'Post a Job'}
            </Link>
          )}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-20">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Filters</h2>
              
              <div className="space-y-4">
                {/* Category Filter */}
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={filters.category}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {categories.map(category => (
                      <option key={category.id || category.name} value={category.id || category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Salary Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Salary Range (USD)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <input
                        type="number"
                        name="minSalary"
                        value={filters.minSalary}
                        onChange={handleFilterChange}
                        placeholder="Min"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        name="maxSalary"
                        value={filters.maxSalary}
                        onChange={handleFilterChange}
                        placeholder="Max"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Job Type Filter */}
                <div>
                  <label htmlFor="jobType" className="block text-sm font-medium text-gray-700 mb-1">
                    Job Type
                  </label>
                  <select
                    id="jobType"
                    name="jobType"
                    value={filters.jobType}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {jobTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                {/* Experience Level Filter */}
                <div>
                  <label htmlFor="experienceLevel" className="block text-sm font-medium text-gray-700 mb-1">
                    Experience Level
                  </label>
                  <select
                    id="experienceLevel"
                    name="experienceLevel"
                    value={filters.experienceLevel}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {experienceLevelOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                {/* Remote Filter */}
                <div>
                  <label htmlFor="remote" className="block text-sm font-medium text-gray-700 mb-1">
                    Location Type
                  </label>
                  <select
                    id="remote"
                    name="remote"
                    value={filters.remote}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {remoteOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                
                {/* Reset Filters */}
                <button
                  type="button"
                  onClick={() => setFilters({
                    category: '',
                    minSalary: '',
                    maxSalary: '',
                    jobType: '',
                    experienceLevel: '',
                    remote: ''
                  })}
                  className="w-full mt-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>
          
          {/* Job Listings */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="bg-white rounded-lg shadow-sm p-6 flex justify-center">
                <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            ) : error ? (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="bg-red-50 border-l-4 border-red-500 p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-6 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900">No jobs found</h3>
                <p className="mt-1 text-sm text-gray-500">Try adjusting your filters or check back later for new opportunities.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map(job => (
                  <div key={job.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <Link to={`/jobs/${job.id}`} className="text-xl font-semibold text-blue-600 hover:text-blue-800 transition">
                            {job.title}
                          </Link>
                          <div className="mt-1 flex items-center text-sm text-gray-500">
                            {!managementMode && job.employer_details && (
                              <>
                                <span>{job.employer_details.first_name} {job.employer_details.last_name}</span>
                                <span className="mx-2">•</span>
                              </>
                            )}
                            <span>{job.location}</span>
                            {job.remote && (
                              <>
                                <span className="mx-2">•</span>
                                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Remote</span>
                              </>
                            )}
                            <span className="mx-2">•</span>
                            <span>Posted {formatDate(job.created_at)}</span>
                            {managementMode && (
                              <>
                                <span className="mx-2">•</span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  job.status === 'published' ? 'bg-green-100 text-green-800' : 
                                  job.status === 'draft' ? 'bg-yellow-100 text-yellow-800' : 
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {job.status}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          {(job.salary_min || job.salary_max) && (
                            <div className="text-lg font-bold text-green-600">
                              {job.salary_min && job.salary_max 
                                ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
                                : job.salary_min 
                                  ? `$${job.salary_min.toLocaleString()}+`
                                  : `Up to $${job.salary_max.toLocaleString()}`
                              }
                            </div>
                          )}
                          <div className="text-sm text-gray-500 capitalize">
                            {job.job_type?.replace('_', ' ')} • {job.experience_level?.replace('_', ' ')} Level
                          </div>
                        </div>
                      </div>
                      
                      <p className="mt-3 text-gray-600 line-clamp-2">{job.description}</p>
                      
                      <div className="mt-4 flex flex-wrap gap-2">
                        {job.skills_required_details && job.skills_required_details.map(skill => (
                          <span key={skill.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {skill.name}
                          </span>
                        ))}
                      </div>
                      
                      <div className="mt-4 flex justify-between items-center text-sm text-gray-500">
                        <div className="flex items-center">
                          <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          Posted {formatDate(job.created_at)}
                        </div>
                        {job.application_deadline && (
                          <div className="flex items-center">
                            <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            Deadline: {formatDate(job.application_deadline)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="bg-gray-50 px-6 py-3 flex justify-between items-center">
                      <Link
                        to={`/jobs/${job.id}`}
                        className="text-blue-600 font-medium hover:text-blue-800 transition"
                      >
                        View Details
                      </Link>
                      
                      {managementMode && (
                        <div className="flex space-x-3">
                          <Link
                            to={`/jobs/${job.id}/applications`}
                            className="text-indigo-600 font-medium hover:text-indigo-800 transition"
                          >
                            View Applications ({job.applications_count || 0})
                          </Link>
                          <button
                            onClick={() => navigate(`/jobs/${job.id}/edit`)}
                            className="text-blue-600 font-medium hover:text-blue-800 transition"
                          >
                            Edit Job
                          </button>
                          <button
                            onClick={() => showDeleteModal(job)}
                            disabled={deletingJobId === job.id}
                            className="text-red-600 font-medium hover:text-red-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {deletingJobId === job.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z"></path>
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mt-2">Delete Job</h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500">
                  Are you sure you want to delete "<strong>{deleteModal.job?.title}</strong>"? This action cannot be undone.
                </p>
              </div>
              <div className="flex justify-center space-x-4 mt-4">
                <button
                  onClick={hideDeleteModal}
                  className="px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md shadow-sm hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteJob}
                  className="px-4 py-2 bg-red-600 text-white text-base font-medium rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {notification.show && (
        <div className="fixed top-4 right-4 z-50">
          <div className={`rounded-md p-4 shadow-lg ${
            notification.type === 'success' 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex">
              <div className="flex-shrink-0">
                {notification.type === 'success' ? (
                  <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="ml-3">
                <p className={`text-sm font-medium ${
                  notification.type === 'success' ? 'text-green-800' : 'text-red-800'
                }`}>
                  {notification.message}
                </p>
              </div>
              <div className="ml-auto pl-3">
                <div className="-mx-1.5 -my-1.5">
                  <button
                    onClick={() => setNotification({ show: false, type: '', message: '' })}
                    className={`inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      notification.type === 'success'
                        ? 'text-green-500 hover:bg-green-100 focus:ring-green-600'
                        : 'text-red-500 hover:bg-red-100 focus:ring-red-600'
                    }`}
                  >
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobsListPage;
