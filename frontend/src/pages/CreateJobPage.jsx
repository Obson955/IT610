import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { jobsAPI, authAPI } from '../utils/api';

const CreateJobPage = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    responsibilities: '',
    category: '',
    job_type: 'full_time',
    experience_level: 'mid',
    experience_years_min: 0,
    experience_years_max: 5,
    salary_min: '',
    salary_max: '',
    application_deadline: '',
    location: 'Remote',
    remote: true,
    skills_required: [],
    status: 'published'
  });

  // Available categories and skills
  const [categories, setCategories] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);

  // Job type options
  const jobTypeOptions = [
    { value: 'full_time', label: 'Full Time' },
    { value: 'part_time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'freelance', label: 'Freelance' },
    { value: 'internship', label: 'Internship' }
  ];

  // Experience level options
  const experienceLevelOptions = [
    { value: 'entry', label: 'Entry Level' },
    { value: 'mid', label: 'Mid Level' },
    { value: 'senior', label: 'Senior Level' },
    { value: 'expert', label: 'Expert Level' }
  ];

  // Load categories and skills on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load categories
        const categoriesResponse = await jobsAPI.getCategories(token);
        
        // Handle both paginated and non-paginated responses
        const categoriesData = categoriesResponse.results || categoriesResponse;
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
        
        // Load skills
        const skillsResponse = await authAPI.getSkills(token);
        
        // Handle both paginated and non-paginated responses
        const skillsData = skillsResponse.results || skillsResponse;
        setAvailableSkills(Array.isArray(skillsData) ? skillsData : []);
      } catch (error) {
        console.error('Error loading form data:', error);
        // Ensure arrays remain arrays even on error
        setCategories([]);
        setAvailableSkills([]);
      }
    };
    
    // Only load data if we have a token
    if (token) {
      loadData();
    }
  }, [token]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle skill selection
  const handleSkillToggle = (skillId) => {
    setFormData(prev => {
      const updatedSkills = prev.skills_required.includes(skillId)
        ? prev.skills_required.filter(s => s !== skillId)
        : [...prev.skills_required, skillId];
      
      return {
        ...prev,
        skills_required: updatedSkills
      };
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.title.trim()) {
      setError('Job title is required');
      return;
    }
    
    if (!formData.description.trim()) {
      setError('Job description is required');
      return;
    }
    
    if (!formData.requirements.trim()) {
      setError('Job requirements are required');
      return;
    }
    
    if (!formData.category) {
      setError('Please select a category');
      return;
    }
    
    if (!formData.application_deadline) {
      setError('Please set an application deadline');
      return;
    }
    
    if (formData.skills_required.length === 0) {
      setError('Please add at least one required skill');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Prepare data for API
      const jobData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        requirements: formData.requirements.trim(),
        responsibilities: formData.responsibilities.trim(),
        category: formData.category,
        job_type: formData.job_type,
        experience_level: formData.experience_level,
        experience_years_min: parseInt(formData.experience_years_min) || 0,
        experience_years_max: parseInt(formData.experience_years_max) || 5,
        salary_min: formData.salary_min ? parseFloat(formData.salary_min) : null,
        salary_max: formData.salary_max ? parseFloat(formData.salary_max) : null,
        application_deadline: formData.application_deadline,
        location: formData.location.trim(),
        remote: formData.remote,
        skills_required: formData.skills_required,
        status: formData.status
      };
      
      console.log('Submitting job:', jobData);
      
      // Call the API to create the job
      const createdJob = await jobsAPI.createJobListing(jobData, token);
      
      console.log('Job created successfully:', createdJob);
      
      setSuccess(true);
      setIsSubmitting(false);
      
      // Redirect to the created job after a short delay
      setTimeout(() => {
        navigate(`/jobs/${createdJob.id}`);
      }, 2000);
      
    } catch (err) {
      console.error('Error creating job:', err);
      setError(err.message || 'Failed to create job. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Post a New Job</h1>
          
          {success ? (
            <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">Your job has been posted successfully! Redirecting...</p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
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
              )}
              
              {/* Job Title */}
              <div className="mb-6">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Senior React Developer"
                />
              </div>
              
              {/* Job Description */}
              <div className="mb-6">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Job Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="4"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe the job overview and what the role entails..."
                ></textarea>
              </div>
              
              {/* Requirements */}
              <div className="mb-6">
                <label htmlFor="requirements" className="block text-sm font-medium text-gray-700 mb-1">
                  Requirements *
                </label>
                <textarea
                  id="requirements"
                  name="requirements"
                  rows="4"
                  value={formData.requirements}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="List the required qualifications, experience, and skills..."
                ></textarea>
              </div>
              
              {/* Responsibilities */}
              <div className="mb-6">
                <label htmlFor="responsibilities" className="block text-sm font-medium text-gray-700 mb-1">
                  Responsibilities
                </label>
                <textarea
                  id="responsibilities"
                  name="responsibilities"
                  rows="4"
                  value={formData.responsibilities}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe key responsibilities and duties..."
                ></textarea>
              </div>
              
              {/* Category */}
              <div className="mb-6">
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a category</option>
                  {Array.isArray(categories) && categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
              
              {/* Job Type */}
              <div className="mb-6">
                <label htmlFor="job_type" className="block text-sm font-medium text-gray-700 mb-1">
                  Job Type *
                </label>
                <select
                  id="job_type"
                  name="job_type"
                  value={formData.job_type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  {jobTypeOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
              
              {/* Experience Level */}
              <div className="mb-6">
                <label htmlFor="experience_level" className="block text-sm font-medium text-gray-700 mb-1">
                  Experience Level *
                </label>
                <select
                  id="experience_level"
                  name="experience_level"
                  value={formData.experience_level}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  {experienceLevelOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
              
              {/* Experience Years */}
              <div className="mb-6 grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="experience_years_min" className="block text-sm font-medium text-gray-700 mb-1">
                    Min Years Experience
                  </label>
                  <input
                    type="number"
                    id="experience_years_min"
                    name="experience_years_min"
                    value={formData.experience_years_min}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                  />
                </div>
                <div>
                  <label htmlFor="experience_years_max" className="block text-sm font-medium text-gray-700 mb-1">
                    Max Years Experience
                  </label>
                  <input
                    type="number"
                    id="experience_years_max"
                    name="experience_years_max"
                    value={formData.experience_years_max}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                  />
                </div>
              </div>
              
              {/* Salary Range */}
              <div className="mb-6 grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="salary_min" className="block text-sm font-medium text-gray-700 mb-1">
                    Min Salary (USD)
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      id="salary_min"
                      name="salary_min"
                      value={formData.salary_min}
                      onChange={handleChange}
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="50000"
                      min="0"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="salary_max" className="block text-sm font-medium text-gray-700 mb-1">
                    Max Salary (USD)
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      id="salary_max"
                      name="salary_max"
                      value={formData.salary_max}
                      onChange={handleChange}
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="80000"
                      min="0"
                    />
                  </div>
                </div>
              </div>
              
              {/* Application Deadline */}
              <div className="mb-6">
                <label htmlFor="application_deadline" className="block text-sm font-medium text-gray-700 mb-1">
                  Application Deadline *
                </label>
                <input
                  type="date"
                  id="application_deadline"
                  name="application_deadline"
                  value={formData.application_deadline}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              {/* Location */}
              <div className="mb-6">
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., New York, NY"
                />
              </div>
              
              {/* Remote Work */}
              <div className="mb-6">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="remote"
                    name="remote"
                    checked={formData.remote}
                    onChange={(e) => setFormData(prev => ({ ...prev, remote: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="remote" className="ml-2 block text-sm text-gray-900">
                    Remote work available
                  </label>
                </div>
              </div>
              
              {/* Skills */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Required Skills *
                </label>
                
                <div className="mb-3">
                  <p className="text-sm text-gray-500 mb-2">Select from available skills: (Available: {availableSkills.length})</p>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md p-3">
                    {Array.isArray(availableSkills) && availableSkills.length > 0 ? (
                      availableSkills.map(skill => (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => handleSkillToggle(skill.id)}
                          className={`text-sm px-3 py-1 rounded-full transition-colors ${
                            formData.skills_required.includes(skill.id)
                              ? 'bg-blue-100 text-blue-800 border border-blue-300'
                              : 'bg-gray-100 text-gray-800 border border-gray-300 hover:bg-gray-200'
                          }`}
                        >
                          {skill.name}
                        </button>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">
                        {Array.isArray(availableSkills) ? 'No skills available' : 'Loading skills...'}
                      </p>
                    )}
                  </div>
                </div>
                
                {formData.skills_required.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-500 mb-2">Selected skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(availableSkills) && formData.skills_required.map(skillId => {
                        const skill = availableSkills.find(s => s.id === skillId);
                        return skill ? (
                          <div
                            key={skillId}
                            className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full flex items-center"
                          >
                            {skill.name}
                            <button
                              type="button"
                              onClick={() => handleSkillToggle(skillId)}
                              className="ml-1 text-blue-600 hover:text-blue-800 focus:outline-none"
                            >
                              &times;
                            </button>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`bg-blue-600 text-white font-medium px-6 py-2 rounded-lg ${
                    isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700'
                  } transition`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Posting Job...
                    </div>
                  ) : 'Post Job'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateJobPage;
