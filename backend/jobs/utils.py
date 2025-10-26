from django.core.management import call_command
from django.db import connection
import logging

logger = logging.getLogger(__name__)

def setup_search_indexes():
    """
    Updates search vectors for all job listings. Call this in production after migrations.
    """
    try:
        # Check if the search_vector column exists
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT column_name
                FROM information_schema.columns 
                WHERE table_name='jobs_joblisting' AND column_name='search_vector';
            """)
            if cursor.fetchone():
                logger.info("Updating search vectors for jobs...")
                call_command('update_search_vectors', verbosity=0)
                logger.info("Search vectors updated successfully")
    except Exception as e:
        logger.error(f"Error updating search vectors: {e}")

def compute_job_matches():
    """
    Computes match scores between job listings and candidate profiles.
    """
    try:
        logger.info("Computing job matches...")
        call_command('compute_matches', verbosity=0, days=30)
        logger.info("Job matches computed successfully")
    except Exception as e:
        logger.error(f"Error computing job matches: {e}")