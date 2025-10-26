from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Create a router for ViewSets
router = DefaultRouter()
router.register(r'categories', views.JobCategoryViewSet, basename='job-category')
router.register(r'listings', views.JobListingViewSet, basename='job-listing')
router.register(r'applications', views.JobApplicationViewSet, basename='job-application')
router.register(r'saved', views.JobSaveViewSet, basename='job-save')
router.register(r'cities', views.CityViewSet, basename='city')

urlpatterns = [
    # Include router URLs
    path('', include(router.urls)),
    
    # Additional endpoints
    path('search/', views.JobSearchAPIView.as_view(), name='job-search'),
    path('my-listings/', views.MyJobListingsView.as_view(), name='my-job-listings'),
    path('my-applications/', views.MyJobApplicationsView.as_view(), name='my-job-applications'),
]
