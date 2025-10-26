# Dockerfile for Django Backend
# Note: AI assistance (GitHub Copilot) was used to troubleshoot and fix issues including
# dependency installation, permission configurations, and security best practices (non-root user).

# Stage 1: Build Python environment
FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set work directory
WORKDIR /app/backend

# Install system dependencies
RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc postgresql-client libpq-dev \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Install dependencies
COPY requirements.txt .
RUN pip install --upgrade pip \
    && pip install -r requirements.txt

# Copy project files
COPY . .

# Create directories for static files
RUN mkdir -p /app/backend/staticfiles /app/backend/mediafiles

# Set non-root user for security
RUN useradd -m appuser
RUN chown -R appuser:appuser /app
USER appuser

# Expose port
EXPOSE 8000

# Command to run
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "nwayo.wsgi:application"]