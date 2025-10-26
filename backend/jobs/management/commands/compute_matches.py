from django.core.management.base import BaseCommand
from django.db import connection
from django.utils import timezone
from jobs.models import JobListing, JobApplication, Profile
import time


class Command(BaseCommand):
    help = 'Computes match scores between job listings and candidate profiles'

    def add_arguments(self, parser):
        parser.add_argument(
            '--days',
            type=int,
            default=30,
            help='Number of days back to consider active jobs (default: 30)'
        )
        parser.add_argument(
            '--limit',
            type=int,
            default=None,
            help='Limit the number of jobs to process'
        )
        parser.add_argument(
            '--job-id',
            type=int,
            default=None,
            help='Process only a specific job ID'
        )

    def handle(self, *args, **kwargs):
        days = kwargs['days']
        limit = kwargs['limit']
        job_id = kwargs['job_id']
        
        self.stdout.write(f"Computing match scores for jobs...")
        start_time = time.time()
        
        # Base query for active job listings
        active_date = timezone.now() - timezone.timedelta(days=days)
        jobs_queryset = JobListing.objects.filter(
            status='published',
            created_at__gte=active_date
        )
        
        # Apply job_id filter if specified
        if job_id:
            jobs_queryset = jobs_queryset.filter(id=job_id)
        
        # Apply limit if specified
        if limit:
            jobs_queryset = jobs_queryset[:limit]
        
        # Get total count for reporting
        total_jobs = jobs_queryset.count()
        self.stdout.write(f"Processing {total_jobs} active jobs")
        
        # Get candidate profiles (users with 'professional' type)
        candidates = Profile.objects.filter(user_type__in=['professional', 'both'])
        total_candidates = candidates.count()
        self.stdout.write(f"Found {total_candidates} potential candidates")
        
        job_count = 0
        match_count = 0
        
        # Process each job
        for job in jobs_queryset:
            job_count += 1
            self.stdout.write(f"Processing job {job_count}/{total_jobs}: {job.title} (ID: {job.id})")
            
            # Get required skills for this job
            job_skills = set(job.skills_required.values_list('id', flat=True))
            if not job_skills:
                self.stdout.write(f"  No skills specified for job {job.id}, skipping...")
                continue
            
            # Process each candidate for this job
            job_match_count = 0
            for profile in candidates:
                # Get candidate skills
                candidate_skills = set(profile.skills.values_list('id', flat=True))
                if not candidate_skills:
                    continue
                
                # Calculate match score based on skill overlap
                matched_skills = job_skills.intersection(candidate_skills)
                if not matched_skills:
                    continue
                
                # Calculate scores
                skill_match_percent = len(matched_skills) / len(job_skills) * 100
                overall_score = min(100, skill_match_percent)
                
                # Only store meaningful matches (above 20%)
                if overall_score < 20:
                    continue
                
                # Find or create application if it doesn't exist
                application, created = JobApplication.objects.get_or_create(
                    job=job,
                    applicant=profile.user,
                    defaults={
                        'cover_letter': '',
                        'resume': '',
                        'status': 'draft',
                        'match_score': overall_score
                    }
                )
                
                # Update match score if application exists
                if not created:
                    application.match_score = overall_score
                    application.save(update_fields=['match_score'])
                
                job_match_count += 1
                match_count += 1
            
            self.stdout.write(f"  Created/updated {job_match_count} matches for job {job.id}")
        
        elapsed_time = time.time() - start_time
        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully computed {match_count} matches across {job_count} jobs in {elapsed_time:.2f} seconds"
            )
        )