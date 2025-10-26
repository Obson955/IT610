import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const UserTypeSelectionPage = () => {
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuth();
  const [userType, setUserType] = useState('');
  const [skills, setSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Common skill options
  const skillOptions = [
    'JavaScript', 'React', 'Node.js', 'Python', 'Django',
    'UI/UX Design', 'Graphic Design', 'Content Writing',
    'Digital Marketing', 'Data Analysis', 'Mobile Development'
  ];

  // Industry options
  const industryOptions = [
    'Technology', 'Marketing', 'Education', 'Healthcare',
    'Finance', 'E-commerce', 'Media', 'Non-profit', 'Other'
  ];

  const handleSkillToggle = (skill) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter(s => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const handleAddCustomSkill = () => {
    if (customSkill.trim() && !skills.includes(customSkill.trim())) {
      setSkills([...skills, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!userType) {
      setError('Please select a user type');
      return;
    }

    if (userType === 'freelancer' && skills.length === 0) {
      setError('Please add at least one skill');
      return;
    }

    if (userType === 'freelancer' && (!hourlyRate || isNaN(hourlyRate) || parseFloat(hourlyRate) <= 0)) {
      setError('Please enter a valid hourly rate');
      return;
    }

    if (userType === 'employer' && !companyName.trim()) {
      setError('Please enter your company name');
      return;
    }

    if (userType === 'employer' && !industry) {
      setError('Please select your industry');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // This would be replaced with an actual API call
      // For now, we'll simulate an API call
      console.log('Submitting user type data:', {
        userType,
        ...(userType === 'freelancer' ? { skills, hourlyRate } : { companyName, industry })
      });
      
      // Simulate API delay
      setTimeout(() => {
        // Redirect to appropriate page based on user type
        navigate(userType === 'freelancer' ? '/profile' : '/jobs/create');
        setIsSubmitting(false);
      }, 1000);
      
    } catch (err) {
      console.error('Error updating user type:', err);
      setError('Failed to update profile. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Complete Your Profile</h1>
          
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
          
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                I want to use Nwayo as a:
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div
                  className={`border rounded-lg p-4 cursor-pointer transition ${
                    userType === 'freelancer'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onClick={() => setUserType('freelancer')}
                >
                  <div className="flex items-center">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      userType === 'freelancer' ? 'border-blue-500' : 'border-gray-400'
                    }`}>
                      {userType === 'freelancer' && (
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      )}
                    </div>
                    <span className="ml-2 font-medium">Freelancer</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">I want to offer my services and find work</p>
                </div>
                
                <div
                  className={`border rounded-lg p-4 cursor-pointer transition ${
                    userType === 'employer'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onClick={() => setUserType('employer')}
                >
                  <div className="flex items-center">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      userType === 'employer' ? 'border-blue-500' : 'border-gray-400'
                    }`}>
                      {userType === 'employer' && (
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      )}
                    </div>
                    <span className="ml-2 font-medium">Employer</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">I want to hire freelancers for my projects</p>
                </div>
              </div>
            </div>
            
            {userType === 'freelancer' && (
              <>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Skills
                  </label>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {skillOptions.map(skill => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => handleSkillToggle(skill)}
                        className={`text-sm px-3 py-1 rounded-full ${
                          skills.includes(skill)
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : 'bg-gray-100 text-gray-800 border border-gray-300 hover:bg-gray-200'
                        }`}
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                  
                  <div className="flex">
                    <input
                      type="text"
                      value={customSkill}
                      onChange={(e) => setCustomSkill(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Add a custom skill"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomSkill}
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded-r-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Add
                    </button>
                  </div>
                  
                  {skills.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-500 mb-2">Your skills:</p>
                      <div className="flex flex-wrap gap-2">
                        {skills.map(skill => (
                          <div
                            key={skill}
                            className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full flex items-center"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => handleSkillToggle(skill)}
                              className="ml-1 text-blue-600 hover:text-blue-800 focus:outline-none"
                            >
                              &times;
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="mb-6">
                  <label htmlFor="hourlyRate" className="block text-sm font-medium text-gray-700 mb-1">
                    Your Hourly Rate (USD)
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      id="hourlyRate"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
              </>
            )}
            
            {userType === 'employer' && (
              <>
                <div className="mb-6">
                  <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    id="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Your company name"
                  />
                </div>
                
                <div className="mb-6">
                  <label htmlFor="industry" className="block text-sm font-medium text-gray-700 mb-1">
                    Industry
                  </label>
                  <select
                    id="industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select your industry</option>
                    {industryOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
            
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !userType}
                className={`bg-blue-600 text-white font-medium px-6 py-2 rounded-lg ${
                  isSubmitting || !userType ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700'
                } transition`}
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </div>
                ) : 'Continue'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserTypeSelectionPage;
