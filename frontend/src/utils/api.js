/**
 * api.js
 * 
 * Utility functions for making API requests to the Nwayo backend.
 * Handles authentication, error handling, and provides methods for
 * common API operations.
 */

// Base API URL - in production, this would be configured based on environment
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '' 
  : 'http://127.0.0.1:8000';

/**
 * Make an authenticated API request
 * 
 * @param {string} endpoint - API endpoint (without the base URL)
 * @param {Object} options - Fetch options (method, headers, body, etc.)
 * @param {string} token - Authentication token
 * @returns {Promise} - Promise that resolves to the API response
 */
export const apiRequest = async (endpoint, options = {}, token = null) => {
  // Prepare headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add authentication token if provided
  if (token) {
    headers['Authorization'] = `Token ${token}`;
  }

  // Prepare request options
  const requestOptions = {
    ...options,
    headers,
    credentials: 'include', // Include cookies in cross-origin requests
  };

  // Make the request
  try {
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    console.log('Making API request to:', fullUrl, requestOptions);
    
    const response = await fetch(fullUrl, requestOptions);
    
    // Handle different response types
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      
      // If the response is not ok, throw an error with the response data
      if (!response.ok) {
        console.error('API error response:', data);
        const errorMessage = data.detail || 
                           (typeof data === 'string' ? data : JSON.stringify(data)) || 
                           'API request failed';
        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }
      
      return data;
    } else {
      // For non-JSON responses
      const text = await response.text();
      
      if (!response.ok) {
        console.error('API error response (text):', text);
        const error = new Error(text || 'API request failed');
        error.status = response.status;
        throw error;
      }
      
      return text;
    }
  } catch (error) {
    // Add request details to the error
    console.error('API request error:', error);
    error.endpoint = endpoint;
    error.requestOptions = { ...requestOptions, headers: { ...headers } };
    
    // Remove sensitive information like tokens
    if (error.requestOptions.headers.Authorization) {
      error.requestOptions.headers.Authorization = '[REDACTED]';
    }
    
    throw error;
  }
};

/**
 * Authentication API
 */
