from django.core.management.base import BaseCommand
from accounts.models import Profile
from django.contrib.auth.models import User

class Command(BaseCommand):
    help = 'Update user types for profiles that have no specified user_type'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be updated without actually updating the database',
        )

    def handle(self, *args, **kwargs):
        dry_run = kwargs['dry_run']
        
        # Get all profiles where user_type is empty or None (shouldn't happen given the default, but just in case)
        profiles_to_update = Profile.objects.filter(user_type='')
        
        if dry_run:
            self.stdout.write(self.style.WARNING(f'DRY RUN: Would update {profiles_to_update.count()} profiles'))
        else:
            self.stdout.write(self.style.SUCCESS(f'Updating {profiles_to_update.count()} profiles'))
        
        # Update each profile
        for profile in profiles_to_update:
            if dry_run:
                self.stdout.write(f'Would update {profile.user.username} from "{profile.user_type}" to "both"')
            else:
                old_type = profile.user_type
                profile.user_type = 'both'  # Use 'both' as the default for existing users
                profile.save()
                self.stdout.write(f'Updated {profile.user.username} from "{old_type}" to "{profile.user_type}"')
        
        if not dry_run:
            self.stdout.write(self.style.SUCCESS('Done updating user types'))