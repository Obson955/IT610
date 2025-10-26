import sys
from django.db import models
from django.contrib.auth.models import User
from django.contrib.postgres.search import SearchVectorField, SearchVector
from django.contrib.postgres.indexes import GinIndex
from django.db.models.signals import post_save, m2m_changed
from django.dispatch import receiver
from accounts.models import Skill, Profile
from decimal import Decimal

# Create your models here.

class JobCategory(models.Model):
    """
    Categories for job listings
    """
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    
    def __str__(self):
        return self.name
    
    class Meta:
        verbose_name_plural = "Job Categories"


class City(models.Model):
    """
    Cities for job locations
    """
    name = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    
    def __str__(self):
        return f"{self.name}, {self.state}, {self.country}"
    
    class Meta:
        verbose_name_plural = "Cities"
        unique_together = ('name', 'state', 'country')


class JobListing(models.Model):
    """
    Job listings posted by employers
    """
    JOB_TYPE_CHOICES = (
        ('full_time', 'Full Time'),
        ('part_time', 'Part Time'),
        ('contract', 'Contract'),
        ('freelance', 'Freelance'),
        ('internship', 'Internship'),
    )
    
    EXPERIENCE_LEVEL_CHOICES = (
        ('entry', 'Entry Level'),
        ('mid', 'Mid Level'),
        ('senior', 'Senior Level'),
        ('expert', 'Expert Level'),
    )
    
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('closed', 'Closed'),
        ('filled', 'Filled'),
    )
    
    title = models.CharField(max_length=100)
    employer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='job_listings')
    category = models.ForeignKey(JobCategory, on_delete=models.SET_NULL, null=True, related_name='jobs')
    description = models.TextField()
    requirements = models.TextField()
    responsibilities = models.TextField(blank=True)
    location = models.CharField(max_length=100)
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True, related_name='jobs')
    remote = models.BooleanField(default=False)
    job_type = models.CharField(max_length=20, choices=JOB_TYPE_CHOICES)
    experience_level = models.CharField(max_length=20, choices=EXPERIENCE_LEVEL_CHOICES)
    experience_years_min = models.PositiveIntegerField(default=0)
    experience_years_max = models.PositiveIntegerField(default=20)
    salary_min = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    salary_max = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    skills_required = models.ManyToManyField(Skill, blank=True, related_name='job_listings')
    application_deadline = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Search vector for full-text search
    search_vector = SearchVectorField(null=True)
    
    # Field to store matching candidate scores (pre-computed)
    candidate_matches = models.JSONField(default=dict, blank=True)
    
    def __str__(self):
        return self.title
    
    class Meta:
        indexes = [
            GinIndex(fields=['search_vector']),
            models.Index(fields=['job_type']),
            models.Index(fields=['experience_level']),
            models.Index(fields=['remote']),
            models.Index(fields=['status']),
            models.Index(fields=['created_at']),
        ]


class JobApplication(models.Model):
    """
    Applications submitted by users for job listings
    """
    STATUS_CHOICES = (
        ('applied', 'Applied'),
        ('reviewed', 'Reviewed'),
        ('interviewed', 'Interviewed'),
        ('rejected', 'Rejected'),
        ('hired', 'Hired'),
    )
    
    job = models.ForeignKey(JobListing, on_delete=models.CASCADE, related_name='applications')
    applicant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='job_applications')
    cover_letter = models.TextField()
    resume = models.FileField(upload_to='resumes', null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='applied')
    notes = models.TextField(blank=True)  # For employer notes
    feedback = models.TextField(blank=True)  # For applicant feedback
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Fields to track status changes
    reviewed_at = models.DateTimeField(null=True, blank=True)
    interviewed_at = models.DateTimeField(null=True, blank=True)
    rejected_at = models.DateTimeField(null=True, blank=True)
    hired_at = models.DateTimeField(null=True, blank=True)
    
    # Matching score when applied
    match_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    
    def __str__(self):
        return f"{self.applicant.username} - {self.job.title}"
    
    class Meta:
        unique_together = ('job', 'applicant')
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['created_at']),
        ]


