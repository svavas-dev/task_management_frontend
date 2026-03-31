// src/pages/FunctionalMentor/Dashboard/Communication/MessagingSystem.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Send, 
  Plus, 
  Search, 
  Video, 
  Phone, 
  MoreVertical,
  Hash,
  User,
  Users,
  Smile,
  Paperclip,
  CheckCheck
} from 'lucide-react';
import { Message, ChatChannel } from '@/pages/FunctionalMentor/types';

interface MessagingSystemProps {
  colors: any;
}

const MessagingSystem: React.FC<MessagingSystemProps> = ({ colors }) => {
  const [activeChannel, setActiveChannel] = useState<string>('c1');
  const [messageText, setMessageText] = useState('');

  const channels: ChatChannel[] = [
    { id: 'c1', name: 'Global Chatroom', type: 'global', unreadCount: 0 },
    { id: 'c2', name: 'Team Alpha (E-Commerce)', type: 'team', unreadCount: 5 },
    { id: 'c3', name: 'Dr. Sarah (DM)', type: 'dm', unreadCount: 0 },
    { id: 'c4', name: 'Architecture Review Group', type: 'group', unreadCount: 2 }
  ];

  const [messages, setMessages] = useState<Message[]>([
    { id: 'm1', sender: 'System', content: 'Welcome to the Global Chatroom. Anybody in the project can participate.', timestamp: '09:00 AM', type: 'system' },
    { id: 'm2', sender: 'Nitya', content: 'Hey Sarah, can you review the latest architectural diagram in Team Alpha?', timestamp: '10:30 AM', type: 'text' },
    { id: 'm3', sender: 'Dr. Sarah Chen', content: 'Sure, I saw the notification. I will add my comments by EOD.', timestamp: '10:35 AM', type: 'text' },
  ]);

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'Dr. Sarah Chen',
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text'
    };
    setMessages([...messages, newMessage]);
    setMessageText('');
    // api to be implemented here
    console.log(`Message sent to channel ${activeChannel}`);
  };

  return (
    <div className="flex h-[600px] rounded-2xl overflow-hidden border shadow-xl" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
      
      {/* Sidebar: Channels & DMs */}
      <div className="w-64 border-r flex flex-col" style={{ backgroundColor: colors.beige, borderColor: `${colors.weatheredSaddle}20` }}>
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: `${colors.weatheredSaddle}10` }}>
          <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: colors.espresso }}>Discussions</h3>
          <button className="p-1.5 rounded-lg hover:bg-white/50 transition-colors">
            <Plus className="w-4 h-4" style={{ color: colors.espresso }} />
          </button>
        </div>
        
        <div className="p-3">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: colors.weatheredSaddle }} />
              <input 
                type="text" 
                placeholder="Search chats..."
                className="w-full pl-9 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:ring-1"
                style={{ backgroundColor: 'white', borderColor: `${colors.weatheredSaddle}20` }}
              />
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {channels.map((channel) => {
            const isActive = activeChannel === channel.id;
            return (
              <button
                key={channel.id}
                onClick={() => setActiveChannel(channel.id)}
                className="w-full flex items-center justify-between p-2.5 rounded-xl transition-all group"
                style={{ 
                  backgroundColor: isActive ? `${colors.desertSaddle}15` : 'transparent',
                }}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 rounded-lg" style={{ backgroundColor: isActive ? `${colors.desertSaddle}20` : 'white' }}>
                    {channel.type === 'global' && <Hash className="w-4 h-4" style={{ color: isActive ? colors.desertSaddle : colors.weatheredSaddle }} />}
                    {channel.type === 'team' && <Users className="w-4 h-4" style={{ color: isActive ? colors.desertSaddle : colors.weatheredSaddle }} />}
                    {channel.type === 'dm' && <User className="w-4 h-4" style={{ color: isActive ? colors.desertSaddle : colors.weatheredSaddle }} />}
                    {channel.type === 'group' && <MessageSquare className="w-4 h-4" style={{ color: isActive ? colors.desertSaddle : colors.weatheredSaddle }} />}
                  </div>
                  <span className="text-xs font-semibold whitespace-nowrap overflow-hidden text-ellipsis" 
                        style={{ color: isActive ? colors.espresso : colors.wealtheredSaddle }}>
                    {channel.name}
                  </span>
                </div>
                {channel.unreadCount ? (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full text-white bg-red-500 font-bold">
                    {channel.unreadCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ backgroundColor: 'white', borderColor: `${colors.weatheredSaddle}10` }}>
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-orange-500/5">
               <Hash className="w-5 h-5 text-orange-600" />
            </div>
            <div>
               <h4 className="text-sm font-bold" style={{ color: colors.espresso }}>{channels.find(c => c.id === activeChannel)?.name}</h4>
               <p className="text-[10px] text-green-600 font-medium">● 12 active members</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors" title="Video Call">
              <Video className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
            </button>
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors" title="Voice Call">
              <Phone className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
            </button>
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <MoreVertical className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
            </button>
          </div>
        </div>

        {/* Message History */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-grid-pattern">
          {messages.map((msg) => {
            const isMe = msg.sender === 'Dr. Sarah Chen';
            const isSystem = msg.type === 'system';

            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center">
                  <span className="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white border shadow-sm" style={{ color: colors.weatheredSaddle, borderColor: `${colors.weatheredSaddle}20` }}>
                    {msg.content}
                  </span>
                </div>
              );
            }

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[70%] flex items-start space-x-3 ${isMe ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-sm"
                       style={{ backgroundColor: isMe ? colors.desertSaddle : 'white', color: isMe ? 'white' : colors.espresso, border: !isMe ? `1px solid ${colors.weatheredSaddle}20` : 'none' }}>
                    {msg.sender[0]}
                  </div>
                  <div className="space-y-1">
                    <div className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm ${isMe ? 'rounded-tr-none' : 'rounded-tl-none'}`}
                         style={{ backgroundColor: isMe ? colors.espresso : 'white', color: isMe ? colors.cream : colors.espresso, border: !isMe ? `1px solid ${colors.weatheredSaddle}10` : 'none' }}>
                      {msg.content}
                    </div>
                    <div className={`flex items-center space-x-2 text-[10px] ${isMe ? 'justify-end' : 'justify-start'}`} style={{ color: colors.weatheredSaddle }}>
                      {!isMe && <span className="font-bold">{msg.sender}</span>}
                      <span>{msg.timestamp}</span>
                      {isMe && <CheckCheck className="w-3 h-3 text-blue-500" />}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Message Input */}
        <div className="p-4 bg-white border-t" style={{ borderColor: `${colors.weatheredSaddle}10` }}>
          <div className="flex items-center space-x-3">
             <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
               <Paperclip className="w-4 h-4 flex-shrink-0" style={{ color: colors.weatheredSaddle }} />
             </button>
             <div className="flex-1 relative">
                <input 
                  type="text" 
                  value={messageText}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type a message or use @ to mention someone..."
                  className="w-full pl-4 pr-12 py-3 rounded-xl border-2 focus:outline-none focus:ring-0 text-sm transition-all"
                  style={{ backgroundColor: colors.beige, borderColor: 'transparent', color: colors.espresso }}
                />
                <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-white/50">
                   <Smile className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
                </button>
             </div>
             <button 
               onClick={handleSendMessage}
               disabled={!messageText.trim()}
               className="p-3 rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
               style={{ backgroundColor: colors.desertSaddle, color: colors.cream }}
             >
               <Send className="w-4 h-4" />
             </button>
          </div>
          <div className="mt-2 text-[10px] flex items-center justify-between px-2" style={{ color: colors.weatheredSaddle }}>
             <p>Supports: Images, Documents, Mentions (@), and Code Blocks</p>
             <p className="font-bold italic">Collaborative Workspace Enabled</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessagingSystem;
