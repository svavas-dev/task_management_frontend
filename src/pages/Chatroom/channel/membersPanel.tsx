import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import type { ChannelMember } from '@/types/chatroom';
import { Shield, Crown, Star, MessageSquare, X, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function MembersPanel() {
  const [members, setMembers] = useState<ChannelMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMember, setSelectedMember] = useState<ChannelMember | null>(null);
  const [startingDm, setStartingDm] = useState(false);

  const { currentChannel, currentGroup, membersPanelOpen, toggleMembersPanel, setCurrentConversationId } = useAppStore();
  const currentUser = useAuthStore(s => s.user);
  const navigate = useNavigate();

  useEffect(() => {
    if ((currentChannel || currentGroup) && membersPanelOpen) {
      loadMembers();
    }
  }, [currentChannel?.id, currentGroup?.id, membersPanelOpen]);

  const loadMembers = async () => {
    const id = currentChannel?.id || currentGroup?.channel_id;
    if (!id) return;
    setLoading(true);
    try { 
      const list = await api.getChannelMembers(id);
      setMembers(list || []); 
    } catch { 
      // silent
    } finally {
      setLoading(false);
    }
  };

  const handleStartDm = async (userId: string) => {
    if (!userId || userId === currentUser?.id) return;
    setStartingDm(true);
    try {
      const conv = await api.getOrCreateDm(userId);
      if (conv) {
        setCurrentConversationId(conv.id);
        toggleMembersPanel();
        navigate(`/messages/dm/${conv.id}`);
      }
    } catch {
      toast.error('Failed to open direct message');
    } finally {
      setStartingDm(false);
      setSelectedMember(null);
    }
  };

  if (!membersPanelOpen) return null;

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'owner':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200/60 text-amber-700 text-[10px] font-bold">
            <Crown className="w-2.5 h-2.5 text-amber-600" /> Leader
          </span>
        );
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-[10px] font-bold">
            <Shield className="w-2.5 h-2.5 text-indigo-600" /> Admin
          </span>
        );
      case 'moderator':
      case 'co-moderator':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-[10px] font-bold">
            <Star className="w-2.5 h-2.5 text-emerald-600" /> Mod
          </span>
        );
      default:
        return (
          <span className="text-[10px] text-gray-400 font-medium">Member</span>
        );
    }
  };

  return (
    <aside className="w-64 flex-shrink-0 border-l border-[#E5E0D8] bg-[#FAF8F5] flex flex-col h-full z-20 select-none">
      {/* Header */}
      <div className="p-3.5 border-b border-[#E5E0D8] flex items-center justify-between bg-white/70 h-14">
        <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
          Members ({members.length})
        </h3>
        <button
          onClick={toggleMembersPanel}
          className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Member List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1 custom-scrollbar">
        {loading ? (
          <div className="h-40 flex flex-col items-center justify-center gap-2 text-gray-400">
            <Loader2 className="w-5 h-5 text-[#993300] animate-spin" />
            <span className="text-xs">Loading members...</span>
          </div>
        ) : (
          members.map((m) => {
            const memberUser = (m as any).user;
            const displayName = memberUser?.display_name || memberUser?.username || 'User';
            const initial = displayName.charAt(0).toUpperCase();
            const isMe = memberUser?.id === currentUser?.id;

            return (
              <div
                key={m.id || m.user_id}
                onClick={() => setSelectedMember(m)}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white transition-all cursor-pointer group"
              >
                <div className="relative shrink-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white flex items-center justify-center font-bold text-xs shadow-xs overflow-hidden">
                    {memberUser?.avatar_url ? (
                      <img src={memberUser.avatar_url} className="w-full h-full object-cover" alt="" />
                    ) : (
                      initial
                    )}
                  </div>
                  <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                    memberUser?.status === 'online' ? 'bg-emerald-500' : 'bg-gray-300'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-gray-800 truncate">
                      {displayName} {isMe && <span className="text-[10px] text-gray-400 font-normal">(you)</span>}
                    </span>
                  </div>
                  <div className="mt-0.5">
                    {getRoleBadge(m.role)}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Member Profile Popover Modal */}
      {selectedMember && (
        <div 
          onClick={() => setSelectedMember(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs bg-white rounded-3xl p-5 shadow-2xl border border-gray-200 animate-fade-in flex flex-col items-center text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white font-black text-2xl flex items-center justify-center shadow-md mb-3 overflow-hidden">
              {(selectedMember as any).user?.avatar_url ? (
                <img src={(selectedMember as any).user.avatar_url} className="w-full h-full object-cover" alt="" />
              ) : (
                (selectedMember as any).user?.username?.charAt(0).toUpperCase() || '?'
              )}
            </div>
            <h4 className="text-sm font-bold text-gray-900">
              {(selectedMember as any).user?.display_name || (selectedMember as any).user?.username || 'Team Member'}
            </h4>
            <p className="text-xs text-gray-400 mb-3">@{(selectedMember as any).user?.username}</p>
            
            <div className="mb-4">
              {getRoleBadge(selectedMember.role)}
            </div>

            {/* Direct message button if not current user */}
            {(selectedMember as any).user_id !== currentUser?.id && (
              <button
                onClick={() => handleStartDm((selectedMember as any).user_id)}
                disabled={startingDm}
                className="w-full py-2 px-4 rounded-xl bg-[#993300] hover:bg-[#7F2A00] text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                {startingDm ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MessageSquare className="w-4 h-4" />
                )}
                Send Direct Message
              </button>
            )}

            <button
              onClick={() => setSelectedMember(null)}
              className="mt-2 text-xs font-semibold text-gray-400 hover:text-gray-600 py-1"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
