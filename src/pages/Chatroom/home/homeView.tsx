import { useState, useEffect, useMemo } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import type { ChatUser as User } from '@/types/chatroom';
import { Users, UserPlus, Clock, MessageSquare, Search, Loader2, Ban, X, Check, UserX } from 'lucide-react';
import toast from 'react-hot-toast';

type FriendFilter = 'all' | 'online' | 'pending' | 'blocked';

export default function HomeView() {
  const [friends, setFriends] = useState<User[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FriendFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { setFriendSearchModalOpen } = useAppStore();

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [friendsData, pendingData, blockedData] = await Promise.allSettled([
        api.getFriends(),
        api.getPendingRequests(),
        api.getBlockedUsers(),
      ]);
      if (friendsData.status === 'fulfilled') setFriends(friendsData.value);
      if (pendingData.status === 'fulfilled') setPendingRequests(pendingData.value);
      if (blockedData.status === 'fulfilled') setBlockedUsers(blockedData.value);
    } catch {
      toast.error('Failed to load friends');
    } finally {
      setLoading(false);
    }
  };

  const respondToRequest = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      await api.respondToFriendRequest(requestId, status);
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));
      if (status === 'accepted') {
        toast.success('Friend request accepted!');
        // Refresh friends list
        const data = await api.getFriends();
        setFriends(data);
      } else {
        toast.success('Friend request declined');
      }
    } catch {
      toast.error('Failed to respond to request');
    }
  };

  const handleUnblock = async (userId: string) => {
    try {
      await api.unblockUser(userId);
      setBlockedUsers(prev => prev.filter(u => u.id !== userId));
      toast.success('User unblocked');
    } catch {
      toast.error('Failed to unblock user');
    }
  };

  // Filter logic
  const filteredFriends = useMemo(() => {
    let list = friends;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(f => 
        f.username.toLowerCase().includes(q) ||
        (f.display_name || '').toLowerCase().includes(q)
      );
    }
    if (activeFilter === 'online') {
      list = list.filter(f => f.status === 'online');
    }
    return list;
  }, [friends, searchQuery, activeFilter]);

  const onlineFriends = friends.filter(f => f.status === 'online');

  const filters: { id: FriendFilter; label: string; count?: number }[] = [
    { id: 'all', label: 'All', count: friends.length },
    { id: 'online', label: 'Online', count: onlineFriends.length },
    { id: 'pending', label: 'Pending', count: pendingRequests.length },
    { id: 'blocked', label: 'Blocked', count: blockedUsers.length },
  ];

  return (
    <div className="flex-1 flex flex-col bg-surface-950 overflow-hidden">
      {/* Header */}
      <div className="h-16 px-6 border-b border-surface-800/60 flex items-center justify-between bg-surface-950/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-surface-200">
            <Users className="w-5 h-5 text-surface-400" />
            <span className="font-bold tracking-tight">FRIENDS</span>
          </div>
          <div className="h-6 w-px bg-surface-800" />
          <div className="flex items-center gap-1 text-sm font-medium">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-2 ${
                  activeFilter === f.id
                    ? 'text-white bg-surface-800 shadow-lg'
                    : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800/50'
                }`}
              >
                {f.label}
                {typeof f.count === 'number' && f.count > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    activeFilter === f.id
                      ? 'bg-brand-500 text-white'
                      : 'bg-surface-800 text-surface-400'
                  }`}>
                    {f.count}
                  </span>
                )}
              </button>
            ))}
            <button 
              onClick={() => setFriendSearchModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ml-2"
            >
              <UserPlus className="w-4 h-4" />
              Add Friend
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        {/* Main Friends List */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="max-w-4xl mx-auto">
            {/* Search Bar (for All and Online tabs) */}
            {(activeFilter === 'all' || activeFilter === 'online') && (
              <>
                <div className="flex items-center gap-2 mb-4 text-surface-500 text-xs font-bold uppercase tracking-widest">
                  <Search className="w-4 h-4" />
                  <span>Search Friends</span>
                </div>
                <div className="relative mb-6">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                  <input 
                    type="text" 
                    placeholder="Find a friend..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-surface-900 border border-surface-800 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all shadow-lg"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-surface-500 hover:text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-surface-500">
                <Loader2 className="w-10 h-10 animate-spin mb-4 text-brand-500" />
                <p>Loading your friends list...</p>
              </div>
            ) : activeFilter === 'pending' ? (
              /* ── PENDING REQUESTS TAB ── */
              <div>
                <h3 className="text-xs font-black text-surface-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Pending Requests — {pendingRequests.length}
                </h3>
                {pendingRequests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-24 h-24 bg-surface-900 rounded-full flex items-center justify-center mb-6 border border-surface-800 shadow-xl">
                       <Clock className="w-10 h-10 text-surface-700" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No pending requests</h3>
                    <p className="text-surface-500 max-w-sm">When someone sends you a friend request, it'll appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {pendingRequests.map((req) => (
                      <div key={req.id} className="group flex items-center justify-between p-4 rounded-xl bg-surface-900/50 border border-surface-800/50 hover:bg-surface-900 hover:border-surface-700 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg">
                            {req.sender?.avatar_url 
                              ? <img src={req.sender.avatar_url} className="w-full h-full rounded-full object-cover" /> 
                              : req.sender?.username?.charAt(0)?.toUpperCase() || '?'
                            }
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-surface-100">@{req.sender?.username || 'Unknown'}</span>
                              <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full uppercase tracking-widest">Incoming</span>
                            </div>
                            <p className="text-xs text-surface-500">{req.sender?.display_name || 'Wants to be your friend'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => respondToRequest(req.id, 'accepted')}
                            className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all shadow-lg"
                            title="Accept"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => respondToRequest(req.id, 'rejected')}
                            className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                            title="Decline"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : activeFilter === 'blocked' ? (
              /* ── BLOCKED TAB ── */
              <div>
                <h3 className="text-xs font-black text-surface-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Ban className="w-4 h-4" />
                  Blocked Users — {blockedUsers.length}
                </h3>
                {blockedUsers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-24 h-24 bg-surface-900 rounded-full flex items-center justify-center mb-6 border border-surface-800 shadow-xl">
                       <UserX className="w-10 h-10 text-surface-700" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No blocked users</h3>
                    <p className="text-surface-500 max-w-sm">You haven't blocked anyone. Blocked users won't be able to message you or send friend requests.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {blockedUsers.map((user) => (
                      <div key={user.id} className="group flex items-center justify-between p-4 rounded-xl bg-surface-900/50 border border-surface-800/50 hover:bg-surface-900 hover:border-surface-700 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white font-bold shadow-lg">
                            {user.avatar_url 
                              ? <img src={user.avatar_url} className="w-full h-full rounded-full object-cover" /> 
                              : user.username.charAt(0).toUpperCase()
                            }
                          </div>
                          <div>
                            <span className="font-bold text-surface-100">@{user.username}</span>
                            <p className="text-xs text-surface-500">{user.display_name || 'Blocked user'}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleUnblock(user.id)}
                          className="px-4 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-surface-300 hover:text-white text-xs font-bold transition-all"
                        >
                          Unblock
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* ── ALL / ONLINE FRIENDS TAB ── */
              <div>
                <h3 className="text-xs font-black text-surface-500 uppercase tracking-widest mb-4">
                  {activeFilter === 'online' ? 'Online' : 'All Friends'} — {filteredFriends.length}
                </h3>
                {filteredFriends.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-24 h-24 bg-surface-900 rounded-full flex items-center justify-center mb-6 border border-surface-800 shadow-xl">
                       <Users className="w-10 h-10 text-surface-700" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      {activeFilter === 'online' 
                        ? 'No friends online right now'
                        : searchQuery
                          ? `No results for "${searchQuery}"`
                          : 'No friends yet'
                      }
                    </h3>
                    <p className="text-surface-500 max-w-sm">
                      {activeFilter === 'online'
                        ? 'When your friends come online, they\'ll appear here.'
                        : 'Wumpus is waiting for friends. Start searching to add people to your list!'
                      }
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {filteredFriends.map((friend) => (
                      <div key={friend.id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-surface-900/50 transition-all cursor-pointer border border-transparent hover:border-surface-800">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg">
                               {friend.avatar_url ? <img src={friend.avatar_url} className="w-full h-full rounded-full object-cover" /> : friend.username.charAt(0).toUpperCase()}
                            </div>
                            <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-surface-950 ${friend.status === 'online' ? 'bg-emerald-500' : friend.status === 'idle' ? 'bg-amber-500' : friend.status === 'dnd' ? 'bg-red-500' : 'bg-surface-600'}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-surface-100">{friend.display_name || friend.username}</span>
                              <span className="text-xs text-surface-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">@{friend.username}</span>
                            </div>
                            <p className="text-xs text-surface-500">
                              {friend.status === 'online' ? 'Online' : friend.status === 'idle' ? 'Idle' : friend.status === 'dnd' ? 'Do Not Disturb' : 'Offline'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 bg-surface-800 hover:bg-surface-700 text-surface-300 rounded-full transition-colors" title="Message">
                            <MessageSquare className="w-5 h-5" />
                          </button>
                          <button className="p-2 bg-surface-800 hover:bg-surface-700 text-surface-300 rounded-full transition-colors" title="More">
                            <Clock className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Active Now Sidebar */}
        <div className="w-80 border-l border-surface-800/60 p-6 hidden xl:block overflow-y-auto bg-surface-950/30">
          <h3 className="heading-lg mb-6">Active Now</h3>
          {onlineFriends.length > 0 ? (
            <div className="space-y-3">
              {onlineFriends.slice(0, 8).map((f) => (
                <div key={f.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-800/40 transition-colors cursor-pointer">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-xs">
                      {f.avatar_url ? <img src={f.avatar_url} className="w-full h-full rounded-full object-cover" /> : f.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-surface-950" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-surface-200 truncate">{f.display_name || f.username}</p>
                    <p className="text-[10px] text-emerald-400 font-bold">Online</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-surface-900/40 border border-surface-800/50 text-center">
               <p className="text-surface-300 font-bold mb-2">It's quiet for now...</p>
               <p className="text-surface-500 text-sm">When a friend starts an activity—like playing a game or hanging out—we'll show it here!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
