import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from messaging.models import Conversation, Message, Notification
from accounts.models import Profile

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def employer_user():
    user = User.objects.create_user(
        username='employer_msg',
        email='employer_msg@example.com',
        password='password'
    )
    
    # Update auto-created profile
    profile = Profile.objects.get(user=user)
    profile.user_type = 'employer'
    profile.bio = 'Employer profile'
    profile.save()
    
    return user

@pytest.fixture
def professional_user():
    user = User.objects.create_user(
        username='professional_msg',
        email='professional_msg@example.com',
        password='password'
    )
    
    # Update auto-created profile
    profile = Profile.objects.get(user=user)
    profile.user_type = 'professional'
    profile.bio = 'Professional profile'
    profile.save()
    
    return user

@pytest.fixture
def conversation(employer_user, professional_user):
    # Create the conversation first
    conversation = Conversation.objects.create()
    
    # Then add the participants
    conversation.participants.add(employer_user, professional_user)
    
    return conversation

@pytest.fixture
def message(conversation, employer_user):
    return Message.objects.create(
        conversation=conversation,
        sender=employer_user,
        content='Test message'
    )

@pytest.fixture
def notification(professional_user, message):
    return Notification.objects.create(
        recipient=professional_user,
        message=message,
        read=False
    )