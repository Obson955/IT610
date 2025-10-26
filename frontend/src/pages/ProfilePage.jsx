import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ProfileForm from '../components/profile/ProfileForm';
import SettingsForm from '../components/profile/SettingsForm';

const ProfilePage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  
  // Check if there's a tab parameter in the URL
  const tabFromUrl = searchParams.get('tab');
  const initialTab = tabFromUrl || 'profile';
  
  const [activeTab, setActiveTab] = useState(initialTab);
  
  // Sync activeTab with URL parameter changes
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);
  
  // Tabs for the profile page
  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'settings', label: 'Settings' }
  ];
  
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {/* Profile header */}
        <div className="bg-blue-600 px-6 py-8 text-white">
          <div className="flex flex-col md:flex-row items-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-blue-600 text-4xl font-bold mb-4 md:mb-0 md:mr-6">
              {user?.profile_picture_url ? (
                <img 
                  src={user.profile_picture_url} 
                  alt={`${user.first_name} ${user.last_name}`}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                user?.first_name?.charAt(0) || user?.username?.charAt(0) || 'U'
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                {`${user?.first_name || ''} ${user?.last_name || ''}`}
              </h1>
              <p className="text-blue-200">Member since {new Date(user?.date_joined || Date.now()).toLocaleDateString()}</p>
              {user?.user_type && (
                <span className="inline-block mt-2 px-3 py-1 bg-blue-700 rounded-full text-sm">
                  {user.user_type === 'job_seeker' ? 'Member' : 
                   user.user_type === 'employer' ? 'Employer' : 
                   user.user_type === 'both' ? 'Member & Employer' : 'User'}
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Profile tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        
        {/* Tab content */}
        <div className="p-6">
          {activeTab === 'profile' && (
            <ProfileForm />
          )}
          
          {activeTab === 'portfolio' && (
            <div className="text-center py-8">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-gray-900">Portfolio Coming Soon</h3>
              <p className="mt-1 text-sm text-gray-500">
                This feature is under development. Soon you'll be able to showcase your work and projects here.
              </p>
            </div>
          )}
          
          {activeTab === 'settings' && (
            <SettingsForm />
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
