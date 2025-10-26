import requests
import logging
from django.conf import settings
from django.utils import timezone
from django.template.loader import render_to_string
from django.contrib.auth.models import User
from .models import EmailNotification

logger = logging.getLogger(__name__)

def send_email_notification(user, subject, template_name, context=None, html_template_name=None):
    """
    Send an email notification to a user using Mailgun API
    
    Args:
        user: User object or email string
        subject: Email subject
        template_name: Path to the text template
        context: Context data for the template
        html_template_name: Path to the HTML template (optional)
    
    Returns:
        bool: True if the email was sent successfully, False otherwise
    """
    if context is None:
        context = {}
    
    # Get the recipient email
    if isinstance(user, User):
        recipient = user.email
        user_obj = user
    else:
        recipient = user
        user_obj = User.objects.filter(email=recipient).first()
    
    # Render the templates
    text_message = render_to_string(template_name, context)
    html_message = ''
    if html_template_name:
        html_message = render_to_string(html_template_name, context)
    
    # Create an email notification record
    email_notification = None
    if user_obj:
        email_notification = EmailNotification.objects.create(
            recipient=user_obj,
            subject=subject,
            message=text_message,
            html_message=html_message,
            status='pending'
        )
    
    # Check if Mailgun is configured
    if not settings.MAILGUN_API_KEY or not settings.MAILGUN_DOMAIN:
        logger.warning("Mailgun is not configured. Email not sent.")
        if email_notification:
            email_notification.status = 'failed'
            email_notification.error_message = 'Mailgun is not configured'
            email_notification.save()
        return False
    
    # Prepare the request
    mailgun_url = f"https://api.mailgun.net/v3/{settings.MAILGUN_DOMAIN}/messages"
    auth = ('api', settings.MAILGUN_API_KEY)
    data = {
        'from': f'Nwayo <noreply@{settings.MAILGUN_DOMAIN}>',
        'to': recipient,
        'subject': subject,
        'text': text_message
    }
    
    if html_message:
        data['html'] = html_message
    
    # Send the request
    try:
        response = requests.post(mailgun_url, auth=auth, data=data)
        response.raise_for_status()
        
        # Update the email notification record
        if email_notification:
            email_notification.status = 'sent'
            email_notification.sent_at = timezone.now()
            email_notification.save()
        
        logger.info(f"Email sent to {recipient}: {subject}")
        return True
    
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to send email to {recipient}: {str(e)}")
        
        # Update the email notification record
        if email_notification:
            email_notification.status = 'failed'
            email_notification.error_message = str(e)
            email_notification.save()
        
        return False


def send_welcome_email(user):
    """
    Send a welcome email to a new user
    """
    context = {
        'user': user,
        'site_name': 'Nwayo',
        'site_url': settings.SITE_URL
    }
    
    return send_email_notification(
        user=user,
        subject='Welcome to Nwayo!',
        template_name='emails/welcome.txt',
        context=context,
        html_template_name='emails/welcome.html'
    )


def send_job_application_notification(job_application):
    """
    Send a notification to an employer about a new job application
    """
    context = {
        'user': job_application.job.employer,
        'applicant': job_application.applicant,
        'job': job_application.job,
        'site_name': 'Nwayo',
        'site_url': settings.SITE_URL
    }
    
    return send_email_notification(
        user=job_application.job.employer,
        subject=f'New application for {job_application.job.title}',
        template_name='emails/job_application.txt',
        context=context,
        html_template_name='emails/job_application.html'
    )


def send_service_order_notification(service_order):
    """
    Send a notification to a freelancer about a new service order
    """
    context = {
        'user': service_order.service.freelancer,
        'buyer': service_order.buyer,
        'service': service_order.service,
        'order': service_order,
        'site_name': 'Nwayo',
        'site_url': settings.SITE_URL
    }
    
    return send_email_notification(
        user=service_order.service.freelancer,
        subject=f'New order for {service_order.service.title}',
        template_name='emails/service_order.txt',
        context=context,
        html_template_name='emails/service_order.html'
    )


def send_order_status_update_notification(service_order):
    """
    Send a notification to a buyer about an order status update
    """
    context = {
        'user': service_order.buyer,
        'freelancer': service_order.service.freelancer,
        'service': service_order.service,
        'order': service_order,
        'site_name': 'Nwayo',
        'site_url': settings.SITE_URL
    }
    
    return send_email_notification(
        user=service_order.buyer,
        subject=f'Order status update for {service_order.service.title}',
        template_name='emails/order_status_update.txt',
        context=context,
        html_template_name='emails/order_status_update.html'
    )


def send_payment_confirmation(transaction):
    """
    Send a payment confirmation email
    """
    context = {
        'user': transaction.sender,
        'transaction': transaction,
        'site_name': 'Nwayo',
        'site_url': settings.SITE_URL
    }
    
    return send_email_notification(
        user=transaction.sender,
        subject='Payment Confirmation',
        template_name='emails/payment_confirmation.txt',
        context=context,
        html_template_name='emails/payment_confirmation.html'
    )


def send_payment_received(transaction):
    """
    Send a payment received email
    """
    if not transaction.recipient:
        return False
    
    context = {
        'user': transaction.recipient,
        'transaction': transaction,
        'site_name': 'Nwayo',
        'site_url': settings.SITE_URL
    }
    
    return send_email_notification(
        user=transaction.recipient,
        subject='Payment Received',
        template_name='emails/payment_received.txt',
        context=context,
        html_template_name='emails/payment_received.html'
    )
