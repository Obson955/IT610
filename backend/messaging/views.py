from django.shortcuts import render, get_object_or_404
from django.db.models import Q, Count, Max, F, OuterRef, Subquery
from django.utils import timezone
from django.contrib.contenttypes.models import ContentType
from rest_framework import viewsets, generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated

from .models import Conversation, Message, Notification, EmailNotification
from .serializers import (
    ConversationSerializer, ConversationCreateSerializer, MessageSerializer,
    NotificationSerializer, EmailNotificationSerializer
)
from .permissions import IsConversationParticipant, IsMessageSender, IsNotificationRecipient
from .utils import send_email_notification


class IsParticipantOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow participants of a conversation to view or edit it.
    """
    def has_object_permission(self, request, view, obj):
        # Check if user is a participant
        return request.user in obj.participants.all()


class ConversationViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for conversations
    """
    serializer_class = ConversationSerializer
    permission_classes = [IsAuthenticated, IsParticipantOrReadOnly]
    
    def get_queryset(self):
        user = self.request.user
        return Conversation.objects.filter(participants=user).order_by('-updated_at')
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ConversationCreateSerializer
        return ConversationSerializer
    
    @action(detail=True, methods=['get'])
    def messages(self, request, pk=None):
        """
        Get all messages in a conversation
        """
        conversation = self.get_object()
        messages = conversation.messages.all()
        
        # Mark messages as read
        unread_messages = messages.filter(read=False).exclude(sender=request.user)
        unread_messages.update(read=True)
        
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def send_message(self, request, pk=None):
        """
        Send a message in a conversation
        """
        conversation = self.get_object()
        content = request.data.get('content')
        
        if not content:
            return Response(
                {"detail": "Message content is required."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create the message
        message = Message.objects.create(
            conversation=conversation,
            sender=request.user,
            content=content
        )
        
        # Update the conversation's updated_at timestamp
        conversation.updated_at = timezone.now()
        conversation.save()
        
        # Create notifications for other participants
        for participant in conversation.participants.exclude(id=request.user.id):
            Notification.objects.create(
                recipient=participant,
                sender=request.user,
                notification_type='message',
                title='New Message',
                message=f'You have a new message from {request.user.username}',
                content_type=ContentType.objects.get_for_model(Conversation),
                object_id=conversation.id
            )
        
        serializer = MessageSerializer(message)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class MessageViewSet(viewsets.ModelViewSet):
    """
    ViewSet for handling messages
    """
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Message.objects.filter(
            conversation__participants=self.request.user
        ).order_by('-created_at')
    
    def get_permissions(self):
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsAuthenticated(), IsMessageSender()]
        return super().get_permissions()
    
    def perform_create(self, serializer):
        message = serializer.save(sender=self.request.user)
        
        # Create notification for all participants except the sender
        conversation = message.conversation
        for participant in conversation.participants.all():
            if participant != self.request.user:
                Notification.objects.create(
                    recipient=participant,
                    sender=self.request.user,
                    notification_type='message',
                    title='New Message',
                    message=f'You have a new message from {self.request.user.get_full_name() or self.request.user.username}'
                )
                
                # Send email notification
                context = {
                    'user': participant,
                    'sender': self.request.user,
                    'message': message,
                    'conversation': conversation,
                    'site_name': 'Nwayo',
                    'site_url': 'http://localhost:5173'  # This should come from settings
                }
                
                send_email_notification(
                    user=participant,
                    subject=f'New message from {self.request.user.get_full_name() or self.request.user.username}',
                    template_name='emails/new_message.txt',
                    context=context,
                    html_template_name='emails/new_message.html'
                )
        
        # Update conversation's updated_at field
        conversation.save()  # This will trigger the auto_now field
    
    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        message = self.get_object()
        if message.sender != request.user:
            message.read = True
            message.save()
        return Response({'status': 'message marked as read'})


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Read-only operations for notifications
    """
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user)
    
    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        notification = self.get_object()
        notification.read = True
        notification.save()
        
        serializer = NotificationSerializer(notification)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def mark_all_as_read(self, request):
        """
        Mark all notifications as read
        """
        Notification.objects.filter(recipient=request.user, read=False).update(read=True)
        return Response({"detail": "All notifications marked as read."})


class UnreadNotificationCountView(APIView):
    """
    Get the count of unread notifications
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        count = Notification.objects.filter(recipient=request.user, read=False).count()
        return Response({"count": count})


class EmailNotificationViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Read-only operations for email notifications
    """
    serializer_class = EmailNotificationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return EmailNotification.objects.filter(recipient=self.request.user)
