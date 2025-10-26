import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { jobsAPI } from '../utils/api';

const JobApplicationsPage = () => {
  const { jobId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [statusNotes, setStatusNotes] = useState('');

  // Application status options
  const statusOptions = [
    { value: 'applied', label: 'Applied', color: 'bg-blue-100 text-blue-800' },
    { value: 'reviewed', label: 'Reviewed', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'interviewed', label: 'Interviewed', color: 'bg-purple-100 text-purple-800' },
    { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' },
    { value: 'hired', label: 'Hired', color: 'bg-green-100 text-green-800' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch job details
        const jobData = await jobsAPI.getJobListing(jobId, token);
        setJob(jobData);

        // Fetch applications for this job
        const applicationsData = await jobsAPI.getJobApplications({ job_id: jobId }, token);
        console.log('Applications data:', applicationsData);
        
        // Handle both paginated and non-paginated responses
        const apps = applicationsData.results || applicationsData || [];
        setApplications(apps);
        
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching applications:', err);
        setError('Failed to load applications. Please try again.');
        setIsLoading(false);
      }
    };

    fetchData();
  }, [jobId, token]);

  const handleStatusUpdate = async (applicationId, newStatus, notes = '') => {
    setIsUpdatingStatus(true);
    try {
      const statusData = {
        status: newStatus,
        notes: notes
      };

      await jobsAPI.updateApplicationStatus(applicationId, statusData, token);
      
      // Update the local state
      setApplications(applications.map(app => 
        app.id === applicationId 
          ? { ...app, status: newStatus, notes: notes }
          : app
      ));

      // Close the modals
      setShowStatusModal(false);
      setSelectedApplication(null);
      setStatusNotes('');
      
      setIsUpdatingStatus(false);
    } catch (err) {
      console.error('Error updating application status:', err);
      alert('Failed to update application status. Please try again.');
      setIsUpdatingStatus(false);
    }
  };

  const openStatusModal = (status) => {
    setSelectedStatus(status);
    setShowStatusModal(true);
  };

  const closeStatusModal = () => {
    setShowStatusModal(false);
    setSelectedStatus('');
    setStatusNotes('');
  };

  const confirmStatusUpdate = () => {
    if (selectedApplication && selectedStatus) {
      handleStatusUpdate(selectedApplication.id, selectedStatus, statusNotes);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeColor = (status) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option ? option.color : 'bg-gray-100 text-gray-800';
  };

  const filteredApplications = statusFilter === 'all' 
    ? applications 
    : applications.filter(app => app.status === statusFilter);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 border-l-4 border-red-500 p-4">
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Link to="/jobs" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
            ← Back to My Jobs
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{job?.title}</h1>
          <p className="text-gray-600 mt-1">
            {applications.length} {applications.length === 1 ? 'application' : 'applications'} received
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                statusFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All ({applications.length})
            </button>
            {statusOptions.map(option => {
              const count = applications.filter(app => app.status === option.value).length;
              return (
                <button
                  key={option.value}
                  onClick={() => setStatusFilter(option.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    statusFilter === option.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No applications</h3>
            <p className="mt-1 text-sm text-gray-500">
              {statusFilter === 'all' 
                ? 'No applications have been received for this job yet.'
                : `No applications with status "${statusOptions.find(o => o.value === statusFilter)?.label}".`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map(application => (
              <div key={application.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
                        {application.applicant_details?.first_name?.charAt(0) || 'A'}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {application.applicant_details?.first_name} {application.applicant_details?.last_name}
                        </h3>
                        <p className="text-sm text-gray-600">{application.applicant_details?.email}</p>
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <p className="text-sm text-gray-500 mb-1">Applied on: {formatDate(application.created_at)}</p>
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(application.status)}`}>
                          {statusOptions.find(opt => opt.value === application.status)?.label || application.status}
                        </span>
                        {application.match_score && (
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Match: {parseFloat(application.match_score).toFixed(0)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setSelectedApplication(application)}
                    className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Application Details Modal */}
        {selectedApplication && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-full max-w-3xl shadow-lg rounded-lg bg-white mb-10">
              <div className="mt-3">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {selectedApplication.applicant_details?.first_name} {selectedApplication.applicant_details?.last_name}
                    </h3>
                    <p className="text-gray-600">{selectedApplication.applicant_details?.email}</p>
                  </div>
                  <button
                    onClick={() => setSelectedApplication(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Application Info */}
                <div className="mb-6">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Applied on</p>
                      <p className="font-medium">{formatDate(selectedApplication.created_at)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Current Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(selectedApplication.status)}`}>
                        {statusOptions.find(opt => opt.value === selectedApplication.status)?.label}
                      </span>
                    </div>
                    {selectedApplication.match_score && (
                      <div>
                        <p className="text-sm text-gray-500">Match Score</p>
                        <p className="font-medium">{parseFloat(selectedApplication.match_score).toFixed(0)}%</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cover Letter */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold mb-2">Cover Letter</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700 whitespace-pre-line">{selectedApplication.cover_letter}</p>
                  </div>
                </div>

                {/* Notes */}
                {selectedApplication.notes && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold mb-2">Employer Notes</h4>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <p className="text-gray-700 whitespace-pre-line">{selectedApplication.notes}</p>
                    </div>
                  </div>
                )}

                {/* Status Update Actions */}
                <div className="border-t pt-6">
                  <h4 className="text-lg font-semibold mb-4">Update Application Status</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {statusOptions.map(option => (
                      <button
                        key={option.value}
                        onClick={() => openStatusModal(option.value)}
                        disabled={isUpdatingStatus || selectedApplication.status === option.value}
                        className={`px-4 py-3 rounded-lg text-sm font-medium transition ${
                          selectedApplication.status === option.value
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 hover:from-gray-100 hover:to-gray-200 border border-gray-300'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Close Button */}
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setSelectedApplication(null)}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Status Update Modal */}
        {showStatusModal && selectedApplication && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-75 overflow-y-auto h-full w-full z-[60] flex items-center justify-center">
            <div className="relative mx-auto p-6 border w-full max-w-md shadow-2xl rounded-xl bg-white">
              <div className="mt-3">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${
                      selectedStatus === 'reviewed' ? 'bg-yellow-100' :
                      selectedStatus === 'interviewed' ? 'bg-purple-100' :
                      selectedStatus === 'rejected' ? 'bg-red-100' :
                      selectedStatus === 'hired' ? 'bg-green-100' : 'bg-blue-100'
                    }`}>
                      {selectedStatus === 'reviewed' && (
                        <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                      )}
                      {selectedStatus === 'interviewed' && (
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                      )}
                      {selectedStatus === 'rejected' && (
                        <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                      {selectedStatus === 'hired' && (
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {statusOptions.find(opt => opt.value === selectedStatus)?.label}
                      </h3>
                      <p className="text-sm text-gray-500">Update application status</p>
                    </div>
                  </div>
                  <button
                    onClick={closeStatusModal}
                    className="text-gray-400 hover:text-gray-600 transition"
                  >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Applicant Info */}
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Applicant</p>
                  <p className="font-semibold text-gray-900">
                    {selectedApplication.applicant_details?.first_name} {selectedApplication.applicant_details?.last_name}
                  </p>
                  <p className="text-sm text-gray-500">{selectedApplication.applicant_details?.email}</p>
                </div>

                {/* Notes Input */}
                <div className="mb-6">
                  <label htmlFor="statusNotes" className="block text-sm font-medium text-gray-700 mb-2">
                    Add Notes <span className="text-gray-400">(Optional)</span>
                  </label>
                  <textarea
                    id="statusNotes"
                    rows="4"
                    value={statusNotes}
                    onChange={(e) => setStatusNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Add any notes or feedback about this decision..."
                  ></textarea>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={closeStatusModal}
                    disabled={isUpdatingStatus}
                    className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmStatusUpdate}
                    disabled={isUpdatingStatus}
                    className={`px-6 py-2.5 rounded-lg font-medium shadow transition ${
                      selectedStatus === 'rejected'
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : selectedStatus === 'hired'
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    } ${isUpdatingStatus ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    {isUpdatingStatus ? (
                      <div className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Updating...
                      </div>
                    ) : 'Confirm Update'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobApplicationsPage;
