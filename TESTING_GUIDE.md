# Testing Guide

This document provides step-by-step instructions for testing the containerized Nwayo application.

## Setup Instructions

### Prerequisites
- Docker Desktop installed and running
- Internet connection (to pull Docker images)

### Steps to Run the Application

1. **Clone the repository**
   ```
   git clone https://github.com/Obson955/IT610.git
   cd nwayo
   ```

2. **Run the containers**
   ```
   docker-compose up -d
   ```
   This will start both the PostgreSQL database and Django backend containers.

3. **Create a test superuser**
   ```
   docker-compose exec backend python manage.py createsuperuser
   ```
   
   Sample credentials:
   - Username: admin
   - Email: admin@example.com
   - Password: admin123

## Testing the Application

### 1. Admin Panel Access
- Navigate to http://localhost:8000/admin/
- Log in with the superuser credentials created above
- Verify you can access the admin dashboard

### 2. API Testing
- Navigate to http://localhost:8000/api/ to view available API endpoints
- Test specific endpoints:
  - Job Listings: http://localhost:8000/api/jobs/listings/
  - User Accounts: http://localhost:8000/api/accounts/users/
  - Skills: http://localhost:8000/api/accounts/skills/

### 3. Creating Test Data
1. **Create Job Categories**
   - Go to the Admin panel → Job categories
   - Add a new category (e.g., "Technology")

2. **Create Skills**
   - Go to Admin panel → Skills
   - Add skills (e.g., "Python", "Docker", "Django")

3. **Create a Job Listing**
   - Go to Admin panel → Job listings
   - Add a new job listing with the following sample data:
     - Title: "Backend Developer"
     - Description: "Looking for an experienced backend developer"
     - Location: "Remote"
     - Job Type: "Full Time"
     - Select skills required

### 4. Verifying Database Persistence
1. **Restart the containers**
   ```
   docker-compose restart
   ```

2. **Verify data still exists**
   - Navigate back to the admin panel
   - Confirm the job listing, categories, and skills are still present

### 5. Container Health Verification
```
docker-compose ps
```
Both containers should show as "Up" with "healthy" status for the database.

## Assessment Criteria Demonstration

1. **Docker Implementation**
   - Multiple containers working together (backend and database)
   - Environment variables properly configured
   - Volume mapping for data persistence

2. **Database Configuration**
   - PostgreSQL containerized with persistent storage
   - Django properly configured to connect to the database
   - Data persists across container restarts

3. **Security Considerations**
   - Non-root user in the Dockerfile
   - Environment variables for sensitive data
   - Database credentials not hardcoded

## Shutting Down

When finished testing, you can stop and remove the containers:
```
docker-compose down
```

To remove volumes and start fresh:
```
docker-compose down -v
```