export const authAPI = {
  /**
   * Login a user
   * 
   * @param {string} username - User's username
   * @param {string} password - User's password
   * @returns {Promise} - Promise that resolves to the login response
   */
  login: (username, password) => {
    return apiRequest('/api/accounts/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },
  
  /**
   * Register a new user
   * 
   * @param {Object} userData - User registration data
   * @returns {Promise} - Promise that resolves to the registration response
   */
  register: (userData) => {
    return apiRequest('/api/accounts/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
  
  /**
   * Get the current user's profile
   * 
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the user profile
   */
  getProfile: (token) => {
    return apiRequest('/api/accounts/profile/', {
      method: 'GET',
    }, token);
  },
  
  /**
   * Update the current user's profile
   * 
   * @param {Object|FormData} profileData - Updated profile data (can be FormData for file uploads)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the updated profile
   */
  updateProfile: (profileData, token) => {
    // Send as JSON
    return apiRequest('/api/accounts/profile/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }, token);
  },
  
  /**
   * Change user password
   * 
   * @param {Object} passwordData - Object containing old_password, new_password, new_password2
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the change password response
   */
  changePassword: (passwordData, token) => {
    return apiRequest('/api/accounts/change-password/', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    }, token);
  },
  
  /**
   * Logout the current user
   * 
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the logout response
   */
  logout: (token) => {
    return apiRequest('/api/accounts/logout/', {
      method: 'POST',
    }, token);
  },
  
  /**
   * Get user profile by username
   * 
   * @param {string} username - Username to fetch profile for
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the user profile
   */
  getUserProfile: (username, token) => {
    return apiRequest(`/api/accounts/profile/${username}/`, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get all skills
   * 
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of skills
   */
  getSkills: (token) => {
    return apiRequest('/api/accounts/skills/?all=true', {
      method: 'GET',
    }, token);
  },
  
  /**
   * Add a skill to user profile
   * 
   * @param {Object} skillData - Skill data (name)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the added skill
   */
  addSkill: (skillData, token) => {
    return apiRequest('/api/accounts/skills/', {
      method: 'POST',
      body: JSON.stringify(skillData),
    }, token);
  },
};

/**
 * Messaging API
 */
export const messagingAPI = {
  /**
   * Get all conversations for the current user
   * 
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of conversations
   */
  getConversations: (token) => {
    return apiRequest('/api/messaging/conversations/', {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get a specific conversation by ID
   * 
   * @param {number} conversationId - Conversation ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the conversation details
   */
  getConversation: (conversationId, token) => {
    return apiRequest(`/api/messaging/conversations/${conversationId}/`, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Create a new conversation
   * 
   * @param {Array} participants - Array of participant user IDs
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the new conversation
   */
  createConversation: (participants, token) => {
    return apiRequest('/api/messaging/conversations/', {
      method: 'POST',
      body: JSON.stringify({ participants }),
    }, token);
  },
  
  /**
   * Get messages for a conversation
   * 
   * @param {number} conversationId - Conversation ID
   * @param {Object} params - Query parameters (page, page_size, etc.)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of messages
   */
  getMessages: (conversationId, params = {}, token) => {
    // Convert params object to URL query string
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const url = `/api/messaging/messages/?conversation=${conversationId}${queryString ? `&${queryString}` : ''}`;
    
    return apiRequest(url, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Send a message in a conversation
   * 
   * @param {number} conversationId - Conversation ID
   * @param {string} content - Message content
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the new message
   */
  sendMessage: (conversationId, content, token) => {
    return apiRequest('/api/messaging/messages/', {
      method: 'POST',
      body: JSON.stringify({
        conversation: conversationId,
        content: content,
      }),
    }, token);
  },
  
  /**
   * Mark a message as read
   * 
   * @param {number} messageId - Message ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the updated message
   */
  markMessageAsRead: (messageId, token) => {
    return apiRequest(`/api/messaging/messages/${messageId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ is_read: true }),
    }, token);
  },
  
  /**
   * Search for users to start a conversation with
   * 
   * @param {string} query - Search query
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of users
   */
  searchUsers: (query, token) => {
    return apiRequest(`/api/users/search/?q=${encodeURIComponent(query)}`, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get unread notification count
   * 
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the unread notification count
   */
  getUnreadNotificationCount: (token) => {
    return apiRequest('/api/messaging/notifications/unread-count/', {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get notifications
   * 
   * @param {Object} params - Query parameters (page, page_size, etc.)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of notifications
   */
  getNotifications: (params = {}, token) => {
    // Convert params object to URL query string
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const url = `/api/messaging/notifications/${queryString ? `?${queryString}` : ''}`;
    
    return apiRequest(url, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Mark a notification as read
   * 
   * @param {number} notificationId - Notification ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the updated notification
   */
  markNotificationAsRead: (notificationId, token) => {
    return apiRequest(`/api/messaging/notifications/${notificationId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ is_read: true }),
    }, token);
  },
};

/**
 * Notifications API
 */
export const notificationsAPI = {
  /**
   * Get all notifications for the current user
   * 
   * @param {Object} params - Query parameters (page, page_size, etc.)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of notifications
   */
  getNotifications: (params = {}, token) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/api/notifications/?${queryString}`, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get unread notification count
   * 
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the unread notification count
   */
  getUnreadCount: (token) => {
    return apiRequest('/api/notifications/unread-count/', {
      method: 'GET',
    }, token);
  },
  
  /**
   * Mark a notification as read
   * 
   * @param {number} notificationId - Notification ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the updated notification
   */
  markAsRead: (notificationId, token) => {
    return apiRequest(`/api/notifications/${notificationId}/read/`, {
      method: 'POST',
    }, token);
  },
  
  /**
   * Mark all notifications as read
   * 
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the operation result
   */
  markAllAsRead: (token) => {
    return apiRequest('/api/notifications/mark-all-read/', {
      method: 'POST',
    }, token);
  },
  
  /**
   * Update notification preferences
   * 
   * @param {Object} preferences - Notification preferences
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the updated preferences
   */
  updatePreferences: (preferences, token) => {
    return apiRequest('/api/notifications/preferences/', {
      method: 'PATCH',
      body: JSON.stringify(preferences),
    }, token);
  },
};

/**
 * Jobs API
 */
export const jobsAPI = {
  /**
   * Get all job categories
   * 
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of job categories
   */
  getCategories: (token) => {
    return apiRequest('/api/jobs/categories/', {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get all job listings
   * 
   * @param {Object} params - Query parameters (status, own, etc.)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of job listings
   */
  getJobListings: (params = {}, token) => {
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const url = `/api/jobs/listings/${queryString ? `?${queryString}` : ''}`;
    
    return apiRequest(url, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get a specific job listing
   * 
   * @param {number} jobId - Job ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the job details
   */
  getJobListing: (jobId, token) => {
    return apiRequest(`/api/jobs/listings/${jobId}/`, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Create a new job listing
   * 
   * @param {Object} jobData - Job listing data
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the created job
   */
  createJobListing: (jobData, token) => {
    return apiRequest('/api/jobs/listings/', {
      method: 'POST',
      body: JSON.stringify(jobData),
    }, token);
  },
  
  /**
   * Update a job listing
   * 
   * @param {number} jobId - Job ID
   * @param {Object} jobData - Updated job data
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the updated job
   */
  updateJobListing: (jobId, jobData, token) => {
    return apiRequest(`/api/jobs/listings/${jobId}/`, {
      method: 'PUT',
      body: JSON.stringify(jobData),
    }, token);
  },
  
  /**
   * Delete a job listing
   * 
   * @param {number} jobId - Job ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the deletion result
   */
  deleteJobListing: (jobId, token) => {
    return apiRequest(`/api/jobs/listings/${jobId}/`, {
      method: 'DELETE',
    }, token);
  },
  
  /**
   * Get user's own job listings
   * 
   * @param {Object} params - Query parameters
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the user's job listings
   */
  getMyJobListings: (params = {}, token) => {
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const url = `/api/jobs/my-listings/${queryString ? `?${queryString}` : ''}`;
    
    return apiRequest(url, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Apply to a job
   * 
   * @param {number} jobId - ID of the job to apply to
   * @param {Object|FormData} applicationData - Application details (cover letter, resume, etc.)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the application result
   */
  applyToJob: (jobId, applicationData, token) => {
    // Check if applicationData is FormData (for file uploads)
    const isFormData = applicationData instanceof FormData;
    
    const options = {
      method: 'POST',
      body: isFormData ? applicationData : JSON.stringify(applicationData),
    };
    
    // Don't set Content-Type for FormData (browser will set it with boundary)
    if (isFormData) {
      return fetch(`${API_BASE_URL}/api/jobs/listings/${jobId}/apply/`, {
        ...options,
        headers: {
          'Authorization': `Token ${token}`,
        },
      }).then(async response => {
        const contentType = response.headers.get('content-type');
        let data;
        
        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        } else {
          data = await response.text();
        }
        
        if (!response.ok) {
          const error = new Error('API request failed');
          error.status = response.status;
          error.data = data;
          throw error;
        }
        
        return data;
      });
    }
    
    return apiRequest(`/api/jobs/listings/${jobId}/apply/`, options, token);
  },
  
  /**
   * Get job applications
   * 
   * @param {Object} params - Query parameters (status, job_id, etc.)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of applications
   */
  getJobApplications: (params = {}, token) => {
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const url = `/api/jobs/applications/${queryString ? `?${queryString}` : ''}`;
    
    return apiRequest(url, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get user's job applications
   * 
   * @param {Object} params - Query parameters
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the user's applications
   */
  getMyJobApplications: (params = {}, token) => {
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const url = `/api/jobs/my-applications/${queryString ? `?${queryString}` : ''}`;
    
    return apiRequest(url, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Update job application status
   * 
   * @param {number} applicationId - Application ID
   * @param {Object} statusData - Status update data
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the updated application
   */
  updateApplicationStatus: (applicationId, statusData, token) => {
    return apiRequest(`/api/jobs/applications/${applicationId}/update-status/`, {
      method: 'PATCH',
      body: JSON.stringify(statusData),
    }, token);
  },
  
  /**
   * Search jobs
   * 
   * @param {Object} searchData - Search parameters
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the search results
   */
  searchJobs: (searchData, token) => {
    return apiRequest('/api/jobs/search/', {
      method: 'POST',
      body: JSON.stringify(searchData),
    }, token);
  },
  
  /**
   * Save a job
   * 
   * @param {number} jobId - Job ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the save result
   */
  saveJob: (jobId, token) => {
    return apiRequest(`/api/jobs/listings/${jobId}/save_job/`, {
      method: 'POST',
    }, token);
  },
  
  /**
   * Unsave a job
   * 
   * @param {number} jobId - Job ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the unsave result
   */
  unsaveJob: (jobId, token) => {
    return apiRequest(`/api/jobs/listings/${jobId}/unsave_job/`, {
      method: 'POST',
    }, token);
  },
  
  /**
   * Get saved jobs
   * 
   * @param {Object} params - Query parameters
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the saved jobs
   */
  getSavedJobs: (params = {}, token) => {
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const url = `/api/jobs/saved/${queryString ? `?${queryString}` : ''}`;
    
    return apiRequest(url, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Get cities
   * 
   * @param {Object} params - Query parameters (search, etc.)
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of cities
   */
  getCities: (params = {}, token) => {
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const url = `/api/jobs/cities/${queryString ? `?${queryString}` : ''}`;
    
    return apiRequest(url, {
      method: 'GET',
    }, token);
  },
};

/**
 * User API
 */
export const userAPI = {
  /**
   * Get user details by ID
   * 
   * @param {number} userId - User ID
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the user details
   */
  getUserDetails: (userId, token) => {
    return apiRequest(`/api/users/${userId}/`, {
      method: 'GET',
    }, token);
  },
  
  /**
   * Search for users
   * 
   * @param {string} query - Search query
   * @param {string} token - Authentication token
   * @returns {Promise} - Promise that resolves to the list of users
   */
  searchUsers: (query, token) => {
    return apiRequest(`/api/users/search/?q=${encodeURIComponent(query)}`, {
      method: 'GET',
    }, token);
  },
};

// Export a default object with all APIs
export default {
  auth: authAPI,
  messaging: messagingAPI,
  notifications: notificationsAPI,
  jobs: jobsAPI,
  user: userAPI,
};
