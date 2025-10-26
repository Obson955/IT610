import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useWebSocket } from '../../contexts/WebSocketContext';
import { messagingAPI } from '../../utils/api';

const ConversationList = ({ onSelectConversation, selectedConversationId }) => {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token, user } = useAuth();
  const { isUserOnline } = useWebSocket();
  
  // Load conversations
  useEffect(() => {
    const fetchConversations = async () => {
      if (!token) return;
      
      try {
        setIsLoading(true);
        const data = await messagingAPI.getConversations(token);
        setConversations(data.results || []);
      } catch (err) {
        console.error('Error fetching conversations:', err);
        setError('Failed to load conversations. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchConversations();
  }, [token]);
  
  // Set up event listeners for real-time updates
  useEffect(() => {
    // Handler for new messages
    const handleNewMessage = (event) => {
      const data = event.detail;
      
      setConversations(prev => {
        // Find the conversation
        const conversationIndex = prev.findIndex(c => c.id === data.conversation_id);
        
        if (conversationIndex === -1) {
          // If conversation doesn't exist in our list, fetch it
          messagingAPI.getConversation(data.conversation_id, token)
            .then(conversation => {
              setConversations(prev => [conversation, ...prev]);
            })
            .catch(err => console.error('Error fetching new conversation:', err));
          
          return prev;
        }
        
        // Update the conversation with the new message
        const updatedConversations = [...prev];
        const conversation = { ...updatedConversations[conversationIndex] };
        
        // Update last message
        conversation.last_message = data.message;
        
        // Increment unread count if the message is not from the current user
        if (data.message.sender.id !== user.id) {
          conversation.unread_count = (conversation.unread_count || 0) + 1;
        }
        
        // Remove from current position
        updatedConversations.splice(conversationIndex, 1);
        
        // Add to the beginning of the array
        return [conversation, ...updatedConversations];
      });
    };
    
    // Handler for read receipts
    const handleReadReceipt = (event) => {
      const data = event.detail;
      
      setConversations(prev => {
        // Find the conversation
        const conversationIndex = prev.findIndex(c => c.id === data.conversation_id);
        
        if (conversationIndex === -1) return prev;
        
        // Update the conversation
        const updatedConversations = [...prev];
        const conversation = { ...updatedConversations[conversationIndex] };
        
        // If the current user is the sender of the last message, mark it as read
        if (conversation.last_message && 
            conversation.last_message.sender.id === user.id) {
          conversation.last_message = {
            ...conversation.last_message,
            is_read: true
          };
        }
        
        updatedConversations[conversationIndex] = conversation;
        
        return updatedConversations;
      });
    };
    
    // Add event listeners
    window.addEventListener('new-message', handleNewMessage);
    window.addEventListener('read-receipt', handleReadReceipt);
    
    // Clean up
    return () => {
      window.removeEventListener('new-message', handleNewMessage);
      window.removeEventListener('read-receipt', handleReadReceipt);
    };
  }, [token, user]);
  
  // Handle conversation selection
  const handleConversationClick = (conversation) => {
    if (onSelectConversation) {
      onSelectConversation(conversation);
    }
  };
  
  // Get the other participant's name for display
  const getConversationName = (conversation) => {
    if (!user) return 'Loading...';
    
    if (conversation.participants.length > 2) {
      return `${conversation.participants.length} participants`;
    }
    
    const otherParticipants = conversation.participants.filter(p => p.id !== user.id);
    return otherParticipants.map(p => p.username).join(', ');
  };
  
  // Format timestamp for last message
  const formatLastMessageTime = (timestamp) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      // Today: show time
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      // Yesterday
      return 'Yesterday';
    } else if (diffDays < 7) {
      // This week: show day name
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      // Older: show date
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg p-4">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }
  
  // Render error state
  if (error) {
    return (
      <div className="bg-white rounded-lg p-4">
        <div className="text-red-500 text-center py-8">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
        >
          Retry
        </button>
      </div>
    );
  }
  
  // Render empty state
  if (conversations.length === 0) {
    return (
      <div className="bg-white rounded-lg p-4">
        <div className="text-center py-8">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <p className="text-gray-600 mb-4">No conversations yet</p>
        </div>
      </div>
    );
  }
  
  // Render conversation list
  return (
    <div className="bg-white rounded-lg overflow-hidden">
      <div className="p-4 border-b">
      </div>
      
      <div className="overflow-y-auto max-h-[calc(100vh-250px)]">
        {conversations.map((conversation) => {
          const isSelected = selectedConversationId === conversation.id;
          const hasUnread = conversation.unread_count > 0;
          const otherParticipant = conversation.participants.find(p => p.id !== user.id);
          const isOnline = otherParticipant ? isUserOnline(otherParticipant.id) : false;
          
          return (
            <div
              key={conversation.id}
              onClick={() => handleConversationClick(conversation)}
              className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                isSelected ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex items-start">
                <div className="relative mr-3">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-semibold">
                    {getConversationName(conversation).charAt(0).toUpperCase()}
                  </div>
                  {isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h3 className={`font-semibold truncate ${hasUnread ? 'text-black' : 'text-gray-800'}`}>
                      {getConversationName(conversation)}
                    </h3>
                    <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                      {conversation.last_message ? 
                        formatLastMessageTime(conversation.last_message.timestamp) : ''}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center mt-1">
                    <p className={`text-sm truncate ${hasUnread ? 'font-semibold text-black' : 'text-gray-600'}`}>
                      {conversation.last_message ? (
                        conversation.last_message.sender.id === user.id ? (
                          <span className="text-gray-500 mr-1">You:</span>
                        ) : null
                      ) : null}
                      {conversation.last_message ? conversation.last_message.content : 'No messages yet'}
                    </p>
                    
                    {hasUnread && (
                      <div className="ml-2 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {conversation.unread_count > 9 ? '9+' : conversation.unread_count}
                      </div>
                    )}
                    
                    {!hasUnread && conversation.last_message && conversation.last_message.sender.id === user.id && (
                      <div className="ml-2 text-gray-400">
                        {conversation.last_message.is_read ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ConversationList;
