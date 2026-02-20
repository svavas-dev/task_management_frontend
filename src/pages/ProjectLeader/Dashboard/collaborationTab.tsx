import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Calendar, 
  FileText, 
  Users,
  Send,
  Paperclip,
  Mic,
  Video,
  Bell,
  Search,
  MoreVertical,
  ThumbsUp,
  Share2,
  Download
} from 'lucide-react';

interface Message {
  id: string;
  sender: string;
  senderRole: string;
  content: string;
  timestamp: string;
  type: 'text' | 'file' | 'meeting';
  attachments?: FileAttachment[];
  read: boolean;
  reactions: Reaction[];
}

interface Reaction {
  emoji: string;
  count: number;
  users: string[];
}

interface FileAttachment {
  name: string;
  type: string;
  size: number;
  url: string;
}

interface Meeting {
  id: string;
  title: string;
  organizer: string;
  date: string;
  time: string;
  duration: number;
  participants: string[];
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  agenda: string[];
}

const CollaborationTab: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      sender: 'Alex Johnson', 
      senderRole: 'Lead Developer', 
      content: 'Has everyone reviewed the latest API documentation? We need feedback by EOD.', 
      timestamp: '2024-01-15T10:30:00', 
      type: 'text', 
      read: true,
      reactions: [{ emoji: '👍', count: 3, users: ['Maria', 'David', 'Sarah'] }]
    },
    { 
      id: '2', 
      sender: 'Maria Garcia', 
      senderRole: 'UX Designer', 
      content: 'I\'ve uploaded the new design system components. Please review them when you get a chance.', 
      timestamp: '2024-01-15T11:15:00', 
      type: 'file', 
      attachments: [{ name: 'design-system.fig', type: 'figma', size: 5242880, url: '#' }], 
      read: true,
      reactions: []
    },
    { 
      id: '3', 
      sender: 'David Chen', 
      senderRole: 'Project Manager', 
      content: 'Team meeting scheduled for tomorrow at 10 AM to discuss Q2 roadmap.', 
      timestamp: '2024-01-15T12:00:00', 
      type: 'meeting', 
      read: false,
      reactions: []
    },
  ]);

  const [meetings] = useState<Meeting[]>([
    { id: '1', title: 'Sprint Planning', organizer: 'David Chen', date: '2024-01-16', time: '10:00', duration: 60, participants: ['Alex Johnson', 'Maria Garcia', 'Sarah Wilson', 'John Smith'], status: 'scheduled', agenda: ['Sprint goals', 'Task assignments', 'Risk assessment'] },
    { id: '2', title: 'Design Review', organizer: 'Maria Garcia', date: '2024-01-17', time: '14:00', duration: 45, participants: ['Alex Johnson', 'David Chen'], status: 'scheduled', agenda: ['UI components review', 'User feedback discussion'] },
    { id: '3', title: 'Client Demo', organizer: 'David Chen', date: '2024-01-18', time: '11:00', duration: 90, participants: ['All Team Members'], status: 'scheduled', agenda: ['Feature showcase', 'Client feedback', 'Next steps'] },
  ]);

  const [documents] = useState([
    { id: '1', name: 'Project Charter v2.1.pdf', type: 'pdf', owner: 'David Chen', lastModified: '2 hours ago', size: '2.1 MB', shared: 8 },
    { id: '2', name: 'Technical Specs.docx', type: 'doc', owner: 'Alex Johnson', lastModified: '1 day ago', size: '1.5 MB', shared: 5 },
    { id: '3', name: 'Design System.fig', type: 'figma', owner: 'Maria Garcia', lastModified: '3 hours ago', size: '5.2 MB', shared: 12 },
    { id: '4', name: 'Q2 Roadmap.xlsx', type: 'excel', owner: 'David Chen', lastModified: '2 days ago', size: '850 KB', shared: 10 },
  ]);

  const [newMessage, setNewMessage] = useState<string>('');
  const [activeChannel, setActiveChannel] = useState<'general' | 'design' | 'development' | 'random'>('general');

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const getStatusColor = (status: Meeting['status']): string => {
    switch (status) {
      case 'scheduled': return 'bg-[#228B22]/20 text-[#228B22]';
      case 'in-progress': return 'bg-[#D2691E]/20 text-[#D2691E]';
      case 'completed': return 'bg-[#8B4513]/20 text-[#8B4513]';
      case 'cancelled': return 'bg-[#B22222]/20 text-[#B22222]';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSendMessage = (): void => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: `msg-${Date.now()}`,
      sender: 'You',
      senderRole: 'Project Leader',
      content: newMessage,
      timestamp: new Date().toISOString(),
      type: 'text',
      read: true,
      reactions: []
    };

    setMessages([message, ...messages]);
    setNewMessage('');
  };

  const channels = [
    { id: 'general', name: 'General', unread: 3, icon: '💬' },
    { id: 'design', name: 'Design', unread: 1, icon: '🎨' },
    { id: 'development', name: 'Development', unread: 0, icon: '💻' },
    { id: 'random', name: 'Random', unread: 0, icon: '🎯' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#2C1810]">Collaboration Hub</h2>
            <p className="text-[#8B4513]">Communicate, share, and collaborate with your team</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#8B4513]" size={20} />
              <input
                type="text"
                placeholder="Search messages..."
                className="pl-10 pr-4 py-2 bg-white/50 rounded-xl border border-[#D2691E]/30 focus:outline-none focus:ring-2 focus:ring-[#8B4513]/50"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-2.5 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium"
            >
              <Video size={20} className="inline mr-2" />
              Start Meeting
            </motion.button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Unread Messages', value: messages.filter(m => !m.read).length, icon: <MessageSquare size={20} />, color: 'from-[#8B4513] to-[#A0522D]' },
            { label: 'Upcoming Meetings', value: meetings.filter(m => m.status === 'scheduled').length, icon: <Calendar size={20} />, color: 'from-[#D2691E] to-[#F4A460]' },
            { label: 'Shared Files', value: documents.length, icon: <FileText size={20} />, color: 'from-[#228B22] to-[#32CD32]' },
            { label: 'Active Members', value: '24', icon: <Users size={20} />, color: 'from-[#B22222] to-[#FF6347]' }
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white/50 p-4 rounded-xl backdrop-blur-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#8B4513]">{stat.label}</p>
                  <p className="text-2xl font-bold text-[#2C1810]">{stat.value}</p>
                </div>
                <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color}`}>
                  <div className="text-white">{stat.icon}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Main Collaboration Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Channels */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 space-y-4"
        >
          {/* Channels */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-[#2C1810] mb-4">Channels</h3>
            <div className="space-y-2">
              {channels.map((channel) => (
                <motion.button
                  key={channel.id}
                  whileHover={{ x: 5 }}
                  onClick={() => setActiveChannel(channel.id as 'general' | 'design' | 'development' | 'random')}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                    activeChannel === channel.id
                      ? 'bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white'
                      : 'bg-white/50 hover:bg-white/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{channel.icon}</span>
                    <span className="font-medium">{channel.name}</span>
                  </div>
                  {channel.unread > 0 && (
                    <span className="px-2 py-1 text-xs bg-white/20 rounded-full">
                      {channel.unread}
                    </span>
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Upcoming Meetings */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-[#2C1810] mb-4">Upcoming Meetings</h3>
            <div className="space-y-4">
              {meetings.slice(0, 2).map((meeting) => (
                <motion.div
                  key={meeting.id}
                  whileHover={{ y: -2 }}
                  className="bg-gradient-to-r from-[#FAEBD7] to-white p-4 rounded-xl"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-[#2C1810]">{meeting.title}</h4>
                    <span className={`px-2 py-1 text-xs rounded-lg ${getStatusColor(meeting.status)}`}>
                      {meeting.status}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center text-[#8B4513]">
                      <Calendar size={14} className="mr-2" />
                      {meeting.date} at {meeting.time}
                    </div>
                    <div className="flex items-center text-[#8B4513]">
                      <Users size={14} className="mr-2" />
                      {meeting.participants.length} participants
                    </div>
                  </div>
                  <button className="w-full mt-3 px-4 py-2 bg-[#8B4513]/10 text-[#8B4513] rounded-lg hover:bg-[#8B4513]/20 transition-all">
                    Join Meeting
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Chat Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Chat Header */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="text-2xl">
                  {channels.find(c => c.id === activeChannel)?.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#2C1810]">
                    {channels.find(c => c.id === activeChannel)?.name}
                  </h3>
                  <p className="text-sm text-[#8B4513]">24 members online</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Bell className="text-[#8B4513]" size={20} />
                </motion.button>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <MoreVertical className="text-[#8B4513]" size={20} />
                </motion.button>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-4 rounded-2xl ${
                    message.sender === 'You' 
                      ? 'bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 ml-8' 
                      : 'bg-white/50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                        style={{ 
                          backgroundColor: message.sender === 'You' ? '#8B4513' : 
                                         message.sender === 'Alex Johnson' ? '#D2691E' :
                                         message.sender === 'Maria Garcia' ? '#228B22' : '#B22222'
                        }}
                      >
                        {message.sender.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-[#2C1810]">{message.sender}</p>
                        <p className="text-xs text-[#8B4513]">{message.senderRole}</p>
                      </div>
                    </div>
                    <span className="text-sm text-[#8B4513]">
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <p className="text-[#2C1810] mb-3">{message.content}</p>
                  
                  {message.attachments && message.attachments.length > 0 && (
                    <div className="bg-white p-3 rounded-xl mb-3">
                      {message.attachments.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <div className="p-2 bg-[#FAEBD7] rounded-lg">
                            <FileText className="text-[#8B4513]" size={20} />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-[#2C1810]">{file.name}</p>
                            <p className="text-sm text-[#8B4513]">
                              {file.type.toUpperCase()} • {formatFileSize(file.size)}
                            </p>
                          </div>
                          <button className="p-2 hover:bg-gray-100 rounded-lg">
                            <Download className="text-[#8B4513]" size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4">
                    {message.reactions.map((reaction, idx) => (
                      <button
                        key={idx}
                        className="flex items-center gap-1 px-2 py-1 bg-white/50 rounded-lg hover:bg-white/80"
                      >
                        <span>{reaction.emoji}</span>
                        <span className="text-sm text-[#8B4513]">{reaction.count}</span>
                      </button>
                    ))}
                    <button className="text-sm text-[#8B4513] hover:text-[#2C1810]">
                      Reply
                    </button>
                    <button className="text-sm text-[#8B4513] hover:text-[#2C1810]">
                      <ThumbsUp size={16} className="inline mr-1" />
                      Like
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Message Input */}
            <div className="mt-6">
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type your message here..."
                    className="w-full px-4 py-3 pl-12 bg-white/50 rounded-xl border border-[#D2691E]/30 focus:outline-none focus:ring-2 focus:ring-[#8B4513]/50"
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex gap-2">
                    <button className="p-1 hover:bg-white/50 rounded">
                      <Paperclip className="text-[#8B4513]" size={18} />
                    </button>
                    <button className="p-1 hover:bg-white/50 rounded">
                      <Mic className="text-[#8B4513]" size={18} />
                    </button>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSendMessage}
                  className="p-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl"
                >
                  <Send size={20} />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Shared Documents */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#2C1810]">Shared Documents</h3>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-[#8B4513]/10 text-[#8B4513] rounded-xl hover:bg-[#8B4513]/20"
              >
                <FileText size={18} className="inline mr-2" />
                Upload New
              </motion.button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map((doc) => (
                <motion.div
                  key={doc.id}
                  whileHover={{ y: -2 }}
                  className="bg-white/50 p-4 rounded-xl"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#FAEBD7] rounded-lg">
                        <FileText className="text-[#8B4513]" size={24} />
                      </div>
                      <div>
                        <p className="font-bold text-[#2C1810]">{doc.name}</p>
                        <p className="text-sm text-[#8B4513]">By {doc.owner}</p>
                      </div>
                    </div>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreVertical className="text-[#8B4513]" size={18} />
                    </button>
                  </div>
                  <div className="flex justify-between items-center text-sm text-[#8B4513]">
                    <span>Modified {doc.lastModified}</span>
                    <span>{doc.size}</span>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button className="flex-1 px-3 py-2 bg-[#8B4513]/10 text-[#8B4513] rounded-lg hover:bg-[#8B4513]/20">
                      View
                    </button>
                    <button className="flex-1 px-3 py-2 bg-[#D2691E]/10 text-[#D2691E] rounded-lg hover:bg-[#D2691E]/20">
                      <Share2 size={16} className="inline mr-1" />
                      Share
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Meeting Schedule */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-[#2C1810]">Meeting Schedule</h3>
          <Calendar className="text-[#8B4513]" size={24} />
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-7 gap-4 mb-4">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <div key={day} className="text-center text-[#8B4513] font-medium">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-4">
              {Array.from({ length: 28 }).map((_, idx) => {
                const day = idx + 1;
                const hasMeeting = [16, 17, 18].includes(day);
                const meeting = meetings.find(m => parseInt(m.date.split('-')[2]) === day);
                
                return (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.05 }}
                    className={`h-24 p-2 rounded-xl ${
                      day === 16 ? 'bg-gradient-to-br from-[#228B22]/20 to-[#32CD32]/20' :
                      day === 17 ? 'bg-gradient-to-br from-[#D2691E]/20 to-[#F4A460]/20' :
                      day === 18 ? 'bg-gradient-to-br from-[#8B4513]/20 to-[#A0522D]/20' :
                      'bg-white/50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`font-bold ${
                        hasMeeting ? 'text-[#2C1810]' : 'text-[#8B4513]'
                      }`}>
                        {day}
                      </span>
                      {hasMeeting && (
                        <div className="w-2 h-2 bg-[#B22222] rounded-full"></div>
                      )}
                    </div>
                    {hasMeeting && meeting && (
                      <div className="mt-2">
                        <p className="text-xs font-medium text-[#2C1810] truncate">
                          {meeting.title}
                        </p>
                        <p className="text-xs text-[#8B4513]">
                          {meeting.time}
                        </p>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CollaborationTab;