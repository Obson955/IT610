import React from 'react';
import { Navigate } from 'react-router-dom';
import { isJobSeeker, isEmployer, getActiveRole } from './roleHelpers';

/**
 * Role-based route protection component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - The protected route component
 * @param {Array<string>} props.allowedRoles - List of allowed roles ('job_seeker', 'employer')
 * @param {Object} props.user - User object from AuthContext
 * @param {string} props.redirectTo - Redirect path if user doesn't have permission
 * @returns {React.ReactElement} - The protected component or redirect
 */
const RoleProtectedRoute = ({ children, allowedRoles, user, redirectTo = '/dashboard' }) => {
  // Get the active role using our helper
  const activeRole = getActiveRole(user);
  
  // Check if the active role is in the allowed roles list
  const hasPermission = allowedRoles.includes(activeRole);
  
  // If user has the right role, show the route, otherwise redirect
  return hasPermission ? children : <Navigate to={redirectTo} />;
};

/**
 * Check if a route is accessible to a user based on their role
 * @param {string} route - Route path to check
 * @param {Object} user - User object from AuthContext
 * @returns {boolean} - Whether the user has access to the route
 */
const canAccessRoute = (route, user) => {
  // Get active role
  const activeRole = getActiveRole(user);
  
  // Define route permissions
  const routePermissions = {
    // Job Seeker routes
    '/applications': ['job_seeker'],
    '/job-alerts': ['job_seeker'],
    
    // Employer routes
    '/jobs/create': ['employer'],
    '/jobs/manage': ['employer'],
    
    // Common routes - accessible to both roles
    '/dashboard': ['job_seeker', 'employer'],
    '/messaging': ['job_seeker', 'employer'],
    '/profile': ['job_seeker', 'employer'],
    '/settings': ['job_seeker', 'employer'],
  };
  
  // Check if the route has specific permissions
  if (routePermissions[route]) {
    return routePermissions[route].includes(activeRole);
  }
  
  // For nested routes, check if parent route is accessible
  const parentRoutes = Object.keys(routePermissions)
    .filter(r => route.startsWith(r) && r !== '/')
    .sort((a, b) => b.length - a.length); // Sort by length desc to get the most specific match
  
  if (parentRoutes.length > 0) {
    return routePermissions[parentRoutes[0]].includes(activeRole);
  }
  
  // Default to accessible if not specified
  return true;
};

export { RoleProtectedRoute, canAccessRoute };