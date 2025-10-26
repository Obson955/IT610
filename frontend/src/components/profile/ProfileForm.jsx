import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../utils/api';

const ProfileForm = () => {
  const { user, token, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    bio: '',
    phone_number: '',
    location: '',
    skills: [],
    company_name: '',
    company_website: '',
    hourly_rate: '',
    profile_picture: null,
    profile_picture_url: '',
    work_experience: [],
    education: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [profileData, setProfileData] = useState(null);
  const [showWorkExperienceForm, setShowWorkExperienceForm] = useState(false);
  const [showEducationForm, setShowEducationForm] = useState(false);
  const [editingWorkIndex, setEditingWorkIndex] = useState(null);
  const [editingEducationIndex, setEditingEducationIndex] = useState(null);
  
  // Fetch fresh profile data when component mounts
  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) return;
      
      try {
        const profile = await authAPI.getProfile(token);
        setProfileData(profile);
      } catch (err) {
        console.error('Error fetching profile:', err);
      }
    };
    
    fetchProfile();
  }, [token]);
  
  // Skill options for the dropdown
  const skillOptions = [
    'JavaScript', 'React', 'Vue', 'Angular', 'Node.js', 'Python', 'Django',
    'Ruby', 'Rails', 'PHP', 'Laravel', 'Java', 'Spring', 'C#', '.NET',
    'HTML', 'CSS', 'Tailwind CSS', 'Bootstrap', 'UI/UX Design', 'Figma',
    'AWS', 'Azure', 'Google Cloud', 'DevOps', 'Docker', 'Kubernetes',
    'GraphQL', 'REST API', 'SQL', 'MongoDB', 'Firebase', 'Mobile Development',
    'React Native', 'Flutter', 'iOS', 'Android', 'Data Science', 'Machine Learning'
  ];
  
  // Load user data when component mounts
  useEffect(() => {
    // Use profileData if available (fresh from API), otherwise use user from context
    const userData = profileData || user;
    
    if (userData) {
      // Convert skills from API format [{name: "skill"}] to string array ["skill"]
      const skillsArray = Array.isArray(userData.skills) 
        ? userData.skills.map(skill => typeof skill === 'string' ? skill : skill.name)
        : [];
      
      // Handle both nested (from profile API) and flat (from login) user structures
      const firstName = userData.user?.first_name || userData.first_name || '';
      const lastName = userData.user?.last_name || userData.last_name || '';
      const email = userData.user?.email || userData.email || '';
      
      setFormData({
        first_name: firstName,
        last_name: lastName,
        email: email,
        bio: userData.bio || '',
        phone_number: userData.phone_number || '',
        location: userData.location || '',
        skills: skillsArray,
        company_name: userData.company_name || '',
        company_website: userData.company_website || '',
        hourly_rate: userData.hourly_rate || '',
        profile_picture: null,
        profile_picture_url: userData.profile_picture_url || userData.profile_picture || '',
        work_experience: userData.work_experience || [],
        education: userData.education || [],
      });
    }
  }, [user, profileData]);
  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  
  // Handle file input changes
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        profile_picture: file,
        profile_picture_url: URL.createObjectURL(file),
      });
    }
  };
  
  // Add a skill to the list
  const addSkill = (skill) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skill],
      });
    }
    setSkillInput('');
  };
  
  // Remove a skill from the list
  const removeSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(skill => skill !== skillToRemove),
    });
  };
  
  // Filter skill options based on input
  const filteredSkillOptions = skillOptions.filter(
    skill => skill.toLowerCase().includes(skillInput.toLowerCase()) && !formData.skills.includes(skill)
  );

  // Add or update work experience
  const addWorkExperience = (experience) => {
    if (editingWorkIndex !== null) {
      const updated = [...formData.work_experience];
      updated[editingWorkIndex] = experience;
      setFormData({ ...formData, work_experience: updated });
      setEditingWorkIndex(null);
    } else {
      setFormData({ ...formData, work_experience: [...formData.work_experience, experience] });
    }
    setShowWorkExperienceForm(false);
  };

  // Remove work experience
  const removeWorkExperience = (index) => {
    setFormData({
      ...formData,
      work_experience: formData.work_experience.filter((_, i) => i !== index)
    });
  };

  // Add or update education
  const addEducation = (education) => {
    if (editingEducationIndex !== null) {
      const updated = [...formData.education];
      updated[editingEducationIndex] = education;
      setFormData({ ...formData, education: updated });
      setEditingEducationIndex(null);
    } else {
      setFormData({ ...formData, education: [...formData.education, education] });
    }
    setShowEducationForm(false);
  };

  // Remove education
  const removeEducation = (index) => {
    setFormData({
      ...formData,
      education: formData.education.filter((_, i) => i !== index)
    });
  };

  // Effect to populate work experience form when editing
  useEffect(() => {
    if (editingWorkIndex !== null && showWorkExperienceForm) {
      const exp = formData.work_experience[editingWorkIndex];
      if (exp) {
        setTimeout(() => {
          document.getElementById('we-company').value = exp.company || '';
          document.getElementById('we-position').value = exp.position || '';
          document.getElementById('we-location').value = exp.location || '';
          document.getElementById('we-start-date').value = exp.start_date || '';
          document.getElementById('we-end-date').value = exp.end_date || '';
          document.getElementById('we-current').checked = exp.current || false;
          document.getElementById('we-description').value = exp.description || '';
        }, 0);
      }
    }
  }, [editingWorkIndex, showWorkExperienceForm, formData.work_experience]);

  // Effect to populate education form when editing
  useEffect(() => {
    if (editingEducationIndex !== null && showEducationForm) {
      const edu = formData.education[editingEducationIndex];
      if (edu) {
        setTimeout(() => {
          document.getElementById('ed-institution').value = edu.institution || '';
          document.getElementById('ed-degree').value = edu.degree || '';
          document.getElementById('ed-field').value = edu.field_of_study || '';
          document.getElementById('ed-start-date').value = edu.start_date || '';
          document.getElementById('ed-end-date').value = edu.end_date || '';
          document.getElementById('ed-current').checked = edu.current || false;
          document.getElementById('ed-description').value = edu.description || '';
        }, 0);
      }
    }
  }, [editingEducationIndex, showEducationForm, formData.education]);
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);
    
    try {
      // Prepare profile data as JSON object
      const profileData = {
        bio: formData.bio,
        phone_number: formData.phone_number,
        location: formData.location,
        skills: formData.skills.map(skill => ({ name: skill })), // Convert to array of objects
        company_name: formData.company_name,
        company_website: formData.company_website,
        hourly_rate: formData.hourly_rate,
        work_experience: formData.work_experience,
        education: formData.education,
      };
      
      // Note: Profile picture upload would need a separate endpoint
      // For now, we're only updating text fields
      
      console.log('Sending profile data:', profileData);
      
      // Send update request
      const updatedProfile = await authAPI.updateProfile(profileData, token);
      
      console.log('Profile updated successfully:', updatedProfile);
      
      // Update user in context (this will also update localStorage)
      await updateProfile(profileData);
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message || err.data?.detail || 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
          Profile updated successfully!
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        {/* Profile Picture - Disabled for now */}
        <div className="mb-6">
          <div className="flex items-center">
            <div className="mr-4">
              {formData.profile_picture_url ? (
                <img 
                  src={formData.profile_picture_url} 
                  alt="Profile" 
                  className="h-24 w-24 rounded-full object-cover border-2 border-gray-200"
                />
              ) : (
                <div className="h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Profile Picture
              </label>
              <p className="text-xs text-gray-500 mb-2">Photo upload coming soon</p>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="profile-picture-input"
                disabled
              />
              <label
                htmlFor="profile-picture-input"
                className="inline-block px-4 py-2 bg-gray-300 text-gray-500 rounded-md cursor-not-allowed"
              >
                Choose File (Coming Soon)
              </label>
            </div>
          </div>
        </div>
        
        {/* Basic Information - Read Only */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-1">
              First Name
            </label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed"
              title="Name cannot be changed here. Contact support to update."
            />
          </div>
          <div>
            <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-1">
              Last Name
            </label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed"
              title="Name cannot be changed here. Contact support to update."
            />
          </div>
        </div>
        
        {/* Contact Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed"
              title="Email cannot be changed here. Contact support to update."
            />
          </div>
          <div>
            <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              id="phone_number"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        {/* Location */}
        <div className="mb-6">
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="City, Country"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        {/* Bio */}
        <div className="mb-6">
          <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Tell us about yourself, your experience, and what you're looking for..."
          />
        </div>
        
        {/* Employer-specific fields */}
        {user?.user_type === 'employer' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  id="company_name"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleChange}
                  placeholder="Your company name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="company_website" className="block text-sm font-medium text-gray-700 mb-1">
                  Company Website
                </label>
                <input
                  type="url"
                  id="company_website"
                  name="company_website"
                  value={formData.company_website}
                  onChange={handleChange}
                  placeholder="https://www.example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </>
        )}
        
        {/* Job Seeker-specific fields */}
        {user?.user_type === 'job_seeker' && (
          <div className="mb-6">
            <label htmlFor="hourly_rate" className="block text-sm font-medium text-gray-700 mb-1">
              Hourly Rate (Optional)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input
                type="number"
                id="hourly_rate"
                name="hourly_rate"
                value={formData.hourly_rate}
                onChange={handleChange}
                placeholder="0.00"
                min="0"
                step="0.01"
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}
        
        {/* Skills */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Skills
          </label>
          <div className="relative">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Type to search skills or add your own"
            />
            {skillInput && filteredSkillOptions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                {filteredSkillOptions.slice(0, 5).map((skill) => (
                  <div
                    key={skill}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => addSkill(skill)}
                  >
                    {skill}
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => addSkill(skillInput)}
              className="absolute right-2 top-2 text-blue-500 hover:text-blue-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          
          {/* Selected Skills */}
          <div className="mt-2 flex flex-wrap gap-2">
            {formData.skills.map((skill) => (
              <div
                key={skill}
                className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="ml-1 text-blue-500 hover:text-blue-700 focus:outline-none"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Work Experience Section */}
        {user?.user_type === 'job_seeker' && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Work Experience
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowWorkExperienceForm(true);
                  setEditingWorkIndex(null);
                }}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Add Work Experience
              </button>
            </div>

            {/* Existing Work Experience Entries */}
            {formData.work_experience.length > 0 && (
              <div className="space-y-3 mb-4">
                {formData.work_experience.map((exp, index) => (
                  <div key={index} className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{exp.position}</h4>
                        <p className="text-sm text-gray-700">{exp.company}</p>
                        {exp.location && (
                          <p className="text-sm text-gray-600">{exp.location}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          {exp.start_date} - {exp.current ? 'Present' : exp.end_date}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingWorkIndex(index);
                            setShowWorkExperienceForm(true);
                          }}
                          className="text-blue-600 hover:text-blue-700"
                          title="Edit"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeWorkExperience(index)}
                          className="text-red-600 hover:text-red-700"
                          title="Delete"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {exp.description && (
                      <p className="text-sm text-gray-600 mt-2">{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Work Experience Form */}
            {showWorkExperienceForm && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-3">
                  {editingWorkIndex !== null ? 'Edit Work Experience' : 'Add Work Experience'}
                </h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Company *"
                      id="we-company"
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Position *"
                      id="we-position"
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Location (City, Country)"
                    id="we-location"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Start Date *</label>
                      <input
                        type="date"
                        id="we-start-date"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">End Date</label>
                      <input
                        type="date"
                        id="we-end-date"
                        disabled={document.getElementById('we-current')?.checked}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>
                  </div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      id="we-current"
                      onChange={(e) => {
                        if (e.target.checked) {
                          document.getElementById('we-end-date').value = '';
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">I currently work here</span>
                  </label>
                  <textarea
                    placeholder="Description (responsibilities, achievements, etc.)"
                    id="we-description"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowWorkExperienceForm(false);
                        setEditingWorkIndex(null);
                      }}
                      className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const company = document.getElementById('we-company').value.trim();
                        const position = document.getElementById('we-position').value.trim();
                        const location = document.getElementById('we-location').value.trim();
                        const start_date = document.getElementById('we-start-date').value;
                        const end_date = document.getElementById('we-end-date').value;
                        const current = document.getElementById('we-current').checked;
                        const description = document.getElementById('we-description').value.trim();

                        if (!company || !position || !start_date) {
                          alert('Please fill in all required fields (Company, Position, Start Date)');
                          return;
                        }

                        addWorkExperience({
                          company,
                          position,
                          location,
                          start_date,
                          end_date: current ? null : end_date,
                          current,
                          description,
                        });

                        // Clear form
                        document.getElementById('we-company').value = '';
                        document.getElementById('we-position').value = '';
                        document.getElementById('we-location').value = '';
                        document.getElementById('we-start-date').value = '';
                        document.getElementById('we-end-date').value = '';
                        document.getElementById('we-current').checked = false;
                        document.getElementById('we-description').value = '';
                      }}
                      className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
                    >
                      {editingWorkIndex !== null ? 'Update' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Education Section */}
        {user?.user_type === 'job_seeker' && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Education
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowEducationForm(true);
                  setEditingEducationIndex(null);
                }}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Add Education
              </button>
            </div>

            {/* Existing Education Entries */}
            {formData.education.length > 0 && (
              <div className="space-y-3 mb-4">
                {formData.education.map((edu, index) => (
                  <div key={index} className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{edu.institution}</h4>
                        <p className="text-sm text-gray-700">{edu.degree} {edu.field_of_study && `in ${edu.field_of_study}`}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {edu.start_date} - {edu.current ? 'Present' : edu.end_date}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEducationIndex(index);
                            setShowEducationForm(true);
                          }}
                          className="text-blue-600 hover:text-blue-700"
                          title="Edit"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeEducation(index)}
                          className="text-red-600 hover:text-red-700"
                          title="Delete"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {edu.description && (
                      <p className="text-sm text-gray-600 mt-2">{edu.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Education Form */}
            {showEducationForm && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-3">
                  {editingEducationIndex !== null ? 'Edit Education' : 'Add Education'}
                </h4>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Institution *"
                    id="ed-institution"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Degree *"
                      id="ed-degree"
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Field of Study"
                      id="ed-field"
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Start Date *</label>
                      <input
                        type="date"
                        id="ed-start-date"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">End Date</label>
                      <input
                        type="date"
                        id="ed-end-date"
                        disabled={document.getElementById('ed-current')?.checked}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>
                  </div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      id="ed-current"
                      onChange={(e) => {
                        if (e.target.checked) {
                          document.getElementById('ed-end-date').value = '';
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">I currently study here</span>
                  </label>
                  <textarea
                    placeholder="Description (achievements, coursework, activities, etc.)"
                    id="ed-description"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowEducationForm(false);
                        setEditingEducationIndex(null);
                      }}
                      className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const institution = document.getElementById('ed-institution').value.trim();
                        const degree = document.getElementById('ed-degree').value.trim();
                        const field_of_study = document.getElementById('ed-field').value.trim();
                        const start_date = document.getElementById('ed-start-date').value;
                        const end_date = document.getElementById('ed-end-date').value;
                        const current = document.getElementById('ed-current').checked;
                        const description = document.getElementById('ed-description').value.trim();

                        if (!institution || !degree || !start_date) {
                          alert('Please fill in all required fields (Institution, Degree, Start Date)');
                          return;
                        }

                        addEducation({
                          institution,
                          degree,
                          field_of_study,
                          start_date,
                          end_date: current ? null : end_date,
                          current,
                          description,
                        });

                        // Clear form
                        document.getElementById('ed-institution').value = '';
                        document.getElementById('ed-degree').value = '';
                        document.getElementById('ed-field').value = '';
                        document.getElementById('ed-start-date').value = '';
                        document.getElementById('ed-end-date').value = '';
                        document.getElementById('ed-current').checked = false;
                        document.getElementById('ed-description').value = '';
                      }}
                      className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
                    >
                      {editingEducationIndex !== null ? 'Update' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Submit Button */}
        <div className="mt-8">
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-4 rounded-md text-white font-medium ${
              isLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Updating...
              </span>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileForm;
