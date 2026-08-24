import { useState, useEffect } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import type { ChatUser as User, Channel } from '@/types/chatroom';
import { X, Search, UserPlus, Check, Loader2, MessageSquare, ArrowRight, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function FriendSearchModal() {
  const { friendSearchModalOpen, setFriendSearchModalOpen, setCurrentChannel, setCurrentConversationId } = useAppStore();
  const [tab, setTab] = useState<'search' | 'requests'>('search');
  const [searchType, setSearchType] = useState<'people' | 'channels'>('people');
  const [query, setQuery] = useState('');
  const [userResults, setUserResults] = useState<User[]>([]);
  const [channelResults, setChannelResults] = useState<Channel[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const navigate = useNavigate();

  useEffect(() => {
    if (friendSearchModalOpen) {
      if (tab === 'requests') fetchRequests();
    } else {
      setQuery('');
      setUserResults([]);
      setChannelResults([]);
    }
  }, [friendSearchModalOpen, tab]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await api.getPendingRequests();
      setRequests(data || []);
    } catch {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      if (searchType === 'people') {
        const users = await api.searchUsers(query.trim());
        setUserResults(users || []);
      } else {
        const channels = await api.searchChannels(query.trim());
        setChannelResults(channels || []);
      }
    } catch {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const sendRequest = async (userId: string) => {
    try {
      await api.sendFriendRequest(userId);
      setPendingIds(prev => new Set(prev).add(userId));
      toast.success('Connection request sent!');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to send request');
    }
  };

  const respondToRequest = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      await api.respondToFriendRequest(requestId, status);
      setRequests(prev => prev.filter(r => r.id !== requestId));
      toast.success(status === 'accepted' ? 'Request accepted!' : 'Request rejected');
    } catch {
      toast.error('Failed to respond to request');
    }
  };

  const handleStartDm = async (userId: string) => {
    try {
      const conv = await api.getOrCreateDm(userId);
      if (conv) {
        setCurrentConversationId(conv.id);
        setFriendSearchModalOpen(false);
        navigate(`/messages/dm/${conv.id}`);
      }
    } catch {
      toast.error('Failed to start direct conversation');
    }
  };

  const handleOpenChannel = (channel: Channel) => {
    setCurrentChannel(channel);
    setFriendSearchModalOpen(false);
    navigate(`/messages/channel/${channel.id}`);
  };

  if (!friendSearchModalOpen) return null;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none"
        onClick={() => setFriendSearchModalOpen(false)}
      >
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white border border-gray-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl z-50 flex flex-col max-h-[85vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Tabs */}
          <div className="px-6 pt-5 pb-3 border-b border-gray-100 bg-gray-50/70 shrink-0">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300]">
                  <Users className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-gray-900">Find People & Workspaces</h2>
              </div>
              <button 
                onClick={() => setFriendSearchModalOpen(false)} 
                className="p-1 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex gap-4">
              <button 
                onClick={() => setTab('search')}
                className={`pb-2 text-xs font-bold transition-all border-b-2 uppercase tracking-wider ${
                  tab === 'search' 
                    ? 'text-[#993300] border-[#993300]' 
                    : 'text-gray-400 border-transparent hover:text-gray-600'
                }`}
              >
                Search
              </button>
              <button 
                onClick={() => setTab('requests')}
                className={`pb-2 text-xs font-bold transition-all border-b-2 uppercase tracking-wider flex items-center gap-1.5 ${
                  tab === 'requests' 
                    ? 'text-[#993300] border-[#993300]' 
                    : 'text-gray-400 border-transparent hover:text-gray-600'
                }`}
              >
                Pending Requests {requests.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#993300] text-white text-[10px]">
                    {requests.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
            {tab === 'search' ? (
              <>
                {/* Search Mode Toggles */}
                <div className="flex gap-2 mb-4 p-1 bg-gray-100 rounded-xl w-fit">
                  <button 
                    onClick={() => { setSearchType('people'); setUserResults([]); }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      searchType === 'people' 
                        ? 'bg-white text-gray-900 shadow-xs' 
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    PEOPLE
                  </button>
                  <button 
                    onClick={() => { setSearchType('channels'); setChannelResults([]); }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      searchType === 'channels' 
                        ? 'bg-white text-gray-900 shadow-xs' 
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    WORKSPACES
                  </button>
                </div>

                {/* Search Form */}
                <form onSubmit={handleSearch} className="relative mb-5">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={searchType === 'people' ? "Search by username or name..." : "Find a workspace by name..."}
                    className="w-full bg-[#FAF8F5] border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#993300] font-medium"
                    autoFocus
                  />
                  {loading && (
                    <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#993300] animate-spin" />
                  )}
                </form>

                {/* Results List */}
                <div className="space-y-2.5">
                  {searchType === 'people' ? (
                    userResults.length === 0 && !loading && query ? (
                      <div className="text-center py-8 text-gray-400">
                        <p className="text-xs">No users found matching "{query}"</p>
                      </div>
                    ) : (
                      userResults.map((u) => (
                        <div 
                          key={u.id} 
                          className="flex items-center justify-between p-3 rounded-2xl bg-white border border-gray-100 hover:border-[#993300]/30 hover:bg-[#FAF8F5] transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#993300] to-[#CC4400] flex items-center justify-center text-white font-bold text-xs shadow-xs overflow-hidden">
                              {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : u.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-xs text-gray-900">@{u.username}</p>
                              <p className="text-[11px] text-gray-400">{u.display_name || 'Active Member'}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleStartDm(u.id)}
                              className="px-3 py-1.5 rounded-xl bg-[#993300]/10 hover:bg-[#993300] text-[#993300] hover:text-white transition-colors text-xs font-bold flex items-center gap-1.5"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              Chat
                            </button>
                            {pendingIds.has(u.id) ? (
                              <span className="text-[10px] font-bold text-emerald-600 px-2 py-1 bg-emerald-50 rounded-lg">
                                Requested
                              </span>
                            ) : (
                              <button
                                onClick={() => sendRequest(u.id)}
                                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                                title="Send Friend Request"
                              >
                                <UserPlus className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )
                  ) : (
                    channelResults.length === 0 && !loading && query ? (
                      <div className="text-center py-8 text-gray-400">
                        <p className="text-xs">No workspaces found matching "{query}"</p>
                      </div>
                    ) : (
                      channelResults.map((ch) => (
                        <div 
                          key={ch.id}
                          onClick={() => handleOpenChannel(ch)}
                          className="flex items-center justify-between p-3 rounded-2xl bg-white border border-gray-100 hover:border-[#993300]/30 hover:bg-[#FAF8F5] transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#993300]/10 text-[#993300] font-bold text-xs flex items-center justify-center">
                              {ch.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-xs text-gray-900">{ch.name}</p>
                              <p className="text-[10px] text-gray-400">{ch.description || 'Workspace'}</p>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#993300] transition-colors" />
                        </div>
                      ))
                    )
                  )}
                </div>
              </>
            ) : (
              /* Pending Requests Tab */
              <div className="space-y-3">
                {requests.length === 0 ? (
                  <div className="text-center py-10 text-gray-400">
                    <p className="text-xs">No pending connection requests</p>
                  </div>
                ) : (
                  requests.map((r) => (
                    <div 
                      key={r.id} 
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-gray-100 shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white flex items-center justify-center font-bold text-xs">
                          {r.sender?.username?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900">@{r.sender?.username}</p>
                          <p className="text-[10px] text-gray-400">{r.sender?.display_name || 'Member'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => respondToRequest(r.id, 'accepted')}
                          className="p-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                          title="Accept Request"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => respondToRequest(r.id, 'rejected')}
                          className="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Decline"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
