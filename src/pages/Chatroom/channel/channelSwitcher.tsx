import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import type { Channel } from '@/types/chatroom';
import { Plus, LogIn, ChevronDown, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ChannelSwitcher() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { currentChannel, setCurrentChannel, setCreateChannelModalOpen, setJoinChannelModalOpen } = useAppStore();
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => { loadChannels(); }, []);

  const loadChannels = async () => {
    try {
      const data = await api.getChannels();
      setChannels(data);
      if (data.length > 0 && !currentChannel) setCurrentChannel(data[0]);
    } catch { toast.error('Failed to load channels'); }
  };

  const selectChannel = (ch: Channel) => { setCurrentChannel(ch); setDropdownOpen(false); };

  return (
    <div className="relative">
      <button onClick={() => setDropdownOpen(!dropdownOpen)} className="w-full flex items-center gap-3 px-3 py-3 hover:bg-surface-800/60 transition-colors rounded-lg">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {currentChannel?.name?.charAt(0).toUpperCase() || 'C'}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className="text-sm font-semibold text-surface-100 truncate">{currentChannel?.name || 'Select Channel'}</p>
          <p className="text-xs text-surface-500 truncate">{currentChannel?.role || 'member'}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-surface-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
      </button>

      {dropdownOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-1 z-50 glass-card p-2 shadow-xl animate-slide-up">
            <div className="max-h-64 overflow-y-auto space-y-0.5">
              {channels.map((ch) => (
                <button key={ch.id} onClick={() => selectChannel(ch)} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${currentChannel?.id === ch.id ? 'bg-brand-600/15 text-brand-400' : 'hover:bg-surface-800/60 text-surface-300'}`}>
                  <div className="w-8 h-8 rounded-md bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">{ch.name.charAt(0).toUpperCase()}</div>
                  <span className="text-sm truncate">{ch.name}</span>
                </button>
              ))}
            </div>
            <div className="border-t border-surface-700/50 mt-2 pt-2 space-y-0.5">
              <button onClick={() => { setCreateChannelModalOpen(true); setDropdownOpen(false); }} className="w-full sidebar-item text-sm"><Plus className="w-4 h-4" /> Create channel</button>
              <button onClick={() => { setJoinChannelModalOpen(true); setDropdownOpen(false); }} className="w-full sidebar-item text-sm"><LogIn className="w-4 h-4" /> Join channel</button>
              <button onClick={() => logout()} className="w-full sidebar-item text-sm text-red-400 hover:text-red-300"><LogOut className="w-4 h-4" /> Sign out</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
