import { Hash, Bell, Pin, Users, Search, HelpCircle, Settings, ChevronLeft } from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import { useNavigate, useParams } from 'react-router-dom';

export default function TopBar() {
  const { currentGroup, toggleMembersPanel, currentChannel } = useAppStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { channelId } = useParams();

  // Check if user has moderation permissions in the current channel
  const canModerate = 
    currentChannel?.role === 'owner' || 
    currentChannel?.role === 'admin' || 
    currentChannel?.role === 'moderator' ||
    currentChannel?.owner_id === user?.id;

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-white/5 bg-surface-950/40 backdrop-blur-md shrink-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile Back Button */}
        {channelId && (
          <button 
            onClick={() => navigate('/messages')}
            className="md:hidden p-1 rounded-md text-surface-400 hover:text-white hover:bg-surface-800 transition-all mr-1 animate-fade-in"
            title="Back to channel list"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}
        {currentChannel && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-surface-800 flex items-center justify-center text-surface-400 font-bold text-sm">
               {currentChannel.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col">
               <div className="flex items-center gap-2">
                  <h1 className="font-black text-sm text-white truncate max-w-[200px]">{currentChannel.name}</h1>
                  {canModerate && (
                    <button 
                      onClick={() => navigate(`/messages/channel/${channelId}/moderator-settings`)}
                      className="p-1 rounded-md text-surface-500 hover:text-white hover:bg-surface-800 transition-all"
                      title="Moderator Settings"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>
                  )}
               </div>
               {currentGroup && (
                 <div className="flex items-center gap-1.5 mt-0.5">
                    <Hash className="w-3 h-3 text-surface-500" />
                    <span className="text-[11px] font-bold text-surface-400 truncate max-w-[150px]">{currentGroup.name}</span>
                 </div>
               )}
            </div>
          </div>
        )}
        {!currentChannel && (
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-surface-400" />
            <span className="font-bold text-sm text-white">Friends</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <button 
            onClick={() => navigate('/messages/notifications')}
            className="p-2 text-surface-400 hover:text-white transition-colors" 
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
          </button>
          <button 
            onClick={() => navigate('/messages/pinned-messages')}
            className="p-2 text-surface-400 hover:text-white transition-colors" 
            title="Pinned Messages"
          >
            <Pin className="w-5 h-5" />
          </button>
          <button 
            onClick={toggleMembersPanel}
            className="p-2 text-surface-400 hover:text-white transition-colors" 
            title="Member List"
          >
            <Users className="w-5 h-5" />
          </button>
        </div>

        <div className="relative group hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
          <input 
            type="text" 
            placeholder="Search messages..." 
            className="h-9 w-48 bg-surface-900/50 border border-white/5 rounded-xl px-9 text-xs text-white focus:w-72 focus:outline-none focus:border-brand-500/50 transition-all"
          />
        </div>

        <button 
          onClick={() => navigate('/help')}
          className="p-2 text-surface-400 hover:text-white transition-colors" 
          title="Help"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
