import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../utils/api';

const SettingsForm = () => {
  const { user, token, logout } = useAuth();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    new_password2: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Toggle email notifications
  const handleNotificationToggle = () => {
    setEmailNotifications(!emailNotifications);
    // TODO: Save to backend when notification preferences API is ready
  };

  // Handle password change
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    // Validate passwords match
    if (passwordForm.new_password !== passwordForm.new_password2) {
      setError('New passwords do not match');
      setIsLoading(false);
      return;
    }

    // Validate password length
    if (passwordForm.new_password.length < 8) {
      setError('Password must be at least 8 characters long');
      setIsLoading(false);
      return;
    }

    try {
      await authAPI.changePassword(
        {
          old_password: passwordForm.old_password,
          new_password: passwordForm.new_password,
          new_password2: passwordForm.new_password2
        },
        token
      );
      
      setSuccess(true);
      setPasswordForm({ old_password: '', new_password: '', new_password2: '' });
      setTimeout(() => {
        setShowPasswordModal(false);
        setSuccess(false);
      }, 2000);
    } catch (err) {
      console.error('Password change error:', err);
      // Handle error from API - err.data contains the backend response
      const errorData = err.data || {};
      const errorMessage = 
        errorData.old_password?.[0] || 
        errorData.new_password?.[0] || 
        errorData.new_password2?.[0] ||
        errorData.detail ||
        err.message || 
        'Failed to change password';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle account deletion
  const handleDeleteAccount = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // TODO: Implement delete account API endpoint
      // await authAPI.deleteAccount(token);
      alert('Account deletion is not yet implemented. This feature is coming soon.');
      setShowDeleteModal(false);
    } catch (err) {
      console.error('Delete account error:', err);
      setError('Failed to delete account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Account Settings</h3>
        <div className="mt-4 space-y-4">
          {/* Email Notifications */}
          <div className="flex justify-between items-center py-4 border-b border-gray-200">
            <div>
              <h4 className="text-base font-medium text-gray-900">Email Notifications</h4>
              <p className="text-sm text-gray-500">Receive email notifications for new messages, job applications, and other updates.</p>
            </div>
            <div className="ml-4">
              <button
                onClick={handleNotificationToggle}
                className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                  emailNotifications ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`${
                    emailNotifications ? 'translate-x-5' : 'translate-x-0'
                  } pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200`}
                />
              </button>
            </div>
          </div>

          {/* Account Information */}
          <div className="py-4 border-b border-gray-200">
            <h4 className="text-base font-medium text-gray-900 mb-3">Account Information</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Email:</span>
                <span className="text-gray-900">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Username:</span>
                <span className="text-gray-900">@{user?.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Account Type:</span>
                <span className="text-gray-900 capitalize">
                  {user?.user_type === 'job_seeker' 
                    ? 'Member' 
                    : user?.user_type === 'both' 
                    ? 'Member & Employer'
                    : user?.user_type === 'employer'
                    ? 'Employer'
                    : user?.user_type?.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Two-Factor Authentication (Placeholder) */}
          <div className="flex justify-between items-center py-4 border-b border-gray-200">
            <div>
              <h4 className="text-base font-medium text-gray-900">Two-Factor Authentication</h4>
              <p className="text-sm text-gray-500">Add an extra layer of security to your account.</p>
            </div>
            <div className="ml-4">
              <button
                onClick={() => alert('Two-factor authentication is coming soon!')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                Enable
              </button>
            </div>
          </div>

          {/* Change Password */}
          <div className="flex justify-between items-center py-4 border-b border-gray-200">
            <div>
              <h4 className="text-base font-medium text-gray-900">Change Password</h4>
              <p className="text-sm text-gray-500">Update your password regularly to keep your account secure.</p>
            </div>
            <div className="ml-4">
              <button
                onClick={() => setShowPasswordModal(true)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                Update
              </button>
            </div>
          </div>

          {/* Delete Account */}
          <div className="flex justify-between items-center py-4">
            <div>
              <h4 className="text-base font-medium text-red-600">Delete Account</h4>
              <p className="text-sm text-gray-500">Permanently delete your account and all associated data.</p>
            </div>
            <div className="ml-4">
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 border border-red-300 rounded-md text-sm font-medium text-red-700 hover:bg-red-50 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Change Password</h3>
              
              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
                  {error}
                </div>
              )}
              
              {success && (
                <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md text-sm">
                  Password changed successfully!
                </div>
              )}

              <form onSubmit={handlePasswordChange}>
                <div className="mb-4">
                  <label htmlFor="old_password" className="block text-sm font-medium text-gray-700 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="old_password"
                    value={passwordForm.old_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="new_password" className="block text-sm font-medium text-gray-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="new_password"
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                    required
                    minLength={8}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">Must be at least 8 characters long</p>
                </div>

                <div className="mb-6">
                  <label htmlFor="new_password2" className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="new_password2"
                    value={passwordForm.new_password2}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password2: e.target.value })}
                    required
                    minLength={8}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordModal(false);
                      setPasswordForm({ old_password: '', new_password: '', new_password2: '' });
                      setError(null);
                    }}
                    disabled={isLoading}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium leading-6 text-gray-900 text-center mb-2">Delete Account</h3>
              <p className="text-sm text-gray-500 text-center mb-6">
                Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted.
              </p>

              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
                  {error}
                </div>
              )}

              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setError(null);
                  }}
                  disabled={isLoading}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={isLoading}
                  className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                >
                  {isLoading ? 'Deleting...' : 'Delete Account'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsForm;
