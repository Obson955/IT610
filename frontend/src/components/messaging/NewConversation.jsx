import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useWebSocket } from '../../contexts/WebSocketContext';
import { messagingAPI } from '../../utils/api';

const NewConversation = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token, user } = useAuth();
  const { isUserOnline } = useWebSocket();
  const navigate = useNavigate();
  
  // Search for users
  useEffect(() => {
    const searchUsers = async () => {
      if (!searchTerm.trim() || searchTerm.length < 2) {
        setSearchResults([]);
        return;
      }
      
      try {
        setIsLoading(true);
        setError(null);
        
        const data = await messagingAPI.searchUsers(searchTerm, token);
        
        // Filter out current user and already selected users
        const filteredResults = data.filter(u => 
          u.id !== user.id && !selectedUsers.some(selected => selected.id === u.id)
        );
        
        setSearchResults(filteredResults);
      } catch (err) {
        console.error('Error searching users:', err);
        setError('Failed to search users. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    const timeoutId = setTimeout(searchUsers, 500);
    
    return () => clearTimeout(timeoutId);
  }, [searchTerm, token, user, selectedUsers]);
  
  // Handle user selection
  const handleSelectUser = (user) => {
    setSelectedUsers(prev => [...prev, user]);
    setSearchTerm('');
    setSearchResults([]);
  };
  
  // Handle user removal
  const handleRemoveUser = (userId) => {
    setSelectedUsers(prev => prev.filter(u => u.id !== userId));
  };
  
  // Create a new conversation
  const handleCreateConversation = async () => {
    if (selectedUsers.length === 0) {
      setError('Please select at least one user to start a conversation with.');
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      
      // Create the conversation
      const userIds = selectedUsers.map(u => u.id);
      const conversation = await messagingAPI.createConversation(userIds, token);
      
      // Navigate to the new conversation
      navigate(`/messaging/conversations/${conversation.id}`);
    } catch (err) {
      console.error('Error creating conversation:', err);
      setError('Failed to create conversation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="bg-white rounded-lg p-4">
      <h2 className="text-xl font-semibold mb-4">New Conversation</h2>
      
      {/* Selected users */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          To:
        </label>
        <div className="flex flex-wrap gap-2 p-2 border rounded-lg min-h-[2.5rem]">
          {selectedUsers.map(user => (
            <div 
              key={user.id}
              className="flex items-center bg-blue-100 text-blue-800 rounded-full px-3 py-1"
            >
              <span className="mr-1">{user.username}</span>
              <button
                onClick={() => handleRemoveUser(user.id)}
                className="text-blue-500 hover:text-blue-700 focus:outline-none"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          ))}
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={selectedUsers.length > 0 ? "" : "Search for users..."}
            className="flex-1 min-w-[150px] outline-none"
          />
        </div>
      </div>
      
      {/* Search results */}
      {searchTerm.trim().length > 0 && (
        <div className="mb-4 max-h-60 overflow-y-auto border rounded-lg">
          {isLoading ? (
            <div className="p-4 text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
            </div>
          ) : error ? (
            <div className="p-4 text-center text-red-500">
              {error}
            </div>
          ) : searchResults.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              {searchTerm.length < 2 ? 'Type at least 2 characters to search' : 'No users found'}
            </div>
          ) : (
            <ul>
              {searchResults.map(user => (
                <li 
                  key={user.id}
                  onClick={() => handleSelectUser(user)}
                  className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                >
                  <div className="flex items-center">
                    <div className="relative mr-3">
                      <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-semibold">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      {isUserOnline(user.id) && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    <div>
                      <div className="font-medium">{user.username}</div>
                      {user.first_name && user.last_name && (
                        <div className="text-sm text-gray-500">
                          {user.first_name} {user.last_name}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      
      {/* Error message */}
      {error && !isLoading && !searchTerm.trim() && (
        <div className="mb-4 text-red-500">
          {error}
        </div>
      )}
      
      {/* Create button */}
      <div className="flex justify-end">
        <button
          onClick={() => navigate('/messaging')}
          className="mr-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          onClick={handleCreateConversation}
          disabled={selectedUsers.length === 0 || isLoading}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
        >
          {isLoading ? (
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Creating...
            </div>
          ) : (
            'Start Conversation'
          )}
        </button>
      </div>
    </div>
  );
};

export default NewConversation;
