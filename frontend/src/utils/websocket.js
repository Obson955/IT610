/**
 * WebSocket utility for real-time messaging in Nwayo
 */

class ChatWebSocket {
  constructor(conversationId, token, callbacks = {}) {
    this.conversationId = conversationId;
    this.token = token;
    this.callbacks = callbacks;
    this.socket = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectTimeout = null;
    this.typingTimeout = null;
    this.onlineUsers = new Set();
  }

  /**
   * Connect to the WebSocket server
   */
  connect() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = process.env.REACT_APP_WS_HOST || window.location.host;
    const wsUrl = `${protocol}//${host}/ws/chat/${this.conversationId}/?token=${this.token}`;
    
    this.socket = new WebSocket(wsUrl);
    
    this.socket.onopen = this._handleOpen.bind(this);
    this.socket.onmessage = this._handleMessage.bind(this);
    this.socket.onclose = this._handleClose.bind(this);
    this.socket.onerror = this._handleError.bind(this);
  }

  /**
   * Disconnect from the WebSocket server
   */
  disconnect() {
    if (this.socket) {
      this.socket.close();
    }
    
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
      this.typingTimeout = null;
    }
    
    this.connected = false;
    this.reconnectAttempts = 0;
    this.onlineUsers.clear();
  }

  /**
   * Send a message to the conversation
   * @param {string} content - The message content
   */
  sendMessage(content) {
    if (!this.connected) {
      console.error('Cannot send message: WebSocket not connected');
      return false;
    }
    
    const message = {
      type: 'message',
      content: content
    };
    
    this.socket.send(JSON.stringify(message));
    return true;
  }

  /**
   * Send typing status
   * @param {boolean} isTyping - Whether the user is typing
   */
  sendTypingStatus(isTyping) {
    if (!this.connected) {
      return false;
    }
    
    // Clear any existing typing timeout
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
      this.typingTimeout = null;
    }
    
    // Send typing status
    const message = {
      type: 'typing',
      is_typing: isTyping
    };
    
    this.socket.send(JSON.stringify(message));
    
    // If typing, set a timeout to automatically stop typing after 3 seconds
    if (isTyping) {
      this.typingTimeout = setTimeout(() => {
        this.sendTypingStatus(false);
      }, 3000);
    }
    
    return true;
  }

  /**
   * Mark a message as read
   * @param {number} messageId - The ID of the message to mark as read
   */
  markMessageAsRead(messageId) {
    if (!this.connected) {
      return false;
    }
    
    const message = {
      type: 'read',
      message_id: messageId
    };
    
    this.socket.send(JSON.stringify(message));
    return true;
  }

  /**
   * Get the list of online users in the conversation
   * @returns {Array} - Array of user IDs who are online
   */
  getOnlineUsers() {
    return Array.from(this.onlineUsers);
  }

  /**
   * Check if a user is online
   * @param {number} userId - The user ID to check
   * @returns {boolean} - Whether the user is online
   */
  isUserOnline(userId) {
    return this.onlineUsers.has(userId);
  }

  /**
   * Handle WebSocket open event
   * @private
   */
  _handleOpen() {
    this.connected = true;
    this.reconnectAttempts = 0;
    
    if (this.callbacks.onConnect) {
      this.callbacks.onConnect();
    }
  }

  /**
   * Handle WebSocket message event
   * @private
   * @param {MessageEvent} event - The WebSocket message event
   */
  _handleMessage(event) {
    try {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'message':
          if (this.callbacks.onMessage) {
            this.callbacks.onMessage(data);
          }
          break;
        
        case 'typing':
          if (this.callbacks.onTyping) {
            this.callbacks.onTyping(data.user_id, data.username, data.is_typing);
          }
          break;
        
        case 'read':
          if (this.callbacks.onRead) {
            this.callbacks.onRead(data.message_id, data.user_id);
          }
          break;
        
        case 'user_online':
          this.onlineUsers.add(data.user_id);
          if (this.callbacks.onUserOnline) {
            this.callbacks.onUserOnline(data.user_id, data.username, data.full_name);
          }
          break;
        
        case 'user_offline':
          this.onlineUsers.delete(data.user_id);
          if (this.callbacks.onUserOffline) {
            this.callbacks.onUserOffline(data.user_id, data.username);
          }
          break;
        
        default:
          console.warn('Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }

  /**
   * Handle WebSocket close event
   * @private
   */
  _handleClose() {
    this.connected = false;
    this.onlineUsers.clear();
    
    if (this.callbacks.onDisconnect) {
      this.callbacks.onDisconnect();
    }
    
    // Try to reconnect if we haven't exceeded max attempts
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      
      if (this.callbacks.onReconnecting) {
        this.callbacks.onReconnecting(this.reconnectAttempts, delay);
      }
      
      this.reconnectTimeout = setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      if (this.callbacks.onReconnectFailed) {
        this.callbacks.onReconnectFailed();
      }
    }
  }

  /**
   * Handle WebSocket error event
   * @private
   * @param {Event} error - The WebSocket error event
   */
  _handleError(error) {
    console.error('WebSocket error:', error);
    
    if (this.callbacks.onError) {
      this.callbacks.onError(error);
    }
  }
}

export default ChatWebSocket;
