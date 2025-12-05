import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon } from 'lucide-react';
import { User, ChatMessage } from '../types';

interface ChatWindowProps {
  currentUser: User;
  recipientName: string;
  isOpen: boolean;
  onClose: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ currentUser, recipientName, isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', senderId: 'other', text: 'Is this item still available?', timestamp: Date.now() - 100000, isRead: true }
  ]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      text: inputText,
      timestamp: Date.now(),
      isRead: false
    };

    setMessages([...messages, newMessage]);
    setInputText('');

    // Simulate response
    setTimeout(() => {
      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        senderId: 'other',
        text: 'Thanks for reaching out! Let me check.',
        timestamp: Date.now(),
        isRead: false
      };
      setMessages(prev => [...prev, response]);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 w-80 md:w-96 bg-white dark:bg-slate-800 rounded-t-xl shadow-2xl border border-gray-200 dark:border-slate-700 flex flex-col overflow-hidden z-50 h-[500px]">
      {/* Header */}
      <div className="bg-primary p-4 flex justify-between items-center text-white">
        <div className="flex items-center space-x-2">
          <div className="p-1 bg-white/20 rounded-full">
            <UserIcon size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm">{recipientName}</h3>
            <span className="text-xs text-green-200 flex items-center">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-1"></span> Online
            </span>
          </div>
        </div>
        <button onClick={onClose} className="hover:bg-white/20 p-1 rounded">X</button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-slate-900 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUser.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                isMe 
                  ? 'bg-primary text-white rounded-br-none' 
                  : 'bg-white dark:bg-slate-700 text-gray-800 dark:text-gray-200 rounded-bl-none shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white dark:bg-slate-800 border-t dark:border-slate-700 flex items-center space-x-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className="flex-1 bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button onClick={handleSend} className="p-2 bg-primary text-white rounded-full hover:bg-primary/90 transition">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
