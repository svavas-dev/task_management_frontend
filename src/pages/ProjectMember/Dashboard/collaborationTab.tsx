import React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  MessageSquare,
  Send,
  Paperclip,
  Mic,
  FileText,
  Download} from 'lucide-react';
import { TeamMessage, Meeting, CollaborationMessage } from '@/pages/ProjectMember/Dashboard/types';

interface CollaborationTabProps {
  teamMessages: TeamMessage[];
  collaborationMessages: CollaborationMessage[];
  meetings: Meeting[];
  unreadMessages: number;
  newMessage: string;
  
  // Handlers
  onSetNewMessage: (message: string) => void;
  onSendMessage: () => void;
  onMarkAllAsRead: () => void;
}

const CollaborationTab: React.FC<CollaborationTabProps> = ({
  collaborationMessages,
  meetings,
  unreadMessages,
  newMessage,
  
  onSetNewMessage,
  onSendMessage}) => {
  return (
    <div className="space-y-6">
      {/* Collaboration Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Team Collaboration</h2>
            <p className="text-gray-600">Communicate and collaborate with your team</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Active Members</p>
              <p className="text-2xl font-semibold text-gray-900">12</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Unread Messages</p>
            <p className="text-xl font-semibold text-gray-900">{unreadMessages}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Upcoming Meetings</p>
            <p className="text-xl font-semibold text-gray-900">{meetings.length}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Team Members</p>
            <p className="text-xl font-semibold text-gray-900">24</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Online Now</p>
            <p className="text-xl font-semibold text-gray-900">8</p>
          </div>
        </div>
      </motion.div>

      {/* Chat Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Messages */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Team Messages</h3>
            <MessageSquare className="text-amber-600" size={20} />
          </div>

          {/* Messages List */}
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {collaborationMessages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-lg ${
                  message.sender === 'You' 
                    ? 'bg-amber-50 border border-amber-200 ml-8' 
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold"
                      style={{ 
                        backgroundColor: message.sender === 'You' ? '#d97706' : 
                                       message.sender === 'Maria Garcia' ? '#059669' :
                                       '#dc2626'
                      }}
                    >
                      {message.sender.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{message.sender}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <p className="text-gray-700">{message.content}</p>
                
                {message.type === 'file' && (
                  <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-50 rounded">
                        <FileText className="text-amber-600" size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">design-system.fig</p>
                        <p className="text-sm text-gray-500">Figma • 5.2 MB</p>
                      </div>
                      <button className="ml-auto p-2 hover:bg-gray-100 rounded transition-colors">
                        <Download className="text-amber-600" size={18} />
                      </button>
                    </div>
                  </div>
                )}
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
                  onChange={(e) => onSetNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && onSendMessage()}
                  placeholder="Type your message here..."
                  className="w-full px-4 py-3 pl-12 bg-gray-50 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex gap-2">
                  <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                    <Paperclip className="text-gray-500" size={18} />
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                    <Mic className="text-gray-500" size={18} />
                  </button>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onSendMessage}
                className="p-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg"
              >
                <Send size={20} />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Team Directory */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Team Directory</h3>
            <Users className="text-amber-600" size={20} />
          </div>
          
          <div className="space-y-3">
            {[
              { name: 'David Chen', role: 'Project Manager', status: 'online', avatar: 'DC' },
              { name: 'Maria Garcia', role: 'UX Lead', status: 'online', avatar: 'MG' },
              { name: 'Alex Johnson', role: 'Backend Lead', status: 'busy', avatar: 'AJ' },
              { name: 'Sarah Wilson', role: 'QA Lead', status: 'offline', avatar: 'SW' },
              { name: 'John Smith', role: 'Frontend Dev', status: 'online', avatar: 'JS' },
            ].map((member, idx) => (
              <motion.div
                key={idx}
                whileHover={{ x: 4 }}
                className="flex items-center justify-between p-3 hover:bg-amber-50 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 flex items-center justify-center text-white font-semibold">
                      {member.avatar}
                    </div>
                    <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                      member.status === 'online' ? 'bg-emerald-500' :
                      member.status === 'busy' ? 'bg-amber-500' :
                      'bg-gray-400'
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{member.name}</p>
                    <p className="text-sm text-gray-600">{member.role}</p>
                  </div>
                </div>
                <button className="px-3 py-1 text-sm bg-amber-100 text-amber-700 rounded hover:bg-amber-200 transition-colors">
                  Message
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CollaborationTab;