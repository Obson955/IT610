from django.shortcuts import render, get_object_or_404
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken

from .models import Profile, Skill, Education, WorkExperience, Portfolio
from .serializers import (
    UserSerializer, ProfileSerializer, RegisterSerializer, 
    ChangePasswordSerializer, ProfileUpdateSerializer, UserUpdateSerializer,
    SkillSerializer, EducationSerializer, WorkExperienceSerializer, PortfolioSerializer
)


class RegisterView(generics.CreateAPIView):
    """
    Register a new user
    """
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer


class CustomAuthToken(ObtainAuthToken):
    """
    Custom token authentication with user info
    """
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user_id': user.pk,
            'email': user.email,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
        })


class LogoutView(APIView):
    """
    Logout and delete token
    """
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        try:
            request.user.auth_token.delete()
            return Response({"message": "Successfully logged out."}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(generics.UpdateAPIView):
    """
    Change password for authenticated user
    """
    serializer_class = ChangePasswordSerializer
    permission_classes = [IsAuthenticated]
    
    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        if not user.check_password(serializer.data.get("old_password")):
            return Response({"old_password": ["Wrong password."]}, status=status.HTTP_400_BAD_REQUEST)
        
        user.set_password(serializer.data.get("new_password"))
        user.save()
        
        return Response({"message": "Password updated successfully."}, status=status.HTTP_200_OK)


class ProfileView(APIView):
    """
    Get or update user profile
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        profile = get_object_or_404(Profile, user=request.user)
        serializer = ProfileSerializer(profile)
        return Response(serializer.data)
    
    def put(self, request):
        profile = get_object_or_404(Profile, user=request.user)
        user = request.user
        
        # Handle skills separately if provided
        skills_data = request.data.get('skills', None)
        
        # Handle work experience and education separately
        work_experience_data = request.data.get('work_experience', None)
        education_data = request.data.get('education', None)
        
        profile_serializer = ProfileUpdateSerializer(profile, data=request.data, partial=True)
        user_serializer = UserUpdateSerializer(user, data=request.data, partial=True)
        
        if profile_serializer.is_valid() and user_serializer.is_valid():
            profile_serializer.save()
            user_serializer.save()
            
            # Handle skills update
            if skills_data is not None:
                # Clear existing skills
                profile.skills.clear()
                
                # Add new skills
                for skill_item in skills_data:
                    # Handle both string format and object format
                    skill_name = skill_item if isinstance(skill_item, str) else skill_item.get('name')
                    if skill_name:
                        # Get or create skill
                        skill, created = Skill.objects.get_or_create(name=skill_name)
                        profile.skills.add(skill)
            
            # Handle work experience update
            if work_experience_data is not None:
                # Clear existing work experiences
                WorkExperience.objects.filter(profile=profile).delete()
                
                # Add new work experiences
                for exp_data in work_experience_data:
                    WorkExperience.objects.create(
                        profile=profile,
                        company=exp_data.get('company'),
                        position=exp_data.get('position'),
                        location=exp_data.get('location', ''),
                        start_date=exp_data.get('start_date'),
                        end_date=exp_data.get('end_date'),
                        current=exp_data.get('current', False),
                        description=exp_data.get('description', '')
                    )
            
            # Handle education update
            if education_data is not None:
                # Clear existing education entries
                Education.objects.filter(profile=profile).delete()
                
                # Add new education entries
                for edu_data in education_data:
                    Education.objects.create(
                        profile=profile,
                        institution=edu_data.get('institution'),
                        degree=edu_data.get('degree'),
                        field_of_study=edu_data.get('field_of_study', ''),
                        start_date=edu_data.get('start_date'),
                        end_date=edu_data.get('end_date'),
                        current=edu_data.get('current', False),
                        description=edu_data.get('description', '')
                    )
            
            return Response(ProfileSerializer(profile).data)
        
        errors = {}
        if not profile_serializer.is_valid():
            errors.update(profile_serializer.errors)
        if not user_serializer.is_valid():
            errors.update(user_serializer.errors)
        
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(generics.RetrieveAPIView):
    """
    Get another user's profile
    """
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated]
    
    def get_object(self):
        username = self.kwargs.get('username')
        user = get_object_or_404(User, username=username)
        return get_object_or_404(Profile, user=user)


class SkillViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for skills
    """
    serializer_class = SkillSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None  # Disable pagination for skills
    
    def get_queryset(self):
        # If 'all' parameter is provided, return all skills
        if self.request.query_params.get('all') == 'true':
            return Skill.objects.all().order_by('name')
        
        # Otherwise, return user's profile skills
        return Skill.objects.filter(profile=self.request.user.profile)
    
    def perform_create(self, serializer):
        skill = serializer.save()
        self.request.user.profile.skills.add(skill)


class EducationViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for education
    """
    serializer_class = EducationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Education.objects.filter(profile=self.request.user.profile)
    
    def perform_create(self, serializer):
        serializer.save(profile=self.request.user.profile)


class WorkExperienceViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for work experience
    """
    serializer_class = WorkExperienceSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return WorkExperience.objects.filter(profile=self.request.user.profile)
    
    def perform_create(self, serializer):
        serializer.save(profile=self.request.user.profile)


class PortfolioViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for portfolio items
    """
    serializer_class = PortfolioSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Portfolio.objects.filter(profile=self.request.user.profile)
    
    def perform_create(self, serializer):
        serializer.save(profile=self.request.user.profile)
