import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.mark.django_db
class TestAuthentication:
    def test_user_registration(self, client):
        """Test user registration endpoint"""
        url = reverse('register')
        data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'testpassword123',
            'password2': 'testpassword123',  # Adding required password confirmation field
            'first_name': 'Test',
            'last_name': 'User',
        }
        response = client.post(url, data, content_type='application/json')
        assert response.status_code == status.HTTP_201_CREATED
        # The registration endpoint doesn't return a token, just checks if user was created
        assert User.objects.filter(username='testuser').exists()
        assert User.objects.filter(username='testuser').exists()
    
    def test_user_login(self, client):
        """Test user login endpoint"""
        # Create a user
        user = User.objects.create_user(
            username='testuser', 
            email='test@example.com', 
            password='testpassword123'
        )
        
        url = reverse('login')
        data = {
            'username': 'testuser',
            'password': 'testpassword123'
        }
        response = client.post(url, data, content_type='application/json')
        assert response.status_code == status.HTTP_200_OK
        assert 'token' in response.data
    
    def test_user_logout(self, api_client):
        """Test user logout endpoint"""
        # Create a user and authenticate
        user = User.objects.create_user(
            username='testuser', 
            email='test@example.com', 
            password='testpassword123'
        )
        # Create a token for the user
        from rest_framework.authtoken.models import Token
        token = Token.objects.create(user=user)
        # Authenticate with the token
        api_client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        
        url = reverse('logout')
        response = api_client.post(url)
        assert response.status_code == status.HTTP_200_OK
    
    def test_profile_retrieve(self, api_client):
        """Test retrieving user profile"""
        # Create a user and authenticate
        user = User.objects.create_user(
            username='testuser', 
            email='test@example.com', 
            password='testpassword123'
        )
        api_client.force_authenticate(user=user)
        
        url = reverse('profile')
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['user']['id'] == user.id
        assert response.data['user']['username'] == user.username
    
    def test_unauthorized_access(self, client):
        """Test unauthorized access to protected endpoint"""
        url = reverse('profile')
        response = client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED