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
    setCurrentGroup, 
    setCurrentConversationId,
    currentConversationId,
    setCreateChannelModalOpen, 
    setFriendSearchModalOpen 
  } = useAppStore();
  const { channelId, conversationId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { logout: mainLogout } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [dmsSearch, setDmsSearch] = useState('');
  const [dms, setDms] = useState<any[]>([]);

  useEffect(() => { 
    loadChannels(); 
    if (!channelId) {
      loadDms();
    }
  }, [channelId]);

  const loadDms = async () => {
    try {
      const list = await api.getDmConversations();
      setDms(list || []);
    } catch {
      // silent
    }
  };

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
    } catch { 
      toast.error('Failed to load workspaces', { id: 'failed-channels-load' }); 
    }
  };

  return (
    <aside className="flex h-full flex-shrink-0 select-none bg-white">
      {/* ── Leftmost Workspace Rail (Deep Brand/Dark Accent) ── */}
      <div className="w-[68px] bg-[#1E1B18] flex flex-col items-center py-3 gap-3 border-r border-[#2D2A26] overflow-y-auto no-scrollbar z-20 shrink-0">
        {/* Back to User Dashboard */}
        <button 
          onClick={() => navigate('/user-dashboard')}
          className="w-11 h-11 rounded-2xl bg-[#2D2A26] flex items-center justify-center text-amber-400 hover:bg-[#993300] hover:text-white transition-all duration-200 shadow-md group"
          title="Back to Dashboard"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        <div className="w-7 h-px bg-[#3D3A36] rounded-full mx-auto my-0.5" />

        {/* Workspace Hub / Home Button */}
        <button 
          onClick={() => {
            setCurrentChannel(null);
            setCurrentGroup(null);
            setCurrentConversationId(null);
            navigate('/messages');
          }}
          className={`group relative flex items-center justify-center w-11 h-11 transition-all duration-200 ${
            !channelId 
              ? 'bg-[#993300] text-white rounded-2xl shadow-lg shadow-[#993300]/30' 
              : 'bg-[#2D2A26] text-gray-400 hover:bg-[#993300]/80 hover:text-white rounded-2xl'
          }`}
          title="Workspace Home Hub"
        >
          <div className={`absolute -left-3 w-1.5 h-8 bg-white rounded-r-full transition-all duration-200 ${!channelId ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} />
          <MessageSquare className="w-5 h-5" />
        </button>

        {/* Global User / Workspace Search */}
        <button 
          onClick={() => setFriendSearchModalOpen(true)}
          className="w-11 h-11 rounded-2xl bg-[#2D2A26] flex items-center justify-center text-gray-400 hover:bg-emerald-600 hover:text-white transition-all duration-200 group"
          title="Find Users or Workspaces"
        >
          <Search className="w-5 h-5" />
        </button>

        <div className="w-7 h-px bg-[#3D3A36] rounded-full mx-auto my-0.5" />

        {/* Workspaces List */}
        <div className="flex flex-col gap-2.5 w-full items-center">
          {channels.map((ch) => {
            const isActive = channelId === ch.id;
            const initial = ch.name.charAt(0).toUpperCase();

            return (
              <button
                key={ch.id}
                onClick={() => {
                  setCurrentChannel(ch);
                  setCurrentGroup(null);
                  setCurrentConversationId(null);
                  navigate(`/messages/channel/${ch.id}`);
                }}
                className={`group relative flex items-center justify-center w-11 h-11 transition-all duration-200 ${
                  isActive 
                    ? 'bg-gradient-to-br from-[#993300] to-[#CC4400] text-white rounded-2xl shadow-lg shadow-[#993300]/25' 
                    : 'bg-[#2D2A26] text-gray-300 hover:bg-gradient-to-br hover:from-[#993300]/90 hover:to-[#CC4400]/90 hover:text-white rounded-2xl'
                }`}
                title={ch.name}
              >
                <div className={`absolute -left-3 w-1.5 h-8 bg-[#CC4400] rounded-r-full transition-all duration-200 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-50 group-hover:opacity-70 group-hover:scale-75'}`} />
                <span className="font-extrabold text-sm uppercase">{initial}</span>
              </button>
            );
          })}
          
          {/* Create Workspace Button */}
          <button 
            onClick={() => setCreateChannelModalOpen(true)}
            className="w-11 h-11 rounded-2xl bg-[#2D2A26] border-2 border-dashed border-[#4D4A46] flex items-center justify-center text-gray-400 hover:text-white hover:border-[#CC4400] hover:bg-[#CC4400]/20 transition-all duration-200 group"
            title="Create New Chat Workspace"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
          </button>
        </div>
      </div>

      {/* ── Sub-Sidebar (Channels & Direct Messages) ── */}
      <div className="w-[240px] bg-[#FAF8F5] border-r border-[#E5E0D8] flex flex-col h-full overflow-hidden z-10 shrink-0">
        {/* Workspace Title Header */}
        <div className="p-3.5 border-b border-[#E5E0D8] h-14 flex items-center justify-between bg-white/70 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#993300]/10 flex items-center justify-center text-[#993300] font-bold text-xs shrink-0">
              {channels.find(c => c.id === channelId)?.name?.charAt(0)?.toUpperCase() || 'H'}
            </div>
            <h2 className="font-bold text-sm text-gray-900 truncate">
              {channels.find(c => c.id === channelId)?.name || 'Direct Messages'}
            </h2>
          </div>
        </div>

        {/* Sub-Sidebar Body */}
        <div className="flex-1 flex flex-col min-h-0">
          {channelId ? (
            <GroupList />
          ) : (
            <div className="flex-1 flex flex-col p-3 gap-2 overflow-y-auto custom-scrollbar">
               {/* Search DMs */}
               <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input 
                    type="text" 
                    value={dmsSearch}
                    onChange={(e) => setDmsSearch(e.target.value)}
                    placeholder="Search direct chats..."
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-[#E5E0D8] rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#993300] transition-colors"
                  />
               </div>

               <div className="flex items-center justify-between mt-2 px-1">
                 <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                   Direct Messages
                 </span>
                 <button
                   onClick={() => setFriendSearchModalOpen(true)}
                   className="text-[11px] font-semibold text-[#993300] hover:underline"
                 >
                   + New Chat
                 </button>
               </div>

               {(() => {
                 const filtered = dms.filter((dm) => {
                   const other = dm.participants?.find((p: any) => p.user_id !== user?.id)?.user;
                   if (!other) return false;
                   if (!dmsSearch) return true;
                   const q = dmsSearch.toLowerCase();
                   return (
                     other.username?.toLowerCase().includes(q) ||
                     other.display_name?.toLowerCase().includes(q)
                   );
                 });

                 if (filtered.length === 0) {
                   return (
                     <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-400">
                        <MessageSquare className="w-8 h-8 mb-2 opacity-30 text-[#993300]" />
                        <p className="text-xs font-medium text-gray-500 mb-1">No chats yet</p>
                        <button
                          onClick={() => setFriendSearchModalOpen(true)}
                          className="mt-2 text-xs font-semibold text-[#993300] hover:underline"
                        >
                          Find people to chat
                        </button>
                     </div>
                   );
                 }

                 return (
                   <div className="flex flex-col gap-1">
                     {filtered.map((dm) => {
                       const other = dm.participants?.find((p: any) => p.user_id !== user?.id)?.user;
                       const isActive = conversationId === dm.id || currentConversationId === dm.id;
                       return (
                         <button
                           key={dm.id}
                           onClick={() => {
                             setCurrentChannel(null);
                             setCurrentGroup(null);
                             setCurrentConversationId(dm.id);
                             navigate(`/messages/dm/${dm.id}`);
                           }}
                           className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-left ${
                             isActive 
                               ? 'bg-[#993300]/10 text-[#993300] border border-[#993300]/20 font-semibold shadow-sm' 
                               : 'hover:bg-white text-gray-700 hover:text-gray-900 border border-transparent'
                           }`}
                         >
                           <div className="relative shrink-0">
                             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#993300] to-[#CC4400] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                               {other?.avatar_url ? (
                                 <img src={other.avatar_url} className="w-full h-full rounded-full object-cover" alt="" />
                               ) : (
                                 other?.username?.charAt(0).toUpperCase() || '?'
                               )}
                             </div>
                             <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                               other?.status === 'online' ? 'bg-emerald-500' : 'bg-gray-300'
                             }`} />
                           </div>
                           <div className="flex-1 min-w-0">
                             <p className="text-xs truncate leading-tight">{other?.display_name || other?.username || 'User'}</p>
                             <p className="text-[10px] text-gray-400 truncate leading-tight">@{other?.username}</p>
                           </div>
                         </button>
                       );
                     })}
                   </div>
                 );
               })()}
            </div>
          )}
        </div>

        {/* ── User Profile Footer Section with Popover ── */}
        <div className="relative p-2 border-t border-[#E5E0D8] bg-white/60">
          {showUserMenu && (
            <div 
              ref={menuRef}
              className="absolute bottom-full left-2 right-2 mb-2 p-1.5 bg-white border border-gray-200 rounded-2xl shadow-xl animate-fade-in z-50 overflow-hidden text-gray-800"
            >
              <div className="px-3 py-2 border-b border-gray-100 mb-1">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Account Status</p>
                 <div className="flex items-center gap-2 mt-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-semibold text-gray-800">Online & Available</span>
                 </div>
              </div>
              <Link 
                to="/settings" 
                onClick={() => setShowUserMenu(false)}
                className="flex items-center justify-between w-full p-2.5 rounded-xl hover:bg-[#993300]/10 text-gray-700 hover:text-[#993300] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="w-4 h-4" />
                  <span className="text-xs font-semibold">Settings & Privacy</span>
                </div>
              </Link>
              <button 
                onClick={async () => {
                  setShowUserMenu(false);
                  await logout();
                  mainLogout();
                  navigate(routes.landing);
                }}
                className="flex items-center justify-between w-full p-2.5 rounded-xl hover:bg-red-50 text-red-600 transition-colors mt-0.5"
              >
                <div className="flex items-center gap-2.5">
                  <LogOut className="w-4 h-4" />
                  <span className="text-xs font-semibold">Sign Out</span>
                </div>
              </button>
            </div>
          )}

          <div 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`flex items-center gap-2.5 p-1.5 rounded-xl transition-all cursor-pointer select-none ${
              showUserMenu ? 'bg-[#993300]/10' : 'hover:bg-gray-100/70'
            }`}
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#993300] to-[#CC4400] flex items-center justify-center text-white font-bold text-xs shadow-sm">
                {user?.display_name?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || '?'}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-900 truncate leading-tight">
                {user?.display_name || user?.username || 'You'}
              </p>
              <p className="text-[10px] text-gray-400 truncate leading-tight">@{user?.username}</p>
            </div>
            <ChevronUp className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${showUserMenu ? 'rotate-180 text-[#993300]' : ''}`} />
          </div>
        </div>
      </div>
    </aside>
  );
}