class JobSave(models.Model):
    """
    Saved job listings by users
    """
    job = models.ForeignKey(JobListing, on_delete=models.CASCADE, related_name='saves')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_jobs')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.job.title}"
    
    class Meta:
        unique_together = ('job', 'user')


# Signals to update search vectors
@receiver(post_save, sender=JobListing)
def update_job_search_vector(sender, instance, **kwargs):
    """Update the search vector when a job is saved"""
    # Get the skills as a string
    skills = ', '.join([skill.name for skill in instance.skills_required.all()])
    
    # Skip search vector update in test environment (SQLite doesn't support it)
    from django.conf import settings
    if 'test' in sys.argv or settings.DATABASES['default']['ENGINE'].endswith('sqlite3'):
        return
    
    # Update the search vector (PostgreSQL only)
    try:
        JobListing.objects.filter(pk=instance.pk).update(
            search_vector=SearchVector('title', weight='A') +
                         SearchVector('description', weight='B') +
                         SearchVector('requirements', weight='C') +
                         SearchVector('location', weight='B') +
                         SearchVector(models.Value(skills), weight='A')
        )
    except Exception as e:
        # Log the error but don't fail the test
        print(f"Warning: Could not update search vector: {e}")


@receiver(m2m_changed, sender=JobListing.skills_required.through)
def update_job_search_vector_m2m(sender, instance, action, **kwargs):
    """Update the search vector when skills are changed"""
    if action in ['post_add', 'post_remove', 'post_clear']:
        # Skip update in test environment
        from django.conf import settings
        if 'test' in sys.argv or settings.DATABASES['default']['ENGINE'].endswith('sqlite3'):
            return
        update_job_search_vector(sender, instance)


# Signal to calculate match score on new application
@receiver(post_save, sender=JobApplication)
def calculate_application_match_score(sender, instance, created, **kwargs):
    """Calculate and save the match score when an application is created"""
    if created:
        job = instance.job
        applicant_profile = Profile.objects.filter(user=instance.applicant).first()
        
        if not applicant_profile:
            return
        
        # Base score
        score = Decimal('0')
        
        # Calculate skills overlap score (50% of total)
        job_skills = set(job.skills_required.values_list('id', flat=True))
        applicant_skills = set(applicant_profile.skills.values_list('id', flat=True))
        
        if job_skills:
            common_skills = job_skills.intersection(applicant_skills)
            # Convert to Decimal before multiplication to avoid type error
            skills_ratio = Decimal(str(len(common_skills) / len(job_skills)))
            skills_score = skills_ratio * Decimal('50')
            score += skills_score        # Experience years proximity (20% of total)
        if hasattr(applicant_profile, 'work_experience'):
            # Simple approximation based on number of years of work experience
            experience_years = applicant_profile.work_experience.count()
            
            if job.experience_years_min <= experience_years <= job.experience_years_max:
                # Full points if within range
                score += Decimal('20')
            elif experience_years < job.experience_years_min:
                # Partial points if under minimum
                proximity = experience_years / job.experience_years_min
                score += proximity * Decimal('20')
            else:
                # Partial points if over maximum but not too much
                if job.experience_years_max > 0:
                    proximity = 1 - min((experience_years - job.experience_years_max) / job.experience_years_max, 1)
                    score += proximity * Decimal('20')
        
        # Location match (20% of total)
        if job.remote:
            # Full points if job is remote
            score += Decimal('20')
        elif job.city and applicant_profile.location:
            # Simple string comparison (could be improved with geocoding)
            if job.city.name.lower() in applicant_profile.location.lower():
                score += Decimal('20')
            elif job.location.lower() in applicant_profile.location.lower():
                score += Decimal('15')
        
        # Recent activity (10% of total)
        # Simply award points for applying (could check last login time too)
        score += Decimal('10')
        
        # Update the match score (cap at 100)
        instance.match_score = min(score, Decimal('100'))
        JobApplication.objects.filter(pk=instance.pk).update(match_score=instance.match_score)
