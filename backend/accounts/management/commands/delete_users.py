import os
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User

class Command(BaseCommand):
    help = 'Delete test users from the database'

    def add_arguments(self, parser):
        parser.add_argument(
            '--all',
            action='store_true',
            help='Delete all non-superuser users',
        )
        parser.add_argument(
            '--usernames',
            nargs='+',
            type=str,
            help='List of usernames to delete',
        )
        parser.add_argument(
            '--emails',
            nargs='+',
            type=str,
            help='List of emails to delete',
        )
        parser.add_argument(
            '--list',
            action='store_true',
            help='List all users without deleting',
        )

    def handle(self, *args, **options):
        if options['list']:
            self.list_users()
            return

        deleted_count = 0

        # Delete by usernames
        if options['usernames']:
            for username in options['usernames']:
                try:
                    user = User.objects.get(username=username)
                    user_info = f"{user.username} ({user.email})"
                    user.delete()
                    deleted_count += 1
                    self.stdout.write(self.style.SUCCESS(f'Successfully deleted user: {user_info}'))
                except User.DoesNotExist:
                    self.stdout.write(self.style.WARNING(f'User not found: {username}'))

        # Delete by emails
        if options['emails']:
            for email in options['emails']:
                try:
                    user = User.objects.get(email=email)
                    user_info = f"{user.username} ({user.email})"
                    user.delete()
                    deleted_count += 1
                    self.stdout.write(self.style.SUCCESS(f'Successfully deleted user: {user_info}'))
                except User.DoesNotExist:
                    self.stdout.write(self.style.WARNING(f'User not found with email: {email}'))

        # Delete all non-superuser users
        if options['all']:
            users = User.objects.filter(is_superuser=False)
            count = users.count()
            for user in users:
                user_info = f"{user.username} ({user.email})"
                self.stdout.write(self.style.SUCCESS(f'Deleting user: {user_info}'))
            users.delete()
            deleted_count += count
            self.stdout.write(self.style.SUCCESS(f'Deleted {count} non-superuser users'))

        # Summary
        self.stdout.write(self.style.SUCCESS(f'Total users deleted: {deleted_count}'))
        self.list_users()

    def list_users(self):
        self.stdout.write(self.style.NOTICE('\nCurrent users in the database:'))
        users = User.objects.all()
        
        if not users.exists():
            self.stdout.write('No users found')
        
        for user in users:
            self.stdout.write(f'- {user.username} ({user.email})')
            self.stdout.write(f'  Superuser: {user.is_superuser}, Staff: {user.is_staff}')
        
        self.stdout.write(self.style.SUCCESS(f'\nTotal users: {users.count()}\n'))