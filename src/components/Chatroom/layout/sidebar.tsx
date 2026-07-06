import { useEffect, useState, useRef } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import GroupList from '@/pages/Chatroom/group/groupList';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Settings, Plus, LogOut, Search, MessageSquare, ChevronUp, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { routes } from '@/config/routes';
import toast from 'react-hot-toast';
import { socketService } from '@/utils/chatSocket';

export default function Sidebar() {
  const { 
    channels, 
    setChannels, 
    addChannel,
    setCurrentChannel, 
    setCreateChannelModalOpen, 
    setFriendSearchModalOpen 
  } = useAppStore();
  const { channelId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { logout: mainLogout } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [friendsSearch, setFriendsSearch] = useState('');

  useEffect(() => { loadChannels(); }, []);

  useEffect(() => {
    const unsub = socketService.onWorkspaceCreated((ws) => {
       addChannel(ws);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (channelId) {
      socketService.joinWorkspace(channelId);
    }
  }, [channelId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadChannels = async () => {
    try {
      const data = await api.getChannels();
      setChannels(data);
    } catch { toast.error('Failed to load channels'); }
  };

  return (
    <aside className="flex h-full flex-shrink-0 animate-fade-in">
      {/* Channel Rail */}
      <div className="w-[72px] bg-surface-950 flex flex-col items-center py-3 gap-3 border-r border-white/5 overflow-y-auto no-scrollbar z-20">
        {/* Back to Dashboard */}
        <button 
          onClick={() => navigate('/user-dashboard')}
          className="w-12 h-12 rounded-[24px] bg-surface-900 flex items-center justify-center text-amber-500 hover:bg-brand-500 hover:text-white hover:rounded-xl transition-all duration-300 group shadow-md"
          title="Back to Dashboard"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <div className="w-8 h-[2px] bg-surface-800 rounded-full mx-auto my-0.5" />

        {/* Logo / Home Button */}
        <button 
          onClick={() => navigate('/messages')}
          className={`group relative flex items-center justify-center w-12 h-12 transition-all duration-300 ${
            !channelId ? 'bg-brand-500 text-white rounded-xl' : 'bg-surface-900 text-brand-400 hover:bg-brand-500 hover:text-white hover:rounded-xl rounded-[24px]'
          }`}
          title="Home"
        >
          <div className={`absolute -left-3 w-2 h-10 bg-white rounded-r-full transition-all duration-300 ${!channelId ? 'opacity-100 scale-100' : 'opacity-0 scale-50 group-hover:opacity-60 group-hover:scale-75'}`} />
          <MessageSquare className="w-7 h-7" />
        </button>

        <div className="w-8 h-[2px] bg-surface-800 rounded-full mx-auto my-1" />

        <button 
          onClick={() => setFriendSearchModalOpen(true)}
          className="w-12 h-12 rounded-[24px] bg-surface-900 flex items-center justify-center text-emerald-500 hover:bg-emerald-500 hover:text-white hover:rounded-xl transition-all duration-300 group"
          title="Global Search"
        >
          <Search className="w-6 h-6" />
        </button>

        <div className="flex flex-col gap-3">
          {channels.map((ch) => (
            <button
              key={ch.id}
              onClick={() => {
                setCurrentChannel(ch);
                navigate(`/messages/channel/${ch.id}`);
              }}
              className={`group relative flex items-center justify-center w-12 h-12 transition-all duration-300 ${
                channelId === ch.id 
                  ? 'bg-brand-500 text-white rounded-xl' 
                  : 'bg-surface-900 text-surface-400 hover:bg-brand-500 hover:text-white hover:rounded-xl rounded-[24px]'
              }`}
              title={ch.name}
            >
              <div className={`absolute -left-3 w-2 h-10 bg-white rounded-r-full transition-all duration-300 ${channelId === ch.id ? 'opacity-100 scale-100' : 'opacity-0 scale-50 group-hover:opacity-60 group-hover:scale-75'}`} />
              <span className="font-bold text-sm uppercase">{ch.name.charAt(0)}</span>
            </button>
          ))}
          
          <button 
            onClick={() => setCreateChannelModalOpen(true)}
            className="w-12 h-12 rounded-[24px] bg-surface-900 border-2 border-dashed border-surface-700 flex items-center justify-center text-surface-500 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-surface-700/50 hover:rounded-xl transition-all duration-300 group"
            title="Create New Channel"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Group List Sidebar */}
      <div className="w-[240px] bg-surface-900/40 border-r border-white/5 flex flex-col h-full overflow-hidden z-10">
        <div className="p-4 border-b border-white/5 h-14 flex items-center bg-surface-950/20 backdrop-blur-sm">
          <h2 className="text-sub truncate">
            {channels.find(c => c.id === channelId)?.name || 'Home'}
          </h2>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          {channelId ? (
            <GroupList />
          ) : (
            <div className="flex-1 flex flex-col p-4 gap-2">
               <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                  <input 
                    type="text" 
                    value={friendsSearch}
                    onChange={(e) => setFriendsSearch(e.target.value)}
                    placeholder="Search Friends..."
                    className="w-full pl-9 pr-4 py-2 bg-surface-800/50 border border-white/5 rounded-lg text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500 transition-all"
                  />
               </div>
               <div className="mt-4 px-2 text-[10px] font-bold text-surface-500 uppercase tracking-widest">Direct Messages</div>
               <div className="flex-1 flex flex-col items-center justify-center p-6 text-center opacity-40">
                  <Plus className="w-8 h-8 mb-2" />
                  <p className="text-xs">No direct messages</p>
               </div>
            </div>
          )}
        </div>

        {/* User Profile Section with Slide-up Menu */}
        <div className="relative p-2 border-t border-white/5 bg-surface-950/40">
          {showUserMenu && (
            <div 
              ref={menuRef}
              className="absolute bottom-full left-2 right-2 mb-2 p-1.5 bg-surface-900 border border-surface-800 rounded-xl shadow-2xl animate-slide-up z-50 overflow-hidden"
            >
              <div className="px-3 py-2 border-b border-surface-800 mb-1">
                 <p className="text-[10px] font-bold text-surface-500 uppercase tracking-wider">Account Status</p>
                 <div className="flex items-center gap-2 mt-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-sm font-medium text-surface-200">Online</span>
                 </div>
              </div>
              <Link 
                to="/settings" 
                onClick={() => setShowUserMenu(false)}
                className="flex items-center justify-between w-full p-2.5 rounded-lg hover:bg-brand-500 text-surface-300 hover:text-white transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="w-4 h-4" />
                  <span className="text-sm font-medium">Settings</span>
                </div>
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </Link>
              <button 
                onClick={async () => {
                  setShowUserMenu(false);
                  await logout();
                  mainLogout();
                  navigate(routes.landing);
                }}
                className="flex items-center justify-between w-full p-2.5 rounded-lg hover:bg-red-500 text-red-400 hover:text-white transition-all group mt-0.5"
              >
                <div className="flex items-center gap-2.5">
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm font-medium">Sign Out</span>
                </div>
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </button>
            </div>
          )}

          <div 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`flex items-center gap-2.5 p-1.5 rounded-lg transition-all cursor-pointer group select-none ${showUserMenu ? 'bg-surface-800' : 'hover:bg-surface-800'}`}
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-xs shadow-inner ring-2 ring-transparent group-hover:ring-emerald-500/30 transition-all">
                {user?.display_name?.charAt(0).toUpperCase() || '?'}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-surface-900 rounded-full" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-surface-100 truncate leading-tight">{user?.display_name}</p>
              <p className="text-[10px] text-surface-500 truncate leading-tight">@{user?.username}</p>
            </div>
            <ChevronUp className={`w-4 h-4 text-surface-500 transition-transform duration-300 ${showUserMenu ? 'rotate-180' : ''}`} />
          </div>
        </div>
      </div>
    </aside>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
