import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { jobsAPI } from '../../utils/api';

const JobApplicationForm = ({ jobId, jobTitle, onSuccess, onCancel }) => {
  const { user, token } = useAuth();
  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [resumeFileName, setResumeFileName] = useState('');

  // Handle file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        setError('Please upload a PDF or Word document');
        e.target.value = null;
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size should not exceed 5MB');
        e.target.value = null;
        return;
      }
      
      setResume(file);
      setResumeFileName(file.name);
      setError(null);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!coverLetter.trim()) {
      setError('Cover letter is required');
      return;
    }
    
    if (coverLetter.trim().length < 50) {
      setError('Cover letter should be at least 50 characters');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Create FormData for file upload
      const submitData = new FormData();
      submitData.append('cover_letter', coverLetter);
      
      if (resume) {
        submitData.append('resume', resume);
      }
      
      console.log('Submitting application for job:', jobId);
      console.log('Cover letter length:', coverLetter.length);
      
      await jobsAPI.applyToJob(jobId, submitData, token);
      
      console.log('Application submitted successfully');
      setIsSubmitting(false);
      onSuccess();
      
    } catch (err) {
      console.error('Error submitting application:', err);
      
      // Parse error message
      let errorMessage = 'Failed to submit application. Please try again.';
      
      if (err.data) {
        if (err.data.detail) {
          errorMessage = err.data.detail;
        } else if (err.data.non_field_errors) {
          errorMessage = err.data.non_field_errors[0];
        } else if (err.data.cover_letter) {
          errorMessage = `Cover letter: ${err.data.cover_letter[0]}`;
        } else if (err.data.resume) {
          errorMessage = `Resume: ${err.data.resume[0]}`;
        } else if (typeof err.data === 'string') {
          errorMessage = err.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Apply for this Position</h2>
        <p className="text-gray-600">{jobTitle}</p>
      </div>
      
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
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
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Applicant Information Display */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-lg border border-blue-200">
          <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Your Contact Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-white p-3 rounded shadow-sm">
              <span className="text-gray-500 text-xs uppercase tracking-wide">Full Name</span>
              <p className="font-semibold text-gray-900 mt-1">{user?.first_name} {user?.last_name}</p>
            </div>
            <div className="bg-white p-3 rounded shadow-sm">
              <span className="text-gray-500 text-xs uppercase tracking-wide">Email Address</span>
              <p className="font-semibold text-gray-900 mt-1">{user?.email}</p>
            </div>
          </div>
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-xs text-yellow-800 flex items-start">
              <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span><strong>Important:</strong> Employers will see your full profile including your phone number, location, skills, experience, and education. Please ensure your profile is complete and up-to-date before applying. <a href="/profile/edit" className="text-blue-600 hover:text-blue-800 underline font-medium">Update Profile</a></span>
            </p>
          </div>
        </div>

        {/* Resume Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Resume / CV <span className="text-gray-500">(Optional)</span>
          </label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition">
            <div className="space-y-1 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex text-sm text-gray-600">
                <label
                  htmlFor="resume-upload"
                  className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                >
                  <span>Upload a file</span>
                  <input
                    id="resume-upload"
                    name="resume-upload"
                    type="file"
                    className="sr-only"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                  />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">PDF, DOC, DOCX up to 5MB</p>
              {resumeFileName && (
                <p className="text-sm text-green-600 font-medium mt-2">
                  ✓ {resumeFileName}
                </p>
              )}
            </div>
          </div>
        </div>
        
        {/* Cover Letter */}
        <div>
          <label htmlFor="coverLetter" className="block text-sm font-medium text-gray-700 mb-2">
            Cover Letter <span className="text-red-500">*</span>
          </label>
          <textarea
            id="coverLetter"
            name="coverLetter"
            rows="10"
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Dear Hiring Manager,

I am writing to express my strong interest in this position...

Please highlight:
• Your relevant experience and key achievements
• Why you're interested in this specific role and company
• What unique value you can bring to the team
• Your availability and any other relevant information

Looking forward to discussing how I can contribute to your team.

Best regards,
[Your name]"
            required
          ></textarea>
          <div className="mt-2 flex justify-between items-center">
            <p className="text-sm text-gray-500">
              Minimum 50 characters required
            </p>
            <p className={`text-sm ${coverLetter.length >= 50 ? 'text-green-600' : 'text-gray-400'}`}>
              {coverLetter.length} characters
            </p>
          </div>
        </div>
        
        {/* Submit Buttons */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-8 py-2.5 bg-blue-600 text-white font-medium rounded-lg shadow ${
              isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700'
            } transition`}
          >
            {isSubmitting ? (
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting Application...
              </div>
            ) : 'Submit Application'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobApplicationForm;
