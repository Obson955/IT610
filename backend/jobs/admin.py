from django.contrib import admin
from .models import JobCategory, City, JobListing, JobApplication, JobSave

@admin.register(JobCategory)
class JobCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'description')
    search_fields = ('name',)

@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ('name', 'state', 'country')
    search_fields = ('name', 'state', 'country')
    list_filter = ('state', 'country')

@admin.register(JobListing)
class JobListingAdmin(admin.ModelAdmin):
    list_display = ('title', 'employer', 'category', 'job_type', 'location', 'status', 'created_at')
    list_filter = ('status', 'job_type', 'remote', 'experience_level')
    search_fields = ('title', 'location', 'description')
    date_hierarchy = 'created_at'

@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = ('job', 'applicant', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('job__title', 'applicant__username')
    date_hierarchy = 'created_at'

@admin.register(JobSave)
class JobSaveAdmin(admin.ModelAdmin):
    list_display = ('job', 'user', 'created_at')
    search_fields = ('job__title', 'user__username')
    date_hierarchy = 'created_at'