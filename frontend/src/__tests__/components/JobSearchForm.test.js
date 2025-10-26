import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import JobSearchForm from '../../components/jobs/JobSearchForm';
import '@testing-library/jest-dom';
import * as jobService from '../../services/jobService';

// Mock job service
jest.mock('../../services/jobService');

describe('JobSearchForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockSearchResults = {
    results: [
      { 
        id: 1, 
        title: 'Software Engineer', 
        company_name: 'Tech Company', 
        location: 'New York',
        job_type: 'full_time',
        salary_min: 80000,
        salary_max: 120000,
        created_at: '2023-10-20T14:00:00Z'
      }
    ],
    facets: {
      job_types: { full_time: 10, part_time: 5, contract: 3 },
      experience_levels: { entry_level: 4, mid_level: 10, senior_level: 4 },
      skills: [{ id: 1, name: 'React', count: 5 }],
      cities: [{ city__id: 1, city__name: 'New York', city__state: 'NY', count: 8 }],
      remote_count: 15
    },
    total_count: 1
  };

  test('renders search form', () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <JobSearchForm />
        </AuthProvider>
      </BrowserRouter>
    );
    
    expect(screen.getByPlaceholderText(/search jobs/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/location/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  test('submits search query and displays results', async () => {
    jobService.searchJobs.mockResolvedValue(mockSearchResults);

    render(
      <BrowserRouter>
        <AuthProvider>
          <JobSearchForm onResultsUpdate={jest.fn()} />
        </AuthProvider>
      </BrowserRouter>
    );
    
    fireEvent.change(screen.getByPlaceholderText(/search jobs/i), { target: { value: 'software' } });
    fireEvent.click(screen.getByRole('button', { name: /search/i }));
    
    await waitFor(() => {
      expect(jobService.searchJobs).toHaveBeenCalledWith(expect.objectContaining({
        query: 'software'
      }));
    });
  });

  test('toggles filters panel', () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <JobSearchForm />
        </AuthProvider>
      </BrowserRouter>
    );
    
    const filtersButton = screen.getByText(/filters/i);
    expect(screen.queryByText(/job type/i)).not.toBeInTheDocument();
    
    fireEvent.click(filtersButton);
    
    expect(screen.getByText(/job type/i)).toBeInTheDocument();
  });

  test('applies filters to search', async () => {
    jobService.searchJobs.mockResolvedValue(mockSearchResults);

    render(
      <BrowserRouter>
        <AuthProvider>
          <JobSearchForm onResultsUpdate={jest.fn()} />
        </AuthProvider>
      </BrowserRouter>
    );
    
    // Open filters panel
    fireEvent.click(screen.getByText(/filters/i));
    
    // Select a job type filter
    fireEvent.click(screen.getByLabelText(/full-time/i));
    
    // Toggle remote filter
    fireEvent.click(screen.getByLabelText(/remote/i));
    
    // Submit search
    fireEvent.click(screen.getByRole('button', { name: /search/i }));
    
    await waitFor(() => {
      expect(jobService.searchJobs).toHaveBeenCalledWith(expect.objectContaining({
        job_type: ['full_time'],
        remote: true
      }));
    });
  });
});