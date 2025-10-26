from django.contrib import admin
from .models import Conversation, Message, Notification, EmailNotification

@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ('id', 'created_at', 'updated_at', 'get_participants')
    search_fields = ('participants__username',)
    date_hierarchy = 'created_at'
    
    def get_participants(self, obj):
        return ", ".join([user.username for user in obj.participants.all()])
    get_participants.short_description = 'Participants'

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('sender', 'conversation', 'created_at', 'read')
    list_filter = ('read',)
    search_fields = ('sender__username', 'content')
    date_hierarchy = 'created_at'

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('recipient', 'notification_type', 'created_at', 'read')
    list_filter = ('notification_type', 'read')
    search_fields = ('recipient__username', 'message', 'title')
    date_hierarchy = 'created_at'

@admin.register(EmailNotification)
class EmailNotificationAdmin(admin.ModelAdmin):
    list_display = ('recipient', 'subject', 'status', 'created_at', 'sent_at')
    list_filter = ('status',)
    search_fields = ('recipient__username', 'recipient__email', 'subject', 'message')
    date_hierarchy = 'created_at'
