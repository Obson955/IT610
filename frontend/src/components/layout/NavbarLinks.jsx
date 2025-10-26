import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { isJobSeeker } from '../../utils/roleHelpers';

const NavbarLinks = () => {
  const { user } = useAuth();
  const userIsJobSeeker = isJobSeeker(user);
  
  const activeClassName = "text-blue-600 border-b-2 border-blue-600";
  const defaultClassName = "text-gray-600 hover:text-blue-600";
  
  return (
    <nav>
      <ul className="flex space-x-6">
        {/* Common Links for Both Roles */}
        <li>
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => 
              isActive ? activeClassName : defaultClassName
            }
          >
            Dashboard
          </NavLink>
        </li>

        {/* Job Seeker Links */}
        {userIsJobSeeker && (
          <>
            <li>
              <NavLink 
                to="/search" 
                className={({ isActive }) => 
                  isActive ? activeClassName : defaultClassName
                }
              >
                Find Jobs
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/applications" 
                className={({ isActive }) => 
                  isActive ? activeClassName : defaultClassName
                }
              >
                My Applications
              </NavLink>
            </li>
          </>
        )}

        {/* Employer Links */}
        {!userIsJobSeeker && (
          <>
            <li>
              <NavLink 
                to="/jobs/create" 
                className={({ isActive }) => 
                  isActive ? activeClassName : defaultClassName
                }
              >
                Post Job
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/jobs/manage" 
                className={({ isActive }) => 
                  isActive ? activeClassName : defaultClassName
                }
              >
                Manage Jobs
              </NavLink>
            </li>
          </>
        )}
        
        {/* Common Links for Both Roles */}
        <li>
          <span 
            className="text-gray-400 hover:text-gray-500 px-3 py-2 text-sm font-medium cursor-not-allowed inline-flex items-center"
            title="Coming Soon"
          >
            Messages
            <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded">
              Coming Soon
            </span>
          </span>
        </li>
      </ul>
    </nav>
  );
};

export default NavbarLinks;