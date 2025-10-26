import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../utils/api';

// Create context
const AuthContext = createContext(null);

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for existing auth on mount and refresh profile data
  useEffect(() => {
    const loadStoredAuth = async () => {
      const storedUser = localStorage.getItem('nwayo_user');
      const storedToken = localStorage.getItem('nwayo_token');
      
      if (storedUser && storedToken) {
        try {
          // Set token and user from storage first
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setToken(storedToken);
          
          // Then refresh profile data to ensure it's up to date
          try {
            const profileResponse = await authAPI.getProfile(storedToken);
            
            // Update user with fresh profile data
            const refreshedUserData = {
              ...parsedUser,
              user_type: profileResponse.user_type,
              bio: profileResponse.bio,
              phone_number: profileResponse.phone_number,
              location: profileResponse.location,
              skills: profileResponse.skills || [],
              company_name: profileResponse.company_name,
              company_website: profileResponse.company_website,
              hourly_rate: profileResponse.hourly_rate,
              profile_picture: profileResponse.profile_picture,
            };
            
            setUser(refreshedUserData);
            localStorage.setItem('nwayo_user', JSON.stringify(refreshedUserData));
          } catch (profileErr) {
            console.error('Error refreshing profile data:', profileErr);
            // If we can't refresh the profile, continue with stored data
          }
        } catch (err) {
          console.error('Error parsing stored user:', err);
          // Clear invalid storage
          localStorage.removeItem('nwayo_user');
          localStorage.removeItem('nwayo_token');
        }
      }
      
      setLoading(false);
    };
    
    loadStoredAuth();
  }, []);

  // Login function
  const login = async (username, password) => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the authAPI to login
      const data = await authAPI.login(username, password);
      
      // Save token first to use for profile fetch
      const authToken = data.token;
      setToken(authToken);
      localStorage.setItem('nwayo_token', authToken);
      
      // Fetch complete profile data
      const profileResponse = await authAPI.getProfile(authToken);
      
      // Combine basic user data with profile data
      const completeUserData = {
        id: data.user_id,
        username: data.username,
        email: data.email,
        first_name: data.first_name,
        last_name: data.last_name,
        // Add profile fields we need
        user_type: profileResponse.user_type,
        bio: profileResponse.bio,
        phone_number: profileResponse.phone_number,
        location: profileResponse.location,
        skills: profileResponse.skills || [],
        company_name: profileResponse.company_name,
        company_website: profileResponse.company_website,
        hourly_rate: profileResponse.hourly_rate,
        profile_picture: profileResponse.profile_picture,
      };
      
      setUser(completeUserData);
      localStorage.setItem('nwayo_user', JSON.stringify(completeUserData));
      
      return { success: true, user_type: profileResponse.user_type };
    } catch (err) {
      console.error('Login error:', err);
      
      // Parse error message for better user experience
      let errorMessage = 'An error occurred during login. Please try again.';
      
      if (err.data) {
        // Handle specific error formats from backend
        if (err.data.non_field_errors) {
          // Check if it's the generic "Unable to log in" error
          if (err.data.non_field_errors[0]?.includes('Unable to log in')) {
            errorMessage = 'Invalid username or password. Please check your credentials and try again.';
          } else {
            errorMessage = err.data.non_field_errors[0];
          }
        } else if (err.data.detail) {
          errorMessage = err.data.detail;
        } else if (err.data.username) {
          errorMessage = `Username: ${err.data.username[0]}`;
        } else if (err.data.password) {
          errorMessage = `Password: ${err.data.password[0]}`;
        } else if (typeof err.data === 'string') {
          errorMessage = err.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      // Extract user_type from userData to use after registration
      const userType = userData.user_type;
      
      // Use the authAPI to register
      await authAPI.register(userData);
      
      // Login after successful registration
      const loginResult = await login(userData.username, userData.password);
      
      // If login was successful, update the profile with user_type
      if (loginResult.success) {
        try {
          // Update profile with user type
          const updateResult = await authAPI.updateProfile({ user_type: userType }, loginResult.token || token);
          
          // Update local user data with the new profile info
          const updatedUserData = {
            ...user,
            user_type: userType
          };
          setUser(updatedUserData);
          localStorage.setItem('nwayo_user', JSON.stringify(updatedUserData));
        } catch (profileErr) {
          console.error('Error updating profile after registration:', profileErr);
        }
      }
      
      return loginResult;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      if (token) {
        // Call the logout API endpoint
        await authAPI.logout(token);
      }
    } catch (err) {
      console.error('Error during logout:', err);
    } finally {
      // Clear local state regardless of API call success
      setUser(null);
      setToken(null);
      localStorage.removeItem('nwayo_user');
      localStorage.removeItem('nwayo_token');
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the authAPI to update profile
      const updatedProfile = await authAPI.updateProfile(profileData, token);
      
      // Merge updated profile with existing user data
      const mergedUserData = {
        ...user,
        ...updatedProfile,
        skills: updatedProfile.skills || user.skills || [],
      };
      
      // Update stored user data
      setUser(mergedUserData);
      localStorage.setItem('nwayo_user', JSON.stringify(mergedUserData));
      
      return { success: true, data: mergedUserData };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Check if user is authenticated
  const isAuthenticated = !!token && !!user;

  // Context value
  const value = {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook for using auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
