from django.core.management.base import BaseCommand
from django.db import connection
from django.conf import settings
from jobs.models import JobListing


class Command(BaseCommand):
    help = 'Updates search vectors for all job listings'

    def handle(self, *args, **kwargs):
        self.stdout.write("Updating search vectors for all job listings...")
        
        # Get the count of job listings before updating
        count = JobListing.objects.count()
        self.stdout.write(f"Found {count} job listings to update.")
        
        updated = 0
        
        # Check if we're using PostgreSQL
        using_postgres = 'postgres' in settings.DATABASES['default']['ENGINE']
        
        if using_postgres:
            # Update search vectors manually using SQL for efficiency
            with connection.cursor() as cursor:
                cursor.execute("""
                UPDATE jobs_joblisting
                SET search_vector = (
                    setweight(to_tsvector('english', COALESCE(title, '')), 'A') ||
                    setweight(to_tsvector('english', COALESCE(company_name, '')), 'B') ||
                    setweight(to_tsvector('english', COALESCE(location, '')), 'C') ||
                    setweight(to_tsvector('english', COALESCE(description, '')), 'D') ||
                    setweight(to_tsvector('english', COALESCE(requirements, '')), 'C') ||
                    setweight(to_tsvector('english', COALESCE(responsibilities, '')), 'C')
                )
                WHERE search_vector IS NULL OR search_vector = ''
                """)
                updated = cursor.rowcount
        else:
            # For SQLite or other databases, just mark that we processed the job listings
            # This doesn't actually update the search vector, but prevents errors in development
            self.stdout.write(self.style.WARNING(
                "Full-text search requires PostgreSQL. Running in compatibility mode for development."
            ))
            
            # For testing purposes, we'll just set a dummy value
            jobs = JobListing.objects.all()
            for job in jobs:
                # In SQLite, we just store a space as a placeholder
                # The actual search will use LIKE queries instead of vector search
                job.search_vector = " "
                job.save(update_fields=['search_vector'])
                updated += 1
        
        self.stdout.write(self.style.SUCCESS(f"Successfully processed {updated} job listings."))