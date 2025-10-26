import pytest
from django.utils import timezone
from django.contrib.auth import get_user_model
from jobs.models import JobListing, JobCategory, JobApplication
from accounts.models import Profile, Skill

User = get_user_model()


@pytest.fixture
def api_client():
    from rest_framework.test import APIClient
    return APIClient()


@pytest.fixture
def employer_user():
    user = User.objects.create_user(
        username='employer',
        email='employer@example.com',
        password='password'
    )
    
    # Update the auto-created profile for the user
    profile = Profile.objects.get(user=user)
    profile.user_type = 'employer'
    profile.bio = 'Employer profile'
    profile.phone_number = '1234567890'
    profile.save()
    
    return user


@pytest.fixture
def professional_user():
    user = User.objects.create_user(
        username='professional',
        email='professional@example.com',
        password='password'
    )
    
    # Update the auto-created profile for the user
    profile = Profile.objects.get(user=user)
    profile.user_type = 'professional'
    profile.bio = 'Professional profile'
    profile.phone_number = '0987654321'
    profile.save()
    
    # Add some skills using get_or_create to avoid duplicates
    programming, _ = Skill.objects.get_or_create(name='Programming')
    design, _ = Skill.objects.get_or_create(name='Design')
    profile.skills.add(programming, design)
    
    return user


@pytest.fixture
def job_category():
    return JobCategory.objects.create(name='Technology')


@pytest.fixture
def published_job(employer_user, job_category):
    job = JobListing.objects.create(
        title='Software Developer',
        description='Job description here',
        requirements='Job requirements here',
        responsibilities='Job responsibilities here',
        location='New York',
        remote=True,
        job_type='full_time',
        status='published',
        experience_level='mid_level',
        salary_min=50000,
        salary_max=100000,
        employer=employer_user,
        category=job_category,
        application_deadline=timezone.now().date() + timezone.timedelta(days=30)
    )
    
    # Create skills directly in this test
    programming, created = Skill.objects.get_or_create(name='Programming')
    job.skills_required.add(programming)
    
    return job
@pytest.fixture
def job_application(professional_user, published_job):
    return JobApplication.objects.create(
        job=published_job,
        applicant=professional_user,
        cover_letter='This is my cover letter',
        resume='This is my resume',
        status='pending'
    )