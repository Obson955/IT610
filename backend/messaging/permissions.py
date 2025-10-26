from rest_framework import permissions

class IsMessageSender(permissions.BasePermission):
    """
    Custom permission to only allow message senders to edit their messages.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request,
        # so we'll always allow GET, HEAD or OPTIONS requests.
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions are only allowed to the message sender
        return obj.sender == request.user

class IsConversationParticipant(permissions.BasePermission):
    """
    Custom permission to only allow conversation participants to view or modify the conversation.
    """
    def has_object_permission(self, request, view, obj):
        # Only allow access if the user is a participant in the conversation
        return request.user in obj.participants.all()

class IsNotificationRecipient(permissions.BasePermission):
    """
    Custom permission to only allow notification recipients to mark as read.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request,
        # so we'll always allow GET, HEAD or OPTIONS requests.
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions are only allowed to the notification recipient
        return obj.recipient == request.user
