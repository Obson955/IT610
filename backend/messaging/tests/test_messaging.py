import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from messaging.models import Conversation, Message, Notification

User = get_user_model()

@pytest.mark.django_db
class TestMessaging:
    def test_create_conversation(self, api_client, employer_user, professional_user):
        """Test creating a new conversation"""
        api_client.force_authenticate(user=employer_user)
        url = reverse('conversation-list')
        data = {
            'participants': [professional_user.id],
            'initial_message': 'Job Opportunity'
        }
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        # Verify the conversation was created
        assert Conversation.objects.filter(participants=professional_user).exists()
    
    def test_list_conversations(self, api_client, employer_user, conversation):
        """Test listing user's conversations"""
        api_client.force_authenticate(user=employer_user)
        url = reverse('conversation-list')
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
    
    def test_send_message(self, api_client, employer_user, conversation):
        """Test sending a message in a conversation"""
        api_client.force_authenticate(user=employer_user)
        url = reverse('conversation-send-message', kwargs={'pk': conversation.id})
        data = {
            'content': 'Hello, this is a test message'
        }
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert Message.objects.filter(content='Hello, this is a test message').exists()
    
    def test_list_messages(self, api_client, employer_user, conversation, message):
        """Test listing messages in a conversation"""
        api_client.force_authenticate(user=employer_user)
        url = reverse('conversation-messages', kwargs={'pk': conversation.id})
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        # Since we're directly getting the messages, not paginated
        assert len(response.data) == 1
        assert response.data[0]['content'] == message.content
    
    def test_notifications_created(self, api_client, employer_user, professional_user, conversation):
        """Test notifications are created when a message is sent"""
        api_client.force_authenticate(user=employer_user)
        url = reverse('conversation-send-message', kwargs={'pk': conversation.id})
        data = {
            'content': 'Hello, this is a test message'
        }
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert Notification.objects.filter(
            recipient=professional_user,
            notification_type='message'
        ).exists()
    
    def test_mark_notification_as_read(self, api_client, professional_user, notification):
        """Test marking a notification as read"""
        api_client.force_authenticate(user=professional_user)
        url = reverse('notification-mark-as-read', kwargs={'pk': notification.id})
        response = api_client.post(url, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        notification.refresh_from_db()
        assert notification.read is True