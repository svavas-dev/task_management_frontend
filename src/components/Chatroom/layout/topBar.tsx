import { useEffect, useState } from 'react';
import { Hash, Bell, Pin, Users, Search, Settings, ChevronLeft, Lock, Megaphone, MessageSquare } from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '@/services/chat.service';

export default function TopBar() {
  const { 
    currentGroup, 
    currentChannel, 
    setCurrentChannel,
    setCurrentGroup,
    toggleMembersPanel, 
    setPinnedDrawerOpen,
    setNotificationsDrawerOpen,
    setSearchModalOpen,
  } = useAppStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { channelId, groupId, conversationId } = useParams();
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // Sync workspace and channel from route params if missing from Zustand state
  useEffect(() => {
    if (channelId && (!currentChannel || currentChannel.id !== channelId)) {
      api.getChannel(channelId).then(ch => setCurrentChannel(ch)).catch(() => {});
    }
  }, [channelId, currentChannel]);

  useEffect(() => {
    if (groupId && (!currentGroup || currentGroup.id !== groupId)) {
      api.getGroup(groupId).then(g => setCurrentGroup(g)).catch(() => {});
    }
  }, [groupId, currentGroup]);

  useEffect(() => {
    api.getNotifications().then(list => {
      setUnreadNotifCount(list.filter((n: any) => !n.is_read).length);
    }).catch(() => {});
  }, []);

  const canModerate = 
    currentChannel?.role === 'owner' || 
    currentChannel?.role === 'admin' || 
    currentChannel?.role === 'moderator' ||
    currentChannel?.owner_id === user?.id;

  const getGroupIcon = () => {
    if (currentGroup?.type === 'announcement') return <Megaphone className="w-4 h-4 text-amber-600" />;
    if (currentGroup?.type === 'private') return <Lock className="w-4 h-4 text-gray-500" />;
    return <Hash className="w-4 h-4 text-[#993300]" />;
  };

  return (
    <header className="h-14 flex items-center justify-between px-5 border-b border-[#E5E0D8] bg-white/90 backdrop-blur-md shrink-0 z-20 select-none shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      {/* Left: Active Channel / DM Header */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Back Button for mobile */}
        <button 
          onClick={() => navigate('/messages')}
          className="md:hidden p-1.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          title="Back to Channels"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {currentChannel ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#993300] to-[#CC4400] flex items-center justify-center text-white font-extrabold text-xs shrink-0 shadow-sm">
               {currentChannel.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="font-bold text-sm text-gray-900 truncate">
                  {currentChannel.name}
                </h1>
                {canModerate && (
                  <button 
                    onClick={() => navigate(`/messages/channel/${channelId}/moderator-settings`)}
                    className="p-1 rounded-lg text-gray-400 hover:text-[#993300] hover:bg-[#993300]/10 transition-colors"
                    title="Workspace Moderator Settings"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {currentGroup ? (
                <div className="flex items-center gap-1 text-[11px] text-gray-500 font-medium">
                  {getGroupIcon()}
                  <span className="truncate max-w-[200px] text-gray-700 font-semibold">{currentGroup.name}</span>
                  {currentGroup.description && (
                    <span className="hidden sm:inline text-gray-400 truncate max-w-[200px] border-l border-gray-200 pl-1.5 ml-0.5">
                      {currentGroup.description}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-gray-400 font-medium">Select a channel to chat</span>
              )}
            </div>
          </div>
        ) : conversationId ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300] font-bold shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-gray-900">Direct Conversation</h1>
              <p className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                End-to-End Encrypted
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-gray-700">
            <Users className="w-5 h-5 text-[#993300]" />
            <span className="font-bold text-sm text-gray-900">Workspace Hub</span>
          </div>
        )}
      </div>

      {/* Right: Quick Action Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search Messages Trigger */}
        <button
          onClick={() => setSearchModalOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#FAF8F5] border border-[#E5E0D8] hover:border-[#993300]/40 rounded-xl text-xs text-gray-500 hover:text-gray-800 transition-colors shadow-sm"
          title="Search messages"
        >
          <Search className="w-3.5 h-3.5 text-gray-400" />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-white border border-gray-200 rounded text-gray-400">
            Ctrl+K
          </kbd>
        </button>

        <div className="h-4 w-px bg-gray-200 mx-0.5" />

        {/* Pinned Messages Drawer Toggle */}
        <button 
          onClick={() => setPinnedDrawerOpen(true)}
          className="p-2 rounded-xl text-gray-500 hover:text-[#993300] hover:bg-[#993300]/10 transition-colors" 
          title="Pinned Messages"
        >
          <Pin className="w-4 h-4" />
        </button>

        {/* Notifications Drawer Toggle */}
        <button 
          onClick={() => setNotificationsDrawerOpen(true)}
          className="relative p-2 rounded-xl text-gray-500 hover:text-[#993300] hover:bg-[#993300]/10 transition-colors" 
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#993300] ring-2 ring-white" />
          )}
        </button>

        {/* Member List Toggle */}
        <button 
          onClick={toggleMembersPanel}
          className="p-2 rounded-xl text-gray-500 hover:text-[#993300] hover:bg-[#993300]/10 transition-colors" 
          title="Toggle Member List"
        >
          <Users className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
