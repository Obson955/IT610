from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from jobs.models import JobListing, JobCategory
from accounts.models import Profile, Skill

User = get_user_model()


class Command(BaseCommand):
    help = 'Creates 3 demo job listings for demonstration purposes'

    def handle(self, *args, **options):
        # Clear existing jobs
        self.stdout.write('Clearing existing job listings...')
        JobListing.objects.all().delete()
        
        # Get or create a demo employer user
        demo_user, created = User.objects.get_or_create(
            email='demo_employer@nwayo.com',
            defaults={
                'username': 'demo_employer',
                'first_name': 'Demo',
                'last_name': 'Employer'
            }
        )
        if created:
            demo_user.set_password('demo123')
            demo_user.save()
            self.stdout.write(self.style.SUCCESS(f'Created demo employer user: {demo_user.email}'))
        
        # Ensure profile exists with employer type
        profile, created = Profile.objects.get_or_create(
            user=demo_user,
            defaults={
                'user_type': 'employer',
                'company_name': 'Demo Company Inc.',
                'bio': 'This is a demo employer account to showcase the platform functionality.'
            }
        )
        if not created and profile.user_type != 'employer':
            profile.user_type = 'employer'
            profile.company_name = 'Demo Company Inc.'
            profile.save()
        
        # Get or create categories
        tech_category, _ = JobCategory.objects.get_or_create(
            name='Technology',
            defaults={'description': 'Technology and IT related jobs'}
        )
        design_category, _ = JobCategory.objects.get_or_create(
            name='Design',
            defaults={'description': 'Design and creative jobs'}
        )
        marketing_category, _ = JobCategory.objects.get_or_create(
            name='Marketing',
            defaults={'description': 'Marketing and sales jobs'}
        )
        
        # Get or create required skills
        skill_names = [
            'React', 'Node.js', 'Python', 'PostgreSQL', 'REST APIs', 'Git',
            'Figma', 'Adobe XD', 'Sketch', 'Prototyping', 'User Research', 'Responsive Design',
            'Google Analytics', 'SEO', 'Social Media', 'Content Marketing', 'Email Marketing'
        ]
        skills = {}
        for skill_name in skill_names:
            skill, _ = Skill.objects.get_or_create(name=skill_name)
            skills[skill_name] = skill
        
        # Create 3 demo jobs
        demo_jobs = [
            {
                'title': '[DEMO] Senior Full Stack Developer',
                'category': tech_category,
                'description': '''**This is a DEMO job listing to showcase the platform features**

We are looking for an experienced Full Stack Developer to join our team. This position involves:

**Responsibilities:**
- Develop and maintain web applications using modern frameworks
- Collaborate with cross-functional teams
- Write clean, maintainable code
- Participate in code reviews

**Requirements:**
- 5+ years of experience in web development
- Strong knowledge of React, Node.js, and Python
- Experience with PostgreSQL or similar databases
- Excellent problem-solving skills

**What We Offer:**
- Competitive salary
- Remote work options
- Professional development opportunities
- Great team environment''',
                'requirements': 'Bachelor\'s degree in Computer Science or related field, 5+ years experience, React, Node.js, Python, PostgreSQL',
                'responsibilities': 'Develop web applications, collaborate with teams, write clean code, participate in code reviews',
                'location': 'New York, NY',
                'job_type': 'full_time',
                'experience_level': 'senior',
                'experience_years_min': 5,
                'experience_years_max': 10,
                'salary_min': 90000,
                'salary_max': 130000,
                'remote': True,
                'status': 'published',
                'skills': ['React', 'Node.js', 'Python', 'PostgreSQL', 'REST APIs', 'Git'],
            },
            {
                'title': '[DEMO] UX/UI Designer',
                'category': design_category,
                'description': '''**This is a DEMO job listing to showcase the platform features**

We are seeking a creative UX/UI Designer to create amazing user experiences.

**Responsibilities:**
- Design user interfaces for web and mobile applications
- Create wireframes, prototypes, and mockups
- Conduct user research and usability testing
- Work closely with developers to implement designs

**Requirements:**
- 3+ years of UX/UI design experience
- Proficiency in Figma, Adobe XD, or Sketch
- Strong portfolio demonstrating design skills
- Understanding of responsive design principles

**What We Offer:**
- Flexible working hours
- Remote-friendly environment
- Creative freedom
- Collaborative team''',
                'requirements': '3+ years UX/UI design experience, Figma, Adobe XD, strong portfolio',
                'responsibilities': 'Design UI/UX for web and mobile, create wireframes and prototypes, conduct user research, collaborate with developers',
                'location': 'San Francisco, CA',
                'job_type': 'full_time',
                'experience_level': 'mid',
                'experience_years_min': 3,
                'experience_years_max': 7,
                'salary_min': 70000,
                'salary_max': 100000,
                'remote': True,
                'status': 'published',
                'skills': ['Figma', 'Adobe XD', 'Sketch', 'Prototyping', 'User Research', 'Responsive Design'],
            },
            {
                'title': '[DEMO] Digital Marketing Specialist',
                'category': marketing_category,
                'description': '''**This is a DEMO job listing to showcase the platform features**

Join our marketing team as a Digital Marketing Specialist to drive our online presence.

**Responsibilities:**
- Develop and execute digital marketing campaigns
- Manage social media accounts and content
- Analyze campaign performance and metrics
- SEO and content optimization

**Requirements:**
- 2+ years of digital marketing experience
- Experience with Google Analytics, SEO tools
- Strong writing and communication skills
- Knowledge of social media platforms

**What We Offer:**
- Competitive compensation
- Work from anywhere
- Growth opportunities
- Dynamic team environment''',
                'requirements': '2+ years digital marketing experience, Google Analytics, SEO, social media management',
                'responsibilities': 'Develop digital marketing campaigns, manage social media, analyze metrics, SEO optimization',
                'location': 'Remote',
                'job_type': 'full_time',
                'experience_level': 'mid',
                'experience_years_min': 2,
                'experience_years_max': 5,
                'salary_min': 50000,
                'salary_max': 75000,
                'remote': True,
                'status': 'published',
                'skills': ['Google Analytics', 'SEO', 'Social Media', 'Content Marketing', 'Email Marketing'],
            }
        ]
        
        created_count = 0
        for job_data in demo_jobs:
            # Extract skills from job_data
            skill_list = job_data.pop('skills', [])
            
            # Create the job
            job = JobListing.objects.create(
                employer=demo_user,
                **job_data
            )
            
            # Add skills to the job
            for skill_name in skill_list:
                if skill_name in skills:
                    job.skills_required.add(skills[skill_name])
            
            created_count += 1
            self.stdout.write(self.style.SUCCESS(f'Created demo job: {job.title}'))
        
        self.stdout.write(self.style.SUCCESS(
            f'\nSuccessfully created {created_count} demo job listings!'
        ))
        self.stdout.write(self.style.WARNING(
            '\nNote: All job titles are prefixed with [DEMO] to indicate they are for demonstration purposes.'
        ))
        self.stdout.write(self.style.WARNING(
            f'Demo employer credentials: {demo_user.email} / demo123'
        ))
