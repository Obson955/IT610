import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useWebSocket } from '../../contexts/WebSocketContext';
import { messagingAPI } from '../../utils/api';

const ChatInterface = ({ conversation, onNewMessage }) => {
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const messagesEndRef = useRef(null);
  const messageContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const { user, token } = useAuth();
  const { 
    sendMessage, 
    sendTypingIndicator, 
    sendReadReceipt,
    isUserOnline,
    getTypingUsers
  } = useWebSocket();
  
  // Load initial messages when conversation changes
  useEffect(() => {
    if (!conversation) return;
    
    setIsLoading(true);
    setMessages([]);
    setPage(1);
    setHasMore(true);
    
    loadMessages(1);
  }, [conversation?.id]);
  
  // Set up message listener
  useEffect(() => {
    if (!conversation) return;
    
    // Custom event listener for new messages
    const handleNewMessage = (event) => {
      const data = event.detail;
      
      if (data.conversation_id === conversation.id) {
        setMessages(prev => {
          // Check if we already have this message (to prevent duplicates)
          const exists = prev.some(msg => msg.id === data.message.id);
          if (exists) return prev;
          
          // Add the new message
          const newMessages = [...prev, data.message];
          
          // If the message is from someone else, mark it as read
          if (data.message.sender.id !== user.id) {
            markMessageAsRead(data.message.id);
          }
          
          // Notify parent component about the new message
          if (onNewMessage) {
            onNewMessage(data.message);
          }
          
          return newMessages;
        });
      }
    };
    
    // Add event listener
    window.addEventListener('new-message', handleNewMessage);
    
    // Clean up
    return () => {
      window.removeEventListener('new-message', handleNewMessage);
    };
  }, [conversation, user, onNewMessage]);
  
  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);
  
  // Load messages from API
  const loadMessages = async (pageNum) => {
    if (!conversation) return;
    
    try {
      setError(null);
      const response = await messagingAPI.getMessages(
        conversation.id, 
        { page: pageNum, page_size: 20 },
        token
      );
      
      setMessages(prev => {
        // Combine old and new messages, removing duplicates
        const combined = [...prev, ...response.results];
        const unique = combined.filter((msg, index, self) => 
          index === self.findIndex(m => m.id === msg.id)
        );
        
        // Sort by timestamp
        return unique.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      });
      
      setHasMore(!!response.next);
      setPage(pageNum);
      
      // Mark all messages as read
      const lastMessage = response.results[response.results.length - 1];
      if (lastMessage && lastMessage.sender.id !== user.id) {
        markMessageAsRead(lastMessage.id);
      }
    } catch (err) {
      console.error('Error loading messages:', err);
      setError('Failed to load messages. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Load more messages (for pagination)
  const loadMoreMessages = () => {
    if (hasMore && !isLoading) {
      loadMessages(page + 1);
    }
  };
  
  // Mark a message as read
  const markMessageAsRead = (messageId) => {
    if (!token || !conversation) return;
    
    // Send read receipt via WebSocket
    sendReadReceipt(conversation.id, messageId);
    
    // Also update via API for persistence
    messagingAPI.markMessageAsRead(messageId, token)
      .catch(err => console.error('Error marking message as read:', err));
  };
  
  // Handle sending a new message
  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!messageInput.trim() || !conversation) return;
    
    // Send message via WebSocket for real-time delivery
    sendMessage(conversation.id, messageInput.trim());
    
    // Clear input
    setMessageInput('');
    
    // Clear typing indicator
    handleTypingStop();
  };
  
  // Handle typing indicator
  const handleTypingStart = () => {
    if (!conversation) return;
    
    // Send typing indicator if not already typing
    if (!typingTimeoutRef.current) {
      sendTypingIndicator(conversation.id, true);
      
      // Set a timeout to clear the typing indicator after 3 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        handleTypingStop();
      }, 3000);
    } else {
      // If already typing, clear the existing timeout and set a new one
      clearTimeout(typingTimeoutRef.current);
      
      typingTimeoutRef.current = setTimeout(() => {
        handleTypingStop();
      }, 3000);
    }
  };
  
  // Handle typing stop
  const handleTypingStop = () => {
    if (!conversation) return;
    
    // Clear timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    
    // Send typing indicator (false)
    sendTypingIndicator(conversation.id, false);
  };
  
  // Handle input change
  const handleInputChange = (e) => {
    setMessageInput(e.target.value);
    
    // Trigger typing indicator
    if (e.target.value.trim()) {
      handleTypingStart();
    } else {
      handleTypingStop();
    }
  };
  
  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  // Render typing indicators
  const renderTypingIndicators = () => {
    if (!conversation) return null;
    
    const typingUsers = getTypingUsers(conversation.id);
    
    if (typingUsers.length === 0) return null;
    
    // Find participant names
    const typingNames = conversation.participants
      .filter(p => typingUsers.includes(p.id))
      .map(p => p.username);
    
    if (typingNames.length === 0) return null;
    
    let typingText = '';
    if (typingNames.length === 1) {
      typingText = `${typingNames[0]} is typing...`;
    } else if (typingNames.length === 2) {
      typingText = `${typingNames[0]} and ${typingNames[1]} are typing...`;
    } else {
      typingText = 'Several people are typing...';
    }
    
    return (
      <div className="text-gray-500 text-sm italic px-4 py-1">
        {typingText}
      </div>
    );
  };
  
  // If no conversation is selected
  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white rounded-lg p-4">
        <p className="text-gray-500">Select a conversation to start chatting</p>
      </div>
    );
  }
  
  return (
    <div className="flex-1 flex flex-col bg-white rounded-lg overflow-hidden">
      {/* Chat header */}
      <div className="px-4 py-3 border-b flex items-center">
        <div className="flex-1">
          <h3 className="text-lg font-semibold">
            {conversation.participants
              .filter(p => p.id !== user.id)
              .map(p => p.username)
              .join(', ')}
          </h3>
          <div className="text-sm text-gray-500">
            {conversation.participants.length > 2 
              ? `${conversation.participants.length} participants` 
              : isUserOnline(conversation.participants.find(p => p.id !== user.id)?.id)
                ? 'Online'
                : 'Offline'
            }
          </div>
        </div>
      </div>
      
      {/* Messages container */}
      <div 
        ref={messageContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
        onScroll={(e) => {
          // Load more messages when scrolling to top
          if (e.target.scrollTop === 0 && hasMore && !isLoading) {
            loadMoreMessages();
          }
        }}
      >
        {isLoading && page === 1 ? (
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-500 text-center py-4">{error}</div>
        ) : messages.length === 0 ? (
          <div className="text-gray-500 text-center py-4">No messages yet. Start the conversation!</div>
        ) : (
          <>
            {isLoading && page > 1 && (
              <div className="flex justify-center py-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
              </div>
            )}
            
            {messages.map((message) => {
              const isCurrentUser = message.sender.id === user.id;
              
              return (
                <div 
                  key={message.id} 
                  className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-[70%] rounded-lg px-4 py-2 ${
                      isCurrentUser 
                        ? 'bg-blue-500 text-white rounded-br-none' 
                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                    }`}
                  >
                    {!isCurrentUser && (
                      <div className="text-xs font-semibold mb-1">{message.sender.username}</div>
                    )}
                    <div>{message.content}</div>
                    <div className="text-xs mt-1 flex justify-end items-center">
                      <span className={isCurrentUser ? 'text-blue-100' : 'text-gray-500'}>
                        {formatTimestamp(message.timestamp)}
                      </span>
                      
                      {isCurrentUser && (
                        <span className="ml-1">
                          {message.is_read ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-blue-100" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-blue-100" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* Typing indicators */}
            {renderTypingIndicators()}
            
            {/* Invisible element to scroll to */}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>
      
      {/* Message input */}
      <div className="px-4 py-3 border-t">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <input
            type="text"
            value={messageInput}
            onChange={handleInputChange}
            placeholder="Type a message..."
            className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={!conversation}
          />
          <button
            type="submit"
            disabled={!messageInput.trim()}
            className="bg-blue-500 text-white rounded-full p-2 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
