from django.core.management.base import BaseCommand
from accounts.models import Profile
from django.contrib.auth.models import User

class Command(BaseCommand):
    help = 'Check user types in profiles'

    def handle(self, *args, **kwargs):
        profiles = Profile.objects.all()
        
        self.stdout.write(self.style.SUCCESS(f'Total users: {profiles.count()}'))
        self.stdout.write('-' * 40)
        
        # Count users by type
        type_counts = {
            'freelancer': 0,
            'employer': 0,
            'both': 0,
            'None': 0
        }
        
        # Check each profile
        for profile in profiles:
            user_type = profile.user_type
            if user_type in type_counts:
                type_counts[user_type] += 1
            else:
                type_counts['None'] += 1
            
            self.stdout.write(f'User: {profile.user.username}, Type: {user_type}')
        
        self.stdout.write('-' * 40)
        self.stdout.write('User Type Counts:')
        for user_type, count in type_counts.items():
            self.stdout.write(f'{user_type}: {count}')