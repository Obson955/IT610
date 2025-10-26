from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Conversation, Message, Notification, EmailNotification
from accounts.serializers import UserSerializer


class MessageSerializer(serializers.ModelSerializer):
    sender_details = UserSerializer(source='sender', read_only=True)
    
    class Meta:
        model = Message
        fields = [
            'id', 'conversation', 'sender', 'sender_details', 
            'content', 'read', 'created_at'
        ]
        read_only_fields = ['created_at']


class ConversationSerializer(serializers.ModelSerializer):
    participants_details = UserSerializer(source='participants', many=True, read_only=True)
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Conversation
        fields = [
            'id', 'participants', 'participants_details', 
            'last_message', 'unread_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_last_message(self, obj):
        last_message = obj.messages.order_by('-created_at').first()
        if last_message:
            return MessageSerializer(last_message).data
        return None
    
    def get_unread_count(self, obj):
        user = self.context['request'].user
        return obj.messages.filter(read=False).exclude(sender=user).count()


class ConversationCreateSerializer(serializers.ModelSerializer):
    participants = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        many=True
    )
    initial_message = serializers.CharField(write_only=True)
    
    class Meta:
        model = Conversation
        fields = ['participants', 'initial_message']
    
    def validate_participants(self, value):
        # Ensure the current user is included in participants
        user = self.context['request'].user
        if user not in value:
            value.append(user)
        
        # Ensure there are at least 2 participants
        if len(value) < 2:
            raise serializers.ValidationError("A conversation must have at least 2 participants.")
        
        return value
    
    def create(self, validated_data):
        initial_message = validated_data.pop('initial_message')
        participants = validated_data.pop('participants')
        
        # Create the conversation
        conversation = Conversation.objects.create(**validated_data)
        conversation.participants.set(participants)
        
        # Create the initial message
        Message.objects.create(
            conversation=conversation,
            sender=self.context['request'].user,
            content=initial_message
        )
        
        return conversation


class NotificationSerializer(serializers.ModelSerializer):
    sender_details = UserSerializer(source='sender', read_only=True)
    
    class Meta:
        model = Notification
        fields = [
            'id', 'recipient', 'sender', 'sender_details', 'notification_type',
            'title', 'message', 'read', 'content_type', 'object_id',
            'created_at'
        ]
        read_only_fields = ['created_at']


class EmailNotificationSerializer(serializers.ModelSerializer):
    recipient_details = UserSerializer(source='recipient', read_only=True)
    
    class Meta:
        model = EmailNotification
        fields = [
            'id', 'recipient', 'recipient_details', 'subject', 'message',
            'html_message', 'status', 'error_message', 'created_at', 'sent_at'
        ]
        read_only_fields = ['created_at', 'sent_at']
