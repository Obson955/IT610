import pytest
from django.contrib.auth import get_user_model
from accounts.models import Profile, Skill
from jobs.models import JobCategory, JobListing, JobApplication
from messaging.models import Conversation, Message, Notification
from django.utils import timezone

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
    
    Profile.objects.create(
        user=user,
        user_type='employer',
        bio='Employer profile',
        phone='1234567890'
    )
    
    return user

@pytest.fixture
def professional_user():
    user = User.objects.create_user(
        username='professional',
        email='professional@example.com',
        password='password'
    )
    
    profile = Profile.objects.create(
        user=user,
        user_type='professional',
        bio='Professional profile',
        phone='0987654321'
    )
    
    # Add some skills
    programming = Skill.objects.create(name='Programming')
    design = Skill.objects.create(name='Design')
    profile.skills.add(programming, design)
    
    return user

@pytest.fixture
def job_category():
    return JobCategory.objects.create(name='Technology')

@pytest.fixture
def published_job(employer_user, job_category):
    job = JobListing.objects.create(
        title='Software Developer',
        company_name='Tech Company',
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
    
    # Add some skills
    programming = Skill.objects.get(name='Programming')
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

@pytest.fixture
def conversation(employer_user, professional_user):
    conversation = Conversation.objects.create(
        subject='Job Interview',
        created_by=employer_user
    )
    conversation.participants.add(employer_user, professional_user)
    return conversation

@pytest.fixture
def message(conversation, employer_user):
    return Message.objects.create(
        conversation=conversation,
        sender=employer_user,
        content='This is a test message'
    )

@pytest.fixture
def notification(professional_user, message):
    return Notification.objects.create(
        recipient=professional_user,
        sender=message.sender,
        notification_type='new_message',
        title='New Message',
        message='You have a new message',
        is_read=False
    )