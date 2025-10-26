import pytest
from jobs.models import JobListing, JobApplication
from jobs.management.commands.compute_matches import Command
from io import StringIO
from django.core.management import call_command
from unittest.mock import patch


@pytest.mark.django_db
class TestUpdateSearchVectors:
    def test_update_search_vectors_command(self, published_job):
        # Clear the search vector to test update
        JobListing.objects.update(search_vector=None)
        
        # Run the command
        out = StringIO()
        call_command('update_search_vectors', stdout=out)
        
        # Check output
        output = out.getvalue()
        assert 'Successfully processed' in output
        
        # Verify search vector was updated
        job = JobListing.objects.get(id=published_job.id)
        assert job.search_vector is not None
        

@pytest.mark.django_db
class TestComputeMatches:
    def test_compute_matches_command(self, published_job, professional_user):
        # Run the command with specific job ID
        out = StringIO()
        args = ['--job-id', str(published_job.id)]
        call_command('compute_matches', *args, stdout=out)
        
        # Check output
        output = out.getvalue()
        assert 'Successfully computed' in output
        
        # Verify a match was created or updated
        matches = JobApplication.objects.filter(
            job=published_job,
            applicant=professional_user
        )
        
        assert matches.exists()
        assert matches.first().match_score is not None