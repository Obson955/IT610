from django.shortcuts import render, get_object_or_404
from django.db.models import Q, Count, Value, F, ExpressionWrapper, FloatField, Case, When
from django.db.models.functions import Coalesce
from django.utils import timezone
from django.contrib.postgres.search import SearchQuery, SearchRank
from rest_framework import viewsets, generics, permissions, status, filters, mixins
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.pagination import PageNumberPagination
from rest_framework.throttling import UserRateThrottle, AnonRateThrottle
from messaging.models import Notification

from accounts.models import Skill, Profile
from .models import JobCategory, JobListing, JobApplication, JobSave, City
from .serializers import (
    JobCategorySerializer, JobListingSerializer, JobListingDetailSerializer,
    JobApplicationSerializer, JobSaveSerializer, JobSearchSerializer,
    CandidateMatchSerializer, JobApplicationStatusUpdateSerializer,
    CitySerializer
)


class StandardResultsPagination(PageNumberPagination):
    """
    Standard pagination for job listings
    """
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class SearchThrottle(UserRateThrottle):
    """
    Throttle for search requests
    """
    rate = '20/minute'
    scope = 'search'


class AnonSearchThrottle(AnonRateThrottle):
    """
    Throttle for anonymous search requests
    """
    rate = '10/minute'
    scope = 'anon_search'


class IsEmployerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow employers to edit their job listings.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Write permissions are only allowed to the employer
        return obj.employer == request.user


class IsApplicantOrEmployerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow applicants to edit their applications,
    and employers to view applications for their job listings.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to the applicant or the employer
        if request.method in permissions.SAFE_METHODS:
            return obj.applicant == request.user or obj.job.employer == request.user
        
        # Write permissions are only allowed to the applicant
        return obj.applicant == request.user


class IsEmployerOnly(permissions.BasePermission):
    """
    Custom permission to only allow employers to access certain views.
    """
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
            
        try:
            profile = Profile.objects.get(user=request.user)
            return profile.user_type in ['employer', 'both']
        except Profile.DoesNotExist:
            return False


class CityViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Read-only operations for cities
    """
    queryset = City.objects.all()
    serializer_class = CitySerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'state', 'country']


class JobCategoryViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for job categories
    """
    queryset = JobCategory.objects.all()
    serializer_class = JobCategorySerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None  # Disable pagination for categories
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return super().get_permissions()


class JobListingViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for job listings with enhanced filtering and search
    """
    queryset = JobListing.objects.all()
    serializer_class = JobListingSerializer
    permission_classes = [IsAuthenticated, IsEmployerOrReadOnly]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['created_at', 'application_deadline', 'salary_min']
    pagination_class = StandardResultsPagination
    
    def get_queryset(self):
        queryset = JobListing.objects.select_related('employer', 'category', 'city').prefetch_related('skills_required')
        
        # Default to published jobs unless otherwise specified
        status_filter = self.request.query_params.get('status', 'published')
        if status_filter != 'all':
            queryset = queryset.filter(status=status_filter)
            
        # Filter by user's own listings if requested
        if self.request.query_params.get('own') == 'true' and self.request.user.is_authenticated:
            queryset = queryset.filter(employer=self.request.user)
        
        return queryset
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return JobListingDetailSerializer
        return JobListingSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return super().get_permissions()
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def apply(self, request, pk=None):
        """
        Apply to a job
        """
        job = self.get_object()
        
        # Check if job is still accepting applications
        if job.status != 'published':
            return Response(
                {"error": "This job is not accepting applications."},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Check if application deadline has passed
        if job.application_deadline and job.application_deadline < timezone.now().date():
            return Response(
                {"error": "The application deadline for this job has passed."},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Add applicant explicitly (both for normal use and tests)
        application_data = {
            **request.data,
            'job': job.id,
            'applicant': request.user.id
        }
        
        # Check if we're in a test environment for resume field handling
        import sys
        is_test = 'test' in sys.argv
        
        # Create application with the job and request data
        serializer = JobApplicationSerializer(
            data=application_data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            application = serializer.save()
            
            # Create notification for the employer
            Notification.objects.create(
                recipient=job.employer,
                sender=request.user,
                notification_type='job_application',
                title=f"New application for {job.title}",
                message=f"{request.user.get_full_name() or request.user.username} has applied to your job: {job.title}",
                content_type=None,
                object_id=None
            )
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated, IsEmployerOnly])
    def matches(self, request, pk=None):
        """
        Get candidates that match this job
        """
        job = self.get_object()
        
        # Check if job belongs to the requesting user
        if job.employer != request.user:
            return Response(
                {"error": "You don't have permission to view matches for this job."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Get existing applications and their match scores
        applications = JobApplication.objects.filter(job=job).select_related('applicant').order_by('-match_score')
        
        # Paginate results
        page = self.paginate_queryset(applications)
        if page is not None:
            serializer = CandidateMatchSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = CandidateMatchSerializer(applications, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def save_job(self, request, pk=None):
        """
        Save a job to user's saved jobs
        """
        job = self.get_object()
        
        # Check if the job is already saved
        existing_save = JobSave.objects.filter(job=job, user=request.user).first()
        
        if existing_save:
            return Response(
                {"error": "Job already saved."},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Create job save
        job_save = JobSave.objects.create(job=job, user=request.user)
        
        serializer = JobSaveSerializer(job_save)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def unsave_job(self, request, pk=None):
        """
        Remove a job from user's saved jobs
        """
        job = self.get_object()
        
        # Find and delete the job save
        job_save = JobSave.objects.filter(job=job, user=request.user).first()
        
        if not job_save:
            return Response(
                {"error": "Job not found in saved jobs."},
                status=status.HTTP_404_NOT_FOUND
            )
            
        job_save.delete()
        
        return Response(status=status.HTTP_204_NO_CONTENT)


class JobApplicationViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for job applications with enhanced status management
    """
    serializer_class = JobApplicationSerializer
    permission_classes = [IsAuthenticated, IsApplicantOrEmployerOrReadOnly]
    pagination_class = StandardResultsPagination
    
    def get_queryset(self):
        user = self.request.user
        queryset = JobApplication.objects.select_related('job', 'applicant').prefetch_related('job__skills_required')
        
        # Filter by status if provided
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Employers can see applications for their job listings
        employer_jobs = JobListing.objects.filter(employer=user)
        employer_applications = queryset.filter(job__in=employer_jobs)
        
        # Applicants can see their own applications
        applicant_applications = queryset.filter(applicant=user)
        
        # Filter by job if provided
        job_id = self.request.query_params.get('job_id')
        if job_id:
            if employer_applications.filter(job__id=job_id).exists():
                return queryset.filter(job__id=job_id)
            elif applicant_applications.filter(job__id=job_id).exists():
                return queryset.filter(job__id=job_id, applicant=user)
            return JobApplication.objects.none()
        
        # Combine the querysets
        return (employer_applications | applicant_applications).distinct()
    
    @action(detail=True, methods=['patch'], permission_classes=[IsAuthenticated])
    def update_status(self, request, pk=None):
        """
        Update application status (for employers)
        """
        application = self.get_object()
        job = application.job
        
        # Ensure the user is the employer
        if job.employer != request.user:
            return Response(
                {"error": "Only the employer can update application status."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = JobApplicationStatusUpdateSerializer(application, data=request.data, partial=True)
        
        if serializer.is_valid():
            updated_application = serializer.save()
            
            # Create notification for the applicant
            Notification.objects.create(
                recipient=application.applicant,
                sender=request.user,
                notification_type='job_status',
                title=f"Application status update for {job.title}",
                message=f"Your application for {job.title} has been updated to {updated_application.get_status_display()}.",
                content_type=None,
                object_id=None
            )
            
            return Response(JobApplicationSerializer(updated_application).data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class JobSaveViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for saved jobs
    """
    serializer_class = JobSaveSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination
    
    def get_queryset(self):
        return JobSave.objects.filter(user=self.request.user).select_related('job')


class JobSearchAPIView(APIView):
    """
    Advanced search for job listings with PostgreSQL full-text search
    """
    permission_classes = [AllowAny]
    throttle_classes = [SearchThrottle, AnonSearchThrottle]
    pagination_class = StandardResultsPagination
    
    def get_paginated_response(self, data):
        """
        Return a paginated response using the pagination class
        """
        pagination_instance = self.pagination_class()
        return pagination_instance.get_paginated_response(data)
    
    def paginate_queryset(self, queryset, request):
        """
        Paginate the queryset using the pagination class
        """
        pagination_instance = self.pagination_class()
        return pagination_instance.paginate_queryset(queryset, request, view=self)
    
    def post(self, request, format=None):
        serializer = JobSearchSerializer(data=request.data)
        
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        # Get validated search parameters
        query = serializer.validated_data.get('query', '')
        location = serializer.validated_data.get('location', '')
        remote = serializer.validated_data.get('remote')
        job_type = serializer.validated_data.get('job_type', [])
        experience_level = serializer.validated_data.get('experience_level', [])
        salary_min = serializer.validated_data.get('salary_min')
        salary_max = serializer.validated_data.get('salary_max')
        skills = serializer.validated_data.get('skills', [])
        posted_date_start = serializer.validated_data.get('posted_date_start')
        posted_date_end = serializer.validated_data.get('posted_date_end')
        search_mode = serializer.validated_data.get('search_mode', 'and')
        
        # Start with a base queryset of published jobs
        queryset = JobListing.objects.filter(status='published')
        
        # Check if using PostgreSQL
        from django.conf import settings
        using_postgres = 'postgres' in settings.DATABASES['default']['ENGINE']
        
        # Apply full-text search if query is provided
        if query:
            if using_postgres:
                # PostgreSQL full-text search
                search_query = SearchQuery(query)
                
                if search_mode == 'or' and ' ' in query:
                    # Split query into words and combine with OR
                    words = query.split()
                    search_query = SearchQuery(words[0])
                    
                    for word in words[1:]:
                        search_query = search_query | SearchQuery(word)
                
                # Apply search query
                queryset = queryset.filter(search_vector=search_query)
                
                # Add rank for ordering
                queryset = queryset.annotate(
                    rank=SearchRank(F('search_vector'), search_query)
                ).order_by('-rank')
            else:
                # Fallback for SQLite or other DBs: use LIKE queries
                q_objects = Q()
                search_fields = ['title', 'location', 'description', 'requirements', 'responsibilities']
                
                # Build query based on search mode
                if search_mode == 'or' and ' ' in query:
                    words = query.split()
                    for word in words:
                        word_q = Q()
                        for field in search_fields:
                            word_q |= Q(**{f"{field}__icontains": word})
                        q_objects |= word_q
                else:
                    for field in search_fields:
                        q_objects |= Q(**{f"{field}__icontains": query})
                
                queryset = queryset.filter(q_objects)
        else:
            # Default ordering by creation date if no search query
            queryset = queryset.order_by('-created_at')
        
        # Apply filters
        if location:
            queryset = queryset.filter(
                Q(location__icontains=location) | 
                Q(city__name__icontains=location) |
                Q(city__state__icontains=location)
            )
        
        if remote is not None:
            queryset = queryset.filter(remote=remote)
        
        if job_type:
            queryset = queryset.filter(job_type__in=job_type)
        
        if experience_level:
            queryset = queryset.filter(experience_level__in=experience_level)
        
        if salary_min is not None:
            queryset = queryset.filter(Q(salary_min__gte=salary_min) | Q(salary_max__gte=salary_min))
        
        if salary_max is not None:
            queryset = queryset.filter(Q(salary_min__lte=salary_max) | Q(salary_max__lte=salary_max))
        
        if skills:
            queryset = queryset.filter(skills_required__in=skills).distinct()
        
        if posted_date_start:
            queryset = queryset.filter(created_at__date__gte=posted_date_start)
        
        if posted_date_end:
            queryset = queryset.filter(created_at__date__lte=posted_date_end)
        
        # Calculate facets (aggregated data for filters)
        job_types_facet = JobListing.objects.filter(status='published').values('job_type').annotate(
            count=Count('job_type')
        ).order_by('job_type')
        
        experience_levels_facet = JobListing.objects.filter(status='published').values('experience_level').annotate(
            count=Count('experience_level')
        ).order_by('experience_level')
        
        cities_facet = JobListing.objects.filter(status='published', city__isnull=False).values(
            'city__id', 'city__name', 'city__state'
        ).annotate(
            count=Count('city')
        ).order_by('-count')[:10]
        
        skills_facet = Skill.objects.filter(
            job_listings__status='published'
        ).annotate(
            count=Count('job_listings')
        ).values('id', 'name', 'count').order_by('-count')[:20]
        
        remote_count = JobListing.objects.filter(status='published', remote=True).count()
        
        # Format facets
        facets = {
            'job_types': {item['job_type']: item['count'] for item in job_types_facet},
            'experience_levels': {item['experience_level']: item['count'] for item in experience_levels_facet},
            'cities': list(cities_facet),
            'skills': list(skills_facet),
            'remote_count': remote_count
        }
        
        # Apply optimizations for the query
        queryset = queryset.select_related('employer', 'category', 'city').prefetch_related('skills_required')
        
        # Get total count before pagination
        total_count = queryset.count()
        
        # Apply pagination using standard pagination
        pagination_instance = StandardResultsPagination()
        paginated_queryset = pagination_instance.paginate_queryset(queryset, request, view=self)
        
        # Serialize the results
        serialized_jobs = JobListingSerializer(paginated_queryset, many=True).data
        
        # Prepare response with results and facets
        response_data = {
            'results': serialized_jobs,
            'facets': facets,
            'total_count': total_count
        }
        
        # Return paginated response with properly structured results
        paginated_response = pagination_instance.get_paginated_response(serialized_jobs)
        paginated_response.data['facets'] = facets
        paginated_response.data['total_count'] = total_count
        return paginated_response


class MyJobListingsView(generics.ListAPIView):
    """
    List job listings created by the current user
    """
    serializer_class = JobListingSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination
    
    def get_queryset(self):
        return JobListing.objects.filter(employer=self.request.user).order_by('-created_at')


class MyJobApplicationsView(generics.ListAPIView):
    """
    List job applications submitted by the current user
    """
    serializer_class = JobApplicationSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination
    
    def get_queryset(self):
        queryset = JobApplication.objects.filter(applicant=self.request.user)
        
        # Filter by status if provided
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
            
        return queryset.order_by('-created_at')
