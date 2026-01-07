import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Send, Paperclip, Video, Phone, MoreVertical,
  CheckCheck, Download, Calendar, AlertCircle, Ban
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

const InAppChat = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);

  const messagesEndRef = useRef(null);

  // 1. Fetch Conversations (Contacts)
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoadingContacts(true);
        const response = await api.get('/chat/conversations');
        // Backend returns list of conversations with partner details
        setContacts(response.data.conversations || []);

        // Auto-select first contact if available
        if (response.data.conversations && response.data.conversations.length > 0) {
          setSelectedContact(response.data.conversations[0]);
        }
      } catch (error) {
        console.error('Failed to fetch contacts:', error);
      } finally {
        setLoadingContacts(false);
      }
    };

    fetchContacts();
  }, []);

  // 2. Fetch Messages when contact changes
  useEffect(() => {
    if (!selectedContact) return;

    const fetchMessages = async () => {
      try {
        const response = await api.get(`/chat/history/${selectedContact.partner_id}`);
        setMessages(response.data.messages || []);
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      }
    };

    fetchMessages();
    // In a real app, you'd set up polling or a socket connection here
    const interval = setInterval(fetchMessages, 5000); // Simple polling every 5s
    return () => clearInterval(interval);
  }, [selectedContact]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedContact) return;

    try {
      const payload = {
        recipient_id: selectedContact.partner_id,
        content: messageInput
      };

      // Optimistic update
      const newMessage = {
        id: Date.now(), // temporary ID
        sender_id: user.id,
        content: messageInput,
        created_at: new Date().toISOString(),
        is_read: false
      };
      setMessages([...messages, newMessage]);
      setMessageInput('');

      await api.post('/chat/send', payload);
      // Refresh to get server confirmed message
      const response = await api.get(`/chat/history/${selectedContact.partner_id}`);
      setMessages(response.data.messages || []);

    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.partner_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-screen bg-[#F9FAFB] flex overflow-hidden">

      {/* --- LEFT: Contacts List --- */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-[#0A1E41]">Messages</h1>
            <button className="p-2 bg-[#2563EB] text-white rounded-lg hover:bg-blue-700 transition">
              <Send size={16} />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto">
          {loadingContacts ? (
            <div className="p-4 text-center text-slate-400 text-sm">Loading contacts...</div>
          ) : filteredContacts.length === 0 ? (
            <div className="p-4 text-center text-slate-400 text-sm">No conversations found.</div>
          ) : (
            filteredContacts.map((contact) => (
              <div
                key={contact.id}
                onClick={() => setSelectedContact(contact)}
                className={`p-4 border-b border-gray-100 cursor-pointer transition hover:bg-gray-50 ${selectedContact?.id === contact.id ? 'bg-blue-50 border-l-4 border-l-[#2563EB]' : ''
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={contact.partner_avatar || `https://ui-avatars.com/api/?name=${contact.partner_name}`}
                      className="w-12 h-12 rounded-full"
                      alt={contact.partner_name}
                    />
                    {contact.online && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-bold text-[#0A1E41] truncate">{contact.partner_name}</h3>
                      <span className="text-xs text-slate-400">{new Date(contact.last_message_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{contact.last_message_preview}</p>
                  </div>
                  {contact.unread_count > 0 && (
                    <span className="w-5 h-5 bg-[#2563EB] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {contact.unread_count}
                    </span>
                  )}
                </div>
              </div>
            )))}
        </div>
      </div>

      {/* --- CENTER: Chat Window --- */}
      <div className="flex-1 flex flex-col bg-white">
        {!selectedContact ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <Send size={48} className="mb-4 opacity-20" />
            <p>Select a conversation to start messaging</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="h-20 px-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={selectedContact.partner_avatar || `https://ui-avatars.com/api/?name=${selectedContact.partner_name}`}
                    className="w-12 h-12 rounded-full"
                    alt={selectedContact.partner_name}
                  />
                </div>
                <div>
                  <h2 className="font-bold text-[#0A1E41]">{selectedContact.partner_name}</h2>
                  <p className="text-xs text-slate-500">{selectedContact.partner_role || 'User'}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="p-2.5 bg-gray-100 text-slate-600 rounded-lg hover:bg-gray-200 transition">
                  <Video size={18} />
                </button>
                <button className="p-2.5 bg-gray-100 text-slate-600 rounded-lg hover:bg-gray-200 transition">
                  <Phone size={18} />
                </button>
              </div>
            </div>

            {/* Session Notice */}
            <div className="px-6 py-2 bg-blue-50 border-b border-blue-100">
              <p className="text-xs text-blue-700 text-center">
                <AlertCircle size={14} className="inline mr-1" />
                Communications on Haki Yetu are secure and privileged.
              </p>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.map((msg, index) => {
                const isMe = String(msg.sender_id) === String(user.id);
                return (
                  <div
                    key={msg.id || index}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-md ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                      <div
                        className={`px-4 py-3 rounded-2xl ${isMe
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white border border-gray-200 text-slate-700'
                          }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                      </div>

                      <div className={`flex items-center gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                        <span className="text-xs text-slate-400">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {isMe && (
                          <CheckCheck size={14} className={msg.is_read ? "text-blue-500" : "text-slate-400"} />
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-end gap-3">
                <button className="p-3 bg-gray-100 text-slate-600 rounded-xl hover:bg-gray-200 transition">
                  <Paperclip size={20} />
                </button>

                <div className="flex-1">
                  <textarea
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Type a message..."
                    rows={1}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  />
                </div>

                <button
                  onClick={handleSendMessage}
                  className="p-3 bg-[#2563EB] text-white rounded-xl hover:bg-blue-700 transition"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

    </div>
  );
};

export default InAppChat;
