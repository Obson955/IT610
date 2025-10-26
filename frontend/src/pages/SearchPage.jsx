import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jobsAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

const SearchPage = ({ searchType: initialSearchType = 'jobs' }) => {
  const { token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  
  // Get search parameters from URL
  const initialQuery = queryParams.get('q') || '';
  const initialCategory = queryParams.get('category') || '';
  const initialSort = queryParams.get('sort') || 'newest';
  // Use provided searchType prop with URL query param as fallback
  const typeFromUrl = queryParams.get('type');
  const effectiveInitialType = typeFromUrl || initialSearchType;
  
  // State for search parameters
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState(initialSort);
  const [searchType, setSearchType] = useState(effectiveInitialType);
  
  // State for search results
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [jobCategories, setJobCategories] = useState(['All Categories']);
  
  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categories = await jobsAPI.getCategories(token || null);
        const categoryNames = ['All Categories'];
        if (Array.isArray(categories)) {
          categoryNames.push(...categories.map(cat => cat.name));
        }
        setJobCategories(categoryNames);
      } catch (err) {
        console.error('Error fetching categories:', err);
        // Keep default categories if fetch fails
      }
    };
    fetchCategories();
  }, [token]);
  
  // Sort options
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'budget_high', label: 'Budget: High to Low' },
    { value: 'budget_low', label: 'Budget: Low to High' }
  ];
  
  // Handle search form submission
  const handleSearch = (e) => {
    e.preventDefault();
    
    // Update URL with search parameters
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (category && category !== 'All Categories') params.set('category', category);
    if (sortBy !== 'newest') params.set('sort', sortBy);
    params.set('type', searchType);
    
    navigate({
      pathname: '/search',
      search: params.toString()
    });
  };
  
  // Toggle between jobs and freelancers
  const toggleSearchType = (type) => {
    setSearchType(type);
    setCategory('All Categories');
  };
  
  // Fetch search results when URL parameters change
  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Fetch real jobs from the API
        const params = {
          status: 'published', // Only get published jobs
        };
        
        // Add search query if present
        if (initialQuery) {
          params.search = initialQuery;
        }
        
        // Add category filter if present and not "All Categories"
        if (initialCategory && initialCategory !== 'All Categories') {
          params.category = initialCategory;
        }
        
        console.log('Fetching jobs with params:', params);
        const data = await jobsAPI.getJobListings(params, token || null);
        console.log('Fetched jobs:', data);
        
        // Handle paginated response from API
        let filteredResults = [];
        if (data && data.results && Array.isArray(data.results)) {
          filteredResults = data.results;
        } else if (Array.isArray(data)) {
          filteredResults = data;
        }
        
        console.log('Filtered results:', filteredResults);
        
        // Sort results based on sortBy
        switch (initialSort) {
          case 'oldest':
            filteredResults.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
            break;
          case 'budget_low':
            filteredResults.sort((a, b) => (a.salary_min || 0) - (b.salary_min || 0));
            break;
          case 'budget_high':
            filteredResults.sort((a, b) => (b.salary_max || 0) - (a.salary_max || 0));
            break;
          default: // newest
            filteredResults.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }
        
        setResults(filteredResults);
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching search results:', err);
        setError('Failed to load search results. Please try again later.');
        setIsLoading(false);
      }
    };
    
    fetchResults();
  }, [initialQuery, initialCategory, initialSort, effectiveInitialType, token]);
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Find Jobs</h1>
        
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search input */}
            <div className="flex-grow">
              <label htmlFor="search" className="sr-only">Search</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="search"
                  name="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Search jobs, employers, or skills"
                />
              </div>
            </div>
            
            {/* Category filter */}
            <div className="w-full md:w-48">
              <label htmlFor="category" className="sr-only">Category</label>
              <select
                id="category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                {jobCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            
            {/* Sort filter */}
            <div className="w-full md:w-48">
              <label htmlFor="sort" className="sr-only">Sort by</label>
              <select
                id="sort"
                name="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {searchType === 'jobs' 
                      ? option.label 
                      : option.label.replace('Budget', 'Rate')}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Search button */}
            <div>
              <button
                type="submit"
                className="w-full md:w-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Search
              </button>
            </div>
          </div>
        </form>
      </div>
      
      {/* Search results */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {isLoading ? 'Searching...' : 
            results.length === 0 ? 'No results found' : 
            `${results.length} jobs found`}
        </h2>
        
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4">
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
        ) : results.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <p className="text-gray-500">No jobs match your search criteria. Try adjusting your filters or search terms.</p>
          </div>
        ) : (
          // Job listings
          <div className="space-y-6">
            {results.map(job => (
              <div key={job.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition">
                <a href={`/jobs/${job.id}`} className="block">
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900 mb-1">{job.title}</h3>
                        <div className="flex flex-wrap items-center text-sm text-gray-500 mb-2">
                          <span className="mr-3">
                            {job.employer_details 
                              ? `${job.employer_details.first_name} ${job.employer_details.last_name}` 
                              : 'N/A'}
                          </span>
                          <span className="mr-3">•</span>
                          <span>{job.location || 'Not specified'}</span>
                          {job.remote && (
                            <>
                              <span className="mr-3">•</span>
                              <span className="text-green-600 font-medium">Remote</span>
                            </>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                          {job.description ? job.description.replace(/\*\*/g, '').substring(0, 200) + '...' : 'No description available'}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {job.category_details && (
                            <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                              {job.category_details.name}
                            </span>
                          )}
                          <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                            {job.job_type ? job.job_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'N/A'}
                          </span>
                          {job.experience_level && (
                            <span className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                              {job.experience_level.charAt(0).toUpperCase() + job.experience_level.slice(1)} Level
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 md:mt-0 md:ml-6 flex flex-col items-end">
                        {job.salary_min && job.salary_max ? (
                          <>
                            <div className="text-lg font-bold text-blue-600">
                              ${parseFloat(job.salary_min).toLocaleString()} - ${parseFloat(job.salary_max).toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-500">per year</div>
                          </>
                        ) : job.salary_min ? (
                          <>
                            <div className="text-lg font-bold text-blue-600">
                              ${parseFloat(job.salary_min).toLocaleString()}+
                            </div>
                            <div className="text-sm text-gray-500">per year</div>
                          </>
                        ) : (
                          <div className="text-sm text-gray-500">Salary not specified</div>
                        )}
                        <div className="text-xs text-gray-500 mt-2">
                          Posted {new Date(job.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
