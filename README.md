# Nwayo - Job and Skill Matching Platform

## Project Overview

Nwayo is a containerized job and skill matching web application that connects professionals with employers. This project demonstrates the practical application of Docker containerization technology for a full-stack web application.

**Course**: IT610 - System Administration  
**Semester**: Fall 2025  
**Student**:Obson Saint Fleur

## Technologies Used

- **Backend**: Python 3.11, Django 4+, Django REST Framework
- **Database**: PostgreSQL 14 with persistent storage
- **Frontend**: React 18, Tailwind CSS
- **Containerization**: Docker, Docker Compose
- **Authentication**: Token-based authentication

## Quick Start Guide

### Prerequisites
- Docker Desktop installed and running
- Git (for cloning the repository)

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/Obson955/IT610
   cd nwayo
   ```

2. **Start the containers**
   ```bash
   docker-compose up -d
   ```
   
   This will automatically:
   - Pull the PostgreSQL image
   - Build the Django backend image
   - Create and start both containers
   - Run database migrations

3. **Create a superuser account**
   ```bash
   docker-compose exec backend python manage.py createsuperuser
   ```
   
   Follow the prompts to create an admin account.

4. **Create demo jobs (optional)**
   ```bash
   docker-compose exec backend python manage.py create_demo_jobs
   ```
   
   Creates 3 sample job listings and a demo employer account:
   - Email: demo_employer@nwayo.com
   - Password: demo123

5. **Start the frontend**
   ```bash
   cd frontend
   npm install
   npm start
   ```

### Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api/
- **Admin Panel**: http://localhost:8000/admin/

## Current Status

### ✅ Implemented Features
- User registration and authentication (job seekers & employers)
- Profile management with skills, work experience, and education
- Job posting and management
- Job browsing and searching
- Job application system with status tracking
- Admin panel for system management

### 🚧 Features Under Construction
- **Messaging System**: Direct communication between employers and job seekers (UI marked as "Coming Soon")
- **Notifications**: Real-time notifications for applications and messages (UI marked as "Coming Soon")
- **Advanced Matching Algorithm**: AI-powered job-candidate matching

### 🔮 Future Container Additions (Final Project)
For the final project submission, the following containers will be integrated:
- **Redis Container**: For caching and session management to improve performance
- **Nginx Container**: Reverse proxy for production-ready deployment
- Additional containers as needed for enhanced functionality

## Testing the Application

### For Professors
See the **PROFESSOR_TESTING_GUIDE.md** for detailed testing instructions.

### Quick Test
1. Register a new account at http://localhost:3000
2. Browse jobs or post a job (depending on account type)
3. Apply to jobs as a member
4. Manage applications as an employer

## Container Architecture

```
┌─────────────────┐     ┌─────────────────┐
│   Frontend      │────▶│   Backend       │
│   (npm dev)     │     │   (Django)      │
│   Port 3000     │     │   Port 8000     │
└─────────────────┘     └────────┬────────┘
                                 │
                        ┌────────▼────────┐
                        │   PostgreSQL    │
                        │   Port 5432     │
                        │  (with volume)  │
                        └─────────────────┘
```

## Container Management

### View Container Status
```bash
docker-compose ps
```

### View Logs
```bash
docker-compose logs -f          # All containers
docker-compose logs -f backend  # Backend only
docker-compose logs -f db       # Database only
```

### Stop Containers
```bash
docker-compose down
```

### Rebuild Containers
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

## Database Operations

### Create Backup
```bash
docker-compose exec db pg_dump -U postgres nwayo_db > backup_$(date +%Y-%m-%d).sql
```

### Restore Backup
```bash
cat backup_file.sql | docker-compose exec -T db psql -U postgres nwayo_db
```

## Troubleshooting

### Port Already in Use
If ports are already in use, modify the port mappings in `docker-compose.yml`:
```yaml
ports:
  - "8001:8000"  # Change first number to any available port
```

### Database Connection Issues
```bash
docker-compose ps              # Check container status
docker-compose logs db         # View database logs
docker-compose restart         # Restart all containers
```

### Container Cleanup
```bash
docker-compose down -v         # Remove containers and volumes
docker-compose up -d           # Start fresh
```

## Environment Variables

The `.env` file in the root directory contains configuration variables. A template (`.env.example`) is provided. Key variables:

- `DB_NAME`, `DB_USER`, `DB_PASSWORD`: Database credentials
- `SECRET_KEY`: Django secret key
- `DEBUG`: Debug mode (True for development)
- `ALLOWED_HOSTS`: Allowed hostnames
- `CORS_ALLOWED_ORIGINS`: Frontend URLs for CORS

## Project Roadmap

### Midterm Deliverable (Current)
- ✅ Backend container (Django REST API)
- ✅ Database container (PostgreSQL with persistent storage)
- ✅ Docker Compose orchestration
- ✅ Core application features (jobs, applications, profiles)

### Final Project (Planned)
- 📦 Redis container for caching and session management
- 📦 Nginx container for reverse proxy and static file serving
- 🔧 Complete messaging and notification features
- 🔒 Enhanced security configurations
- 🚀 Production-ready deployment setup

## Documentation Note

This documentation was enhanced with AI assistance (GitHub Copilot) to improve readability, organization, and professional presentation. AI was utilized as a writing and formatting tool to ensure clear and comprehensive documentation for academic evaluation.

## Contact

**Student**: Obson Saint Fleur  
**Email**: os24@njit.edu
**GitHub**:https://github.com/Obson955/IT610 