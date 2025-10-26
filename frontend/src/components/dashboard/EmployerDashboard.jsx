import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const EmployerDashboard = ({ profileData, dashboardData }) => {
  
  // Format date function (reused from DashboardPage)
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Status badge class function (reused from DashboardPage)
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Employer Welcome Banner */}
      <div className="bg-indigo-600 text-white rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Welcome back, {profileData?.first_name || 'Employer'}</h2>
            <p className="mt-1">Manage your job postings and find the right talent</p>
          </div>
          <div className="mt-4 md:mt-0">
            <Link
              to="/jobs/create"
              className="inline-block bg-white text-indigo-600 font-medium px-4 py-2 rounded-md shadow-sm hover:bg-indigo-50 transition"
            >
              Post a Job
            </Link>
          </div>
        </div>
      </div>
      
      {/* Jobs Overview */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">My Job Postings</h3>
          <Link to="/jobs/create" className="text-sm text-indigo-600 hover:text-indigo-800">
            Create New Job
          </Link>
        </div>
        
        {dashboardData.postedJobs?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Posted On</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applications</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData.postedJobs.map(job => (
                  <tr key={job.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{job.title}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{formatDate(job.created_at)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(job.status)}`}>
                        {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{job.applications_count || 0}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link to={`/jobs/${job.id}`} className="text-indigo-600 hover:text-indigo-900 mr-4">
                        View
                      </Link>
                      <Link to={`/dashboard?tab=applications`} className="text-indigo-600 hover:text-indigo-900">
                        Applications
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
            <p className="mt-2 text-gray-500">You haven't posted any jobs yet.</p>
            <Link to="/jobs/create" className="mt-3 inline-block text-indigo-600 hover:text-indigo-800">
              Post Your First Job
            </Link>
          </div>
        )}
      </div>
      
      {/* Recent Applications */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Applications</h3>
        
        {dashboardData.recentApplications?.length > 0 ? (
          <div className="space-y-4">
            {dashboardData.recentApplications.map(application => (
              <div key={application.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {application.applicant_details?.first_name} {application.applicant_details?.last_name}
                    </h4>
                    <p className="text-sm text-gray-500">Applied for: {application.job_details?.title}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(application.created_at)}</p>
                  </div>
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(application.status)}`}>
                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                  </span>
                </div>
                <div className="mt-3 flex justify-end space-x-2">
                  <Link 
                    to={`/job-seekers/${application.applicant_details?.id || application.applicant}`}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1.5 rounded transition"
                  >
                    View Profile
                  </Link>
                  <Link 
                    to={`/jobs/${application.job_details?.id || application.job}/applications`}
                    className="text-xs bg-indigo-100 hover:bg-indigo-200 text-indigo-800 px-3 py-1.5 rounded transition"
                  >
                    Review Application
                  </Link>
                </div>
              </div>
            ))}
            
            <div className="text-center mt-4">
              <Link to="/dashboard?tab=applications" className="text-indigo-600 hover:text-indigo-800 text-sm">
                View All Applications →
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-gray-500">No applications yet.</p>
            <p className="text-sm text-gray-400">Applications will appear here once candidates apply to your jobs.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerDashboard;