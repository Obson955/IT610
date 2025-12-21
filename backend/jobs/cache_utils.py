"""
Redis caching utilities for the jobs app.
This demonstrates how to use Redis caching to improve performance.
"""

from django.core.cache import cache
from django.conf import settings


def get_cached_jobs(cache_key='active_jobs_list', timeout=300):
    """
    Get jobs from cache or return None if not cached.
    
    Args:
        cache_key: The key to use for caching
        timeout: Cache timeout in seconds (default: 5 minutes)
    
    Returns:
        Cached data or None
    """
    return cache.get(cache_key)


def set_cached_jobs(data, cache_key='active_jobs_list', timeout=300):
    """
    Store jobs data in cache.
    
    Args:
        data: The data to cache
        cache_key: The key to use for caching
        timeout: Cache timeout in seconds (default: 5 minutes)
    """
    cache.set(cache_key, data, timeout)


def invalidate_job_cache():
    """
    Clear all job-related caches when jobs are created, updated, or deleted.
    Call this in your views after modifying job data.
    """
    cache.delete('active_jobs_list')
    cache.delete_pattern('job_detail_*')
    cache.delete_pattern('employer_jobs_*')


def get_or_set_cache(cache_key, callable_func, timeout=300):
    """
    Generic cache getter/setter. Gets from cache or executes function and caches result.
    
    Args:
        cache_key: The key to use for caching
        callable_func: Function to call if cache miss
        timeout: Cache timeout in seconds (default: 5 minutes)
    
    Returns:
        Cached or freshly computed data
    
    Example:
        jobs = get_or_set_cache(
            'active_jobs',
            lambda: Job.objects.filter(is_active=True),
            timeout=600
        )
    """
    data = cache.get(cache_key)
    if data is None:
        data = callable_func()
        cache.set(cache_key, data, timeout)
    return data
