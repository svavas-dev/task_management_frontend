import { useState, useEffect } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import type { ChatUser as User, Channel } from '@/types/chatroom';
import { X, Search, UserPlus, Check, Loader2, ShieldOff, Hash, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function FriendSearchModal() {
  const { friendSearchModalOpen, setFriendSearchModalOpen, setCurrentChannel } = useAppStore();
  const [tab, setTab] = useState<'search' | 'requests'>('search');
  const [searchType, setSearchType] = useState<'people' | 'channels'>('people');
  const [query, setQuery] = useState('');
  const [userResults, setUserResults] = useState<User[]>([]);
  const [channelResults, setChannelResults] = useState<Channel[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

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
      setRequests(data);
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
        setUserResults(users);
      } else {
        const channels = await api.searchChannels(query.trim());
        setChannelResults(channels);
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
      toast.success('Friend request sent!');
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

  const handleJoinChannel = async (channel: Channel) => {
    try {
      // In this version, search returns public channels. 
      // If we need to join via invite code, we'd need that.
      // For now, let's just join by ID if the API supports it or just navigate if already member.
      setCurrentChannel(channel);
      setFriendSearchModalOpen(false);
      toast.success(`Welcome to ${channel.name}`);
    } catch {
      toast.error('Failed to join channel');
    }
  };

  if (!friendSearchModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-surface-950/80 backdrop-blur-md animate-fade-in" onClick={() => setFriendSearchModalOpen(false)}>
      <div className="bg-surface-900 w-full max-w-xl rounded-[32px] border border-white/5 shadow-2xl overflow-hidden animate-slide-up" onClick={(e) => e.stopPropagation()}>
        {/* Header Tabs */}
        <div className="px-8 pt-8 pb-4 border-b border-white/5 bg-surface-900/50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-white tracking-tight">Discovery</h2>
            <button onClick={() => setFriendSearchModalOpen(false)} className="p-2 text-surface-500 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex gap-6">
            <button 
              onClick={() => setTab('search')}
              className={`pb-3 text-sm font-black tracking-[0.1em] transition-all border-b-2 uppercase ${tab === 'search' ? 'text-brand-400 border-brand-400' : 'text-surface-500 border-transparent hover:text-surface-300'}`}
            >
              Search
            </button>
            <button 
              onClick={() => setTab('requests')}
              className={`pb-3 text-sm font-black tracking-[0.1em] transition-all border-b-2 uppercase flex items-center gap-2 ${tab === 'requests' ? 'text-brand-400 border-brand-400' : 'text-surface-500 border-transparent hover:text-surface-300'}`}
            >
              Requests {requests.length > 0 && <span className="px-1.5 py-0.5 rounded-full bg-brand-500 text-white text-[10px]">{requests.length}</span>}
            </button>
          </div>
        </div>

        <div className="p-8">
          {tab === 'search' ? (
            <>
              {/* Search Sub-Tabs */}
              <div className="flex gap-2 mb-6 p-1 bg-surface-950/50 rounded-xl w-fit">
                <button 
                  onClick={() => { setSearchType('people'); setUserResults([]); }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${searchType === 'people' ? 'bg-surface-800 text-white shadow-lg' : 'text-surface-500 hover:text-surface-300'}`}
                >
                  PEOPLE
                </button>
                <button 
                  onClick={() => { setSearchType('channels'); setChannelResults([]); }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${searchType === 'channels' ? 'bg-surface-800 text-white shadow-lg' : 'text-surface-500 hover:text-surface-300'}`}
                >
                  CHANNELS
                </button>
              </div>

              <form onSubmit={handleSearch} className="relative mb-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchType === 'people' ? "Search for @username..." : "Find a channel or topic..."}
                  className="w-full bg-surface-950 border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all placeholder:text-surface-600 font-medium"
                  autoFocus
                />
                {loading && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-400 animate-spin" />}
              </form>

              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {searchType === 'people' ? (
                  userResults.length === 0 && !loading && query ? (
                    <div className="text-center py-10 opacity-40">
                      <p className="text-surface-400">No users found matching "{query}"</p>
                    </div>
                  ) : userResults.map((u) => (
                    <div key={u.id} className="flex items-center justify-between p-4 rounded-2xl bg-surface-950/40 border border-white/5 hover:border-brand-500/30 transition-all group">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-xl">
                          {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full rounded-full object-cover" /> : u.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-surface-100">@{u.username}</span>
                            {u.is_private && <ShieldOff className="w-3.5 h-3.5 text-surface-600" />}
                          </div>
                          {!u.is_private && <p className="text-xs text-surface-500 font-medium">{u.display_name}</p>}
                        </div>
                      </div>

                      {pendingIds.has(u.id) ? (
                        <div className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 text-xs font-black tracking-widest uppercase">
                          Requested
                        </div>
                      ) : (
                        <button
                          onClick={() => sendRequest(u.id)}
                          className="p-3 rounded-xl bg-brand-500/10 text-brand-400 hover:bg-brand-500 hover:text-white transition-all group-active:scale-95 shadow-lg"
                        >
                          <UserPlus className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  channelResults.length === 0 && !loading && query ? (
                    <div className="text-center py-10 opacity-40">
                      <p className="text-surface-400">No channels found matching "{query}"</p>
                    </div>
                  ) : channelResults.map((ch) => (
                    <div 
                      key={ch.id} 
                      onClick={() => handleJoinChannel(ch)}
                      className="flex items-center justify-between p-4 rounded-2xl bg-surface-950/40 border border-white/5 hover:border-emerald-500/30 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-surface-800 flex items-center justify-center text-emerald-500 font-black text-lg group-hover:bg-emerald-500 group-hover:text-white transition-all">
                          {ch.icon_url ? <img src={ch.icon_url} alt="" className="w-full h-full rounded-2xl object-cover" /> : <Hash className="w-6 h-6" />}
                        </div>
                        <div>
                          <h4 className="font-black text-white uppercase tracking-tight">{ch.name}</h4>
                          <p className="text-xs text-surface-500 font-medium truncate max-w-[250px]">{ch.description || 'A community of like-minded people'}</p>
                        </div>
                      </div>
                      <button className="p-3 rounded-xl text-surface-500 group-hover:text-emerald-500 transition-all">
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
              {requests.length === 0 && !loading && (
                <div className="text-center py-12 opacity-30">
                  <UserPlus className="w-16 h-16 text-surface-500 mx-auto mb-4" />
                  <p className="text-surface-400 font-bold uppercase tracking-widest text-xs">No pending requests</p>
                </div>
              )}

              {requests.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-4 rounded-2xl bg-surface-950/40 border border-white/5 animate-slide-up">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-xl">
                      {r.sender?.username?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <span className="font-black text-surface-100 block tracking-tight">@{r.sender?.username}</span>
                      <span className="text-[10px] text-surface-500 uppercase font-black tracking-[0.1em]">Incoming Request</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => respondToRequest(r.id, 'rejected')}
                      className="p-3 rounded-xl text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => respondToRequest(r.id, 'accepted')}
                      className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all shadow-lg"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
