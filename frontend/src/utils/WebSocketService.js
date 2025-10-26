/**
 * WebSocketService.js
 * 
 * A utility class for managing WebSocket connections in the Nwayo marketplace.
 * Handles connection, reconnection, message sending, and event handling.
 */

class WebSocketService {
  constructor() {
    this.socket = null;
    this.token = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectTimeout = null;
    this.baseReconnectDelay = 1000; // Start with 1 second delay
    this.eventHandlers = {
      message: [],
      typing: [],
      read: [],
      online: [],
      connect: [],
      disconnect: [],
      error: []
    };
    this.onlineUsers = new Set();
  }

  /**
   * Initialize the WebSocket connection
   * @param {string} token - The authentication token
   * @param {string} wsUrl - The WebSocket URL (optional, defaults to the current host)
   */
  init(token, wsUrl = null) {
    this.token = token;
    
    // If no wsUrl is provided, construct one based on the current host
    if (!wsUrl) {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      wsUrl = `${protocol}//${host}/ws/chat/?token=${token}`;
    } else {
      // Ensure the token is appended to the provided URL
      wsUrl = `${wsUrl}${wsUrl.includes('?') ? '&' : '?'}token=${token}`;
    }
    
    this.connect(wsUrl);
    
    // Add event listener for when the browser goes online/offline
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());
  }

  /**
   * Connect to the WebSocket server
   * @param {string} url - The WebSocket URL
   */
  connect(url) {
    if (this.socket) {
      this.socket.close();
    }
    
    try {
      this.socket = new WebSocket(url);
      
      this.socket.onopen = () => {
        console.log('WebSocket connection established');
        this.connected = true;
        this.reconnectAttempts = 0;
        this.triggerEvent('connect');
      };
      
      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      this.socket.onclose = (event) => {
        this.connected = false;
        console.log(`WebSocket connection closed: ${event.code} ${event.reason}`);
        this.triggerEvent('disconnect', { code: event.code, reason: event.reason });
        
        // Attempt to reconnect if the close wasn't intentional
        if (event.code !== 1000) {
          this.attemptReconnect();
        }
      };
      
      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.triggerEvent('error', error);
      };
    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      this.triggerEvent('error', error);
      this.attemptReconnect();
    }
  }

  /**
   * Attempt to reconnect to the WebSocket server with exponential backoff
   */
  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Maximum reconnection attempts reached');
      return;
    }
    
    // Clear any existing timeout
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }
    
    // Calculate delay with exponential backoff (1s, 2s, 4s, 8s, 16s)
    const delay = this.baseReconnectDelay * Math.pow(2, this.reconnectAttempts);
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
    
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectAttempts++;
      
      // Reconstruct the WebSocket URL with the token
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      const url = `${protocol}//${host}/ws/chat/?token=${this.token}`;
      
      this.connect(url);
    }, delay);
  }

  /**
   * Handle browser coming online
   */
  handleOnline() {
    console.log('Browser is online, attempting to reconnect WebSocket');
    if (!this.connected) {
      this.reconnectAttempts = 0; // Reset reconnect attempts
      this.attemptReconnect();
    }
  }

  /**
   * Handle browser going offline
   */
  handleOffline() {
    console.log('Browser is offline, WebSocket will reconnect when online');
    this.connected = false;
    this.triggerEvent('disconnect', { code: 0, reason: 'Browser offline' });
  }

  /**
   * Close the WebSocket connection
   */
  disconnect() {
    if (this.socket) {
      this.socket.close(1000, 'User disconnected');
      this.socket = null;
    }
    
    this.connected = false;
    
    // Remove event listeners
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
    
    // Clear any pending reconnect
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  /**
   * Send a message through the WebSocket
   * @param {Object} data - The data to send
   * @returns {boolean} - Whether the message was sent
   */
  send(data) {
    if (!this.connected || !this.socket) {
      console.error('Cannot send message: WebSocket is not connected');
      return false;
    }
    
    try {
      this.socket.send(JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error sending WebSocket message:', error);
      return false;
    }
  }

  /**
   * Send a chat message
   * @param {number} conversationId - The ID of the conversation
   * @param {string} content - The message content
   * @returns {boolean} - Whether the message was sent
   */
  sendMessage(conversationId, content) {
    return this.send({
      type: 'chat_message',
      conversation_id: conversationId,
      content: content
    });
  }

  /**
   * Send a typing indicator
   * @param {number} conversationId - The ID of the conversation
   * @param {boolean} isTyping - Whether the user is typing
   * @returns {boolean} - Whether the indicator was sent
   */
  sendTypingIndicator(conversationId, isTyping) {
    return this.send({
      type: 'typing',
      conversation_id: conversationId,
      is_typing: isTyping
    });
  }

  /**
   * Send a read receipt
   * @param {number} conversationId - The ID of the conversation
   * @param {number} messageId - The ID of the last read message
   * @returns {boolean} - Whether the receipt was sent
   */
  sendReadReceipt(conversationId, messageId) {
    return this.send({
      type: 'read_receipt',
      conversation_id: conversationId,
      message_id: messageId
    });
  }

  /**
   * Handle incoming WebSocket messages
   * @param {Object} data - The parsed message data
   */
  handleMessage(data) {
    const messageType = data.type;
    
    // Handle different message types
    switch (messageType) {
      case 'chat_message':
        this.triggerEvent('message', data);
        break;
        
      case 'typing':
        this.triggerEvent('typing', data);
        break;
        
      case 'read_receipt':
        this.triggerEvent('read', data);
        break;
        
      case 'online_status':
        this.handleOnlineStatus(data);
        break;
        
      default:
        console.log('Unknown message type:', messageType, data);
    }
  }

  /**
   * Handle online status updates
   * @param {Object} data - The online status data
   */
  handleOnlineStatus(data) {
    if (data.users) {
      // Update our set of online users
      this.onlineUsers = new Set(data.users);
      this.triggerEvent('online', { users: Array.from(this.onlineUsers) });
    } else if (data.user_id) {
      // Single user status update
      if (data.online) {
        this.onlineUsers.add(data.user_id);
      } else {
        this.onlineUsers.delete(data.user_id);
      }
      
      this.triggerEvent('online', { 
        users: Array.from(this.onlineUsers),
        updated: {
          userId: data.user_id,
          online: data.online
        }
      });
    }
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
   * Get the list of online users
   * @returns {Array} - Array of user IDs who are online
   */
  getOnlineUsers() {
    return Array.from(this.onlineUsers);
  }

  /**
   * Register an event handler
   * @param {string} event - The event type to listen for
   * @param {Function} callback - The callback function
   */
  on(event, callback) {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].push(callback);
    }
  }

  /**
   * Remove an event handler
   * @param {string} event - The event type
   * @param {Function} callback - The callback function to remove
   */
  off(event, callback) {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event] = this.eventHandlers[event].filter(
        handler => handler !== callback
      );
    }
  }

  /**
   * Trigger an event
   * @param {string} event - The event type to trigger
   * @param {Object} data - The event data
   */
  triggerEvent(event, data = {}) {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} event handler:`, error);
        }
      });
    }
  }
}

// Create a singleton instance
const webSocketService = new WebSocketService();

export default webSocketService;
