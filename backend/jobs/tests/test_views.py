import django
import os
import sys
import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient


@pytest.mark.django_db
class TestJobSearchAPI:
    """
    Tests for the JobSearchAPIView
    """
    def test_job_search_empty_query(self, api_client, published_job):
        """
        Test search with empty query returns all published jobs
        """
        url = reverse('job-search')
        response = api_client.post(url, {}, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        assert 'facets' in response.data
        
    def test_job_search_with_query(self, api_client, published_job):
        """
        Test search with specific query returns matching jobs
        """
        url = reverse('job-search')
        # Use the title of the published job for the search
        response = api_client.post(url, {'query': published_job.title}, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        assert response.data['results'][0]['id'] == published_job.id
        
    def test_job_search_with_filters(self, api_client, published_job):
        """
        Test search with filters returns filtered jobs
        """
        url = reverse('job-search')
        # Filter by job type
        response = api_client.post(
            url, 
            {'job_type': [published_job.job_type]}, 
            format='json'
        )
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        
    def test_job_search_no_results(self, api_client, published_job):
        """
        Test search with query that doesn't match any jobs
        """
        url = reverse('job-search')
        response = api_client.post(
            url, 
            {'query': 'ThisQueryShouldNotMatchAnyJobs12345'}, 
            format='json'
        )
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 0
        
    def test_job_search_facets(self, api_client, published_job):
        """
        Test search returns proper facets
        """
        url = reverse('job-search')
        response = api_client.post(url, {}, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        facets = response.data['facets']
        
        assert 'job_types' in facets
        assert 'experience_levels' in facets
        assert 'skills' in facets
        
        # The job type of our fixture should be in the facets
        assert published_job.job_type in facets['job_types']


@pytest.mark.django_db
class TestJobListingViewSet:
    """
    Tests for the JobListingViewSet
    """
    def test_job_listing_list(self, api_client, published_job):
        """
        Test listing jobs returns published jobs
        """
        url = reverse('job-listing-list')
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        
    def test_job_listing_detail(self, api_client, published_job):
        """
        Test retrieving a specific job
        """
        url = reverse('job-listing-detail', args=[published_job.id])
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == published_job.id
        assert response.data['title'] == published_job.title
        
    def test_job_application_create(self, api_client, published_job, professional_user):
        """
        Test applying to a job
        """
        api_client.force_authenticate(user=professional_user)
        url = reverse('job-listing-apply', args=[published_job.id])
        
        # Use resume_text field that we added for testing
        data = {
            'cover_letter': 'This is my cover letter',
            'resume_text': 'This is my resume for testing'
        }
        
        response = api_client.post(url, data, format='json')
        
        # Print response data for debugging
        print(f"Response status: {response.status_code}")
        print(f"Response data: {response.data}")
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['job'] == published_job.id
        assert response.data['applicant'] == professional_user.id


@pytest.mark.django_db
class TestJobApplicationViewSet:
    """
    Tests for the JobApplicationViewSet
    """
    def test_job_application_list(self, api_client, job_application, employer_user):
        """
        Test listing job applications as an employer
        """
        api_client.force_authenticate(user=employer_user)
        url = reverse('job-application-list')
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) > 0
        
    def test_job_application_update_status(self, api_client, job_application, employer_user):
        """
        Test updating the status of a job application
        """
        api_client.force_authenticate(user=employer_user)
        url = reverse('job-application-update-status', args=[job_application.id])
        data = {'status': 'reviewed'}
        
        response = api_client.patch(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'reviewed'