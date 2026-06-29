import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import type { ChannelMember } from '@/types/chatroom';
import { Shield, Crown, Star, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MembersPanel() {
  const [members, setMembers] = useState<ChannelMember[]>([]);
  const { currentChannel, currentGroup, membersPanelOpen } = useAppStore();
  const currentUser = useAuthStore(s => s.user);

  useEffect(() => {
    if ((currentChannel || currentGroup) && membersPanelOpen) loadMembers();
  }, [currentChannel?.id, currentGroup?.id, membersPanelOpen]);

  const loadMembers = async () => {
    const id = currentGroup?.id || currentChannel?.id;
    if (!id) return;
    try { setMembers(await api.getChannelMembers(id)); } catch { /* silent */ }
  };

  if (!membersPanelOpen) return null;

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner': return <Crown className="w-3.5 h-3.5 text-amber-400" />;
      case 'admin': return <Shield className="w-3.5 h-3.5 text-brand-400" />;
      case 'moderator': return <Star className="w-3.5 h-3.5 text-emerald-400" />;
      case 'co-moderator': return <Star className="w-3.5 h-3.5 text-teal-400" />;
      default: return null;
    }
  };

  const canManage = members.some(m => m.user_id === currentUser?.id && ['admin', 'moderator', 'co-moderator', 'owner'].includes(m.role));

  return (
    <aside className="w-60 flex-shrink-0 border-l border-surface-800/60 bg-surface-900/30 flex flex-col h-full animate-slide-left">
      <div className="p-4 border-b border-surface-800/60 flex items-center justify-between">
        <h3 className="font-bold text-surface-200 text-xs uppercase tracking-widest">Members — {members.length}</h3>
        {canManage && (
          <button 
            onClick={() => toast.success('Invite system coming soon!')} 
            className="p-1.5 rounded-md hover:bg-surface-800 text-surface-400 hover:text-white transition-all"
            title="Add Member"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        {members.map((m) => (
          <div key={m.id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-800/40 transition-colors group">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-surface-800 border border-white/5 flex items-center justify-center text-white font-bold text-xs group-hover:border-brand-500/50 transition-all overflow-hidden shadow-lg">
                {(m as any).user?.avatar_url ? <img src={(m as any).user.avatar_url} className="w-full h-full object-cover" /> : (m as any).user?.username?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-surface-900 shadow-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-surface-200 truncate">@{(m as any).user?.username || 'Unknown'}</span>
                {getRoleIcon(m.role)}
              </div>
              <p className="text-[10px] text-surface-500 font-medium truncate">{(m as any).user?.display_name || 'Active Member'}</p>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
