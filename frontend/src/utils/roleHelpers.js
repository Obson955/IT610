/**
 * Helper functions for role-based authentication and routing
 */

// Check if the user needs to select a role (user_type is 'both' and no role is selected)
export const needsRoleSelection = (user) => {
  if (!user) return false;
  
  // If user type is 'both' and no active role is selected in session storage
  if (user.user_type === 'both' && !sessionStorage.getItem('nwayo_active_role')) {
    return true;
  }
  
  return false;
};

// Get the active role for a user
export const getActiveRole = (user) => {
  if (!user) return null;
  
  // If user is not 'both' type, return their user_type
  if (user.user_type !== 'both') {
    return user.user_type;
  }
  
  // If user is 'both', check if they have selected a role in session storage
  const selectedRole = sessionStorage.getItem('nwayo_active_role');
  if (selectedRole && (selectedRole === 'job_seeker' || selectedRole === 'employer')) {
    return selectedRole;
  }
  
  // Default to job_seeker if no valid role selected
  sessionStorage.setItem('nwayo_active_role', 'job_seeker');
  return 'job_seeker';
};

// Check if a user is a job seeker based on user_type or selected role
export const isJobSeeker = (user) => {
  if (!user) return false;
  
  if (user.user_type === 'both') {
    // Check selected role for 'both' users
    const selectedRole = sessionStorage.getItem('nwayo_active_role');
    return selectedRole === 'job_seeker';
  }
  
  return user.user_type === 'job_seeker';
};

// Check if a user is an employer based on user_type or selected role
export const isEmployer = (user) => {
  if (!user) return false;
  
  if (user.user_type === 'both') {
    // Check selected role for 'both' users
    const selectedRole = sessionStorage.getItem('nwayo_active_role');
    return selectedRole === 'employer';
  }
  
  return user.user_type === 'employer';
};

// Function to switch roles for 'both' type users
export const switchRole = (newRole) => {
  if (newRole !== 'job_seeker' && newRole !== 'employer') return false;
  
  sessionStorage.setItem('nwayo_active_role', newRole);
  return true;
};

export default {
  needsRoleSelection,
  getActiveRole,
  isJobSeeker,
  isEmployer,
  switchRole
};