import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, UserCheck, Send, User, ClockIcon, ChevronRight 
} from 'lucide-react';
import { JoinRequestsSectionProps } from './types';

const JoinRequestsSection: React.FC<JoinRequestsSectionProps> = ({
  joinRequests,
  invitations,
  getRequestStatusColor,
  getInvitationStatusColor,
  handleViewRequest,
  activeSubTab,
  setActiveSubTab,
  isLoading = false,
  onRefresh,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    
    setIsRefreshing(true);
    await onRefresh();
    
    setTimeout(() => {
      setIsRefreshing(false);
    }, 3000);
  };

  const renderRequests = () => {
    if (isLoading && joinRequests.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#8B4513] mb-4"></div>
          <p className="text-[#8B4513] font-medium">Loading join requests...</p>
        </div>
      );
    }

    if (joinRequests.length === 0) {
      return (
        <div className="text-center py-12 bg-white/50 rounded-xl border border-[#D2691E]/10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#8B4513]/10 mb-4">
            <UserCheck className="text-[#8B4513]" size={28} />
          </div>
          <h4 className="text-lg font-semibold text-[#2C1810] mb-2">No Join Requests</h4>
          <p className="text-[#8B4513] max-w-md mx-auto mb-6">
            You don't have any pending join requests at the moment.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-6 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-md transition-shadow font-medium flex items-center gap-2 mx-auto"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Checking...
              </>
            ) : (
              'Check for new requests'
            )}
          </motion.button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {joinRequests.map((request) => (
          <motion.button
            key={request.id}
            onClick={() => handleViewRequest(request)}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white/90 p-5 rounded-xl shadow-sm border border-[#8B4513]/10 text-left w-full hover:shadow-md transition-all backdrop-blur-sm"
            disabled={isLoading}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-medium shrink-0 shadow-md"
                  style={{ backgroundColor: request.avatarColor }}
                >
                  {request.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#2C1810] truncate text-lg">{request.name}</p>
                  <p className="text-sm text-[#8B4513] truncate max-w-[140px]">{request.role}</p>
                </div>
              </div>
              <span className={`px-3 py-1 text-xs rounded-lg ${getRequestStatusColor(request.status)} shrink-0 ml-2 border`}>
                {request.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">{request.email}</span>
              </div>
              <div className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
                Requested: {new Date(request.requestedAt).toLocaleDateString()}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {request.skills.slice(0, 2).map((skill, idx) => (
                <span key={idx} className="px-2 py-1 text-xs bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg truncate max-w-[100px] border border-[#8B4513]/20">
                  {skill}
                </span>
              ))}
              {request.skills.length > 2 && (
                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-lg border">
                  +{request.skills.length - 2}
                </span>
              )}
            </div>

            <div className="text-sm text-[#8B4513] font-medium flex items-center gap-1">
              Click to review
              <ChevronRight size={16} />
            </div>
          </motion.button>
        ))}
      </div>
    );
  };

  const renderInvitations = () => {
    if (invitations.length === 0) {
      return (
        <div className="text-center py-12 bg-white/50 rounded-xl border border-[#D2691E]/10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#8B4513]/10 mb-4">
            <Send className="text-[#8B4513]" size={28} />
          </div>
          <h4 className="text-lg font-semibold text-[#2C1810] mb-2">No Pending Invitations</h4>
          <p className="text-[#8B4513] max-w-md mx-auto mb-6">
            You haven't sent any invitations or all invitations have been responded to.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-6 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-md transition-shadow font-medium flex items-center gap-2 mx-auto"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Refreshing...
              </>
            ) : (
              'Refresh invitations'
            )}
          </motion.button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {invitations.map((invitation) => (
          <motion.div
            key={invitation.id}
            whileHover={{ y: -4, scale: 1.02 }}
            className="bg-white/90 p-5 rounded-xl shadow-sm border border-[#8B4513]/10 backdrop-blur-sm"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-medium shrink-0 shadow-md"
                  style={{ backgroundColor: invitation.avatarColor }}
                >
                  {invitation.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#2C1810] truncate text-lg">{invitation.name}</p>
                  <p className="text-sm text-[#8B4513] truncate max-w-[140px]">{invitation.role}</p>
                </div>
              </div>
              <span className={`px-3 py-1 text-xs rounded-lg ${getInvitationStatusColor(invitation.status)} shrink-0 ml-2 border`}>
                {invitation.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">{invitation.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <User size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">Invited by: {invitation.invitedBy}</span>
              </div>
              <div className="flex flex-col gap-1 text-xs">
                <div className="text-gray-600 bg-gray-50 px-2 py-1 rounded">
                  Sent: {new Date(invitation.invitedAt).toLocaleDateString()}
                </div>
                {invitation.status === 'pending' && (
                  <div className="text-amber-600 bg-amber-50 px-2 py-1 rounded flex items-center gap-1">
                    <ClockIcon size={12} />
                    Expires: {new Date(invitation.expiresAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>

            <div className="text-sm text-[#8B4513] font-medium flex items-center justify-between">
              <div className="flex items-center gap-1">
                Status: {invitation.status}
              </div>
              {invitation.status === 'pending' && (
                <button className="px-3 py-1 text-xs bg-red-50 text-red-600 rounded-lg border border-red-200 hover:bg-red-100 transition-colors">
                  Resend
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6 border border-[#D2691E]/20"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] rounded-lg">
            <UserCheck className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#2C1810]">Join Requests & Invitations</h3>
            <p className="text-sm text-[#8B4513]">Manage join requests and sent invitations</p>
          </div>
        </div>

        {/* Sub-tab switcher */}
        <div className="flex bg-[#8B4513]/10 rounded-xl p-1">
          {([
            { key: 'requests', label: 'Join Requests', icon: <UserCheck size={16} /> },
            { key: 'invitations', label: 'Invitations', icon: <Send size={16} /> }
          ] as const).map((tab) => (
            <motion.button
              key={tab.key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveSubTab(tab.key)}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${
                activeSubTab === tab.key
                  ? 'bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white shadow-md'
                  : 'text-[#8B4513] hover:bg-[#8B4513]/10'
              }`}
            >
              {tab.icon}
              {tab.label}
            </motion.button>
          ))}
        </div>
      </div>

      {activeSubTab === 'requests' ? renderRequests() : renderInvitations()}
    </motion.div>
  );
};

export default JoinRequestsSection;