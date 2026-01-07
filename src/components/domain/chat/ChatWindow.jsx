import React, { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, Phone, Video, MessageCircle } from 'lucide-react';
import { io } from 'socket.io-client';
import { useAuth } from '../../../context/AuthContext';
import chatService from '../../../services/chat.service';

const ChatWindow = ({ selectedConversation }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load initial messages via API
  useEffect(() => {
    if (selectedConversation && selectedConversation.participant) {
      setLoading(true);
      setMessages([]);
      // Use partner_id to fetch chat history
      const partnerId = selectedConversation.participant.id;
      chatService.getConversationMessages(partnerId)
        .then(msgs => {
          // Map to UI format
          const formatted = (msgs || []).map(m => ({
            id: m.id,
            content: m.message || m.content,
            senderId: m.sender_id,
            timestamp: m.sent_at || m.created_at,
            isMine: String(m.sender_id) === String(user?.id)
          }));
          setMessages(formatted);
        })
        .catch(err => console.error("Error loading messages", err))
        .finally(() => setLoading(false));
    }
  }, [selectedConversation, user?.id]);

  useEffect(() => {
    if (!selectedConversation) return;

    // Initialize socket connection
    const token = localStorage.getItem('token');
    const socketConnection = io('http://localhost:5000', {
      auth: { token }
    });

    socketConnection.on('connect', () => {
      console.log('Connected to chat server');
      // Join chat room with partner
      socketConnection.emit('join_chat', {
        partner_id: selectedConversation.participant.id
      });
    });

    socketConnection.on('receive_message', (message) => {
      setMessages(prev => [...prev, {
        id: message.id,
        content: message.message || message.content,
        senderId: message.sender_id,
        timestamp: message.created_at,
        isMine: message.sender_id === user?.id
      }]);
    });

    socketConnection.on('disconnect', () => {
      console.log('Disconnected from chat server');
    });

    setSocket(socketConnection);

    return () => {
      socketConnection.disconnect();
    };
  }, [selectedConversation, user?.id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket || !selectedConversation) return;

    const recipientId = selectedConversation.participant.id;
    const content = newMessage.trim();

    const messageData = {
      content,
      recipient_id: recipientId,
      message: content // duplicative but safe
    };

    try {
      // Emit message via socket (which also saves to DB)
      socket.emit('send_message', messageData);

      // Optimistically add message to UI (Socket usually echoes back receive_message, but for speed we can add pending)
      // Actually, we rely on the socket 'receive_message' or 'message_sent' ack.
      // But standard practice: add immediately.
      // However, if we add immediately AND listen to receive_message, we might duplicate if not checking IDs.
      // The socket event 'receive_message' is broadcast to the room, including sender.
      // So we can just wait for that. Or filter duplicates.

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const formatTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!selectedConversation) {
    return (
      <div className="flex-1 bg-gray-50 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
          <p>Choose a contact to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50 flex flex-col">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center overflow-hidden">
              {selectedConversation.participant.avatar ? (
                <img src={selectedConversation.participant.avatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-sm font-medium">{selectedConversation.participant.name[0]}</span>
              )}
            </div>
            <div>
              <h3 className="font-medium text-gray-900">
                {selectedConversation.participant.name}
              </h3>
              <p className="text-sm text-gray-500">
                {selectedConversation.participant.role}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
              <Phone className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
              <Video className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={message.id || index}
              className={`flex ${message.isMine ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.isMine
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-900'
                  }`}
              >
                <p className="text-sm">{message.content}</p>
                <p
                  className={`text-xs mt-1 ${message.isMine ? 'text-blue-100' : 'text-gray-500'
                    }`}
                >
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex items-end space-x-3">
          <button
            type="button"
            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          <div className="flex-1">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
              placeholder="Type your message..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows="1"
              style={{ minHeight: '40px', maxHeight: '120px' }}
            />
          </div>

          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
