import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import webSocketService from '../utils/WebSocketService';

// Create WebSocket context
const WebSocketContext = createContext();

// WebSocket provider component
export const WebSocketProvider = ({ children }) => {
  const { token, user, isAuthenticated } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  
  // Initialize WebSocket connection when user is authenticated
  useEffect(() => {
    if (isAuthenticated && token) {
      // Initialize WebSocket service
      webSocketService.init(token);
      
      // Set up event handlers
      const handleConnect = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
      };
      
      const handleDisconnect = () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
      };
      
      const handleOnlineStatus = (data) => {
        setOnlineUsers(data.users || []);
      };
      
      const handleTyping = (data) => {
        if (data.user_id && data.conversation_id) {
          setTypingUsers(prev => ({
            ...prev,
            [data.conversation_id]: {
              ...(prev[data.conversation_id] || {}),
              [data.user_id]: data.is_typing
            }
          }));
        }
      };
      
      // Register event handlers
      webSocketService.on('connect', handleConnect);
      webSocketService.on('disconnect', handleDisconnect);
      webSocketService.on('online', handleOnlineStatus);
      webSocketService.on('typing', handleTyping);
      
      // Clean up WebSocket connection on unmount
      return () => {
        webSocketService.off('connect', handleConnect);
        webSocketService.off('disconnect', handleDisconnect);
        webSocketService.off('online', handleOnlineStatus);
        webSocketService.off('typing', handleTyping);
        webSocketService.disconnect();
      };
    }
  }, [isAuthenticated, token]);
  
  // Check if a user is online
  const isUserOnline = useCallback((userId) => {
    return onlineUsers.includes(Number(userId));
  }, [onlineUsers]);
  
  // Check if a user is typing in a conversation
  const isUserTyping = useCallback((conversationId, userId) => {
    return typingUsers[conversationId]?.[userId] || false;
  }, [typingUsers]);
  
  // Get all users typing in a conversation
  const getTypingUsers = useCallback((conversationId) => {
    const typingInConversation = typingUsers[conversationId] || {};
    return Object.entries(typingInConversation)
      .filter(([_, isTyping]) => isTyping)
      .map(([userId]) => Number(userId));
  }, [typingUsers]);
  
  // Send a message
  const sendMessage = useCallback((conversationId, content) => {
    return webSocketService.sendMessage(conversationId, content);
  }, []);
  
  // Send a typing indicator
  const sendTypingIndicator = useCallback((conversationId, isTyping) => {
    return webSocketService.sendTypingIndicator(conversationId, isTyping);
  }, []);
  
  // Send a read receipt
  const sendReadReceipt = useCallback((conversationId, messageId) => {
    return webSocketService.sendReadReceipt(conversationId, messageId);
  }, []);
  
  // Context value
  const value = {
    isConnected,
    onlineUsers,
    isUserOnline,
    isUserTyping,
    getTypingUsers,
    sendMessage,
    sendTypingIndicator,
    sendReadReceipt
  };
  
  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

// Custom hook to use WebSocket context
export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

export default WebSocketContext;
