import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import toast from 'react-hot-toast';
import type { Group } from '@/types/chatroom';
import { CHANNEL_ICONS } from '@/config/navigation';
import { Plus, MessageSquarePlus, UserPlus } from 'lucide-react';
import { socketService } from '@/utils/chatSocket';
import JoinThreadModal from '@/pages/Chatroom/conversation/joinThreadModal';
import { MessageCircle } from 'lucide-react';

export default function GroupList() {
  const [groups, setGroups] = useState<Group[]>([]);
  const { channelId, groupId } = useParams();
  const navigate = useNavigate();
  const { setCurrentGroup, setCreateGroupModalOpen } = useAppStore();
  const [threads, setThreads] = useState<any[]>([]);
  const [selectedThread, setSelectedThread] = useState<any | null>(null);

  useEffect(() => {
    if (channelId) {
      loadGroups();
      loadThreads();
    }
  }, [channelId]);

  useEffect(() => {
    const unsub = socketService.on('group:created', (group: Group) => {
      if (group.workspace_id === channelId) {
        setGroups(prev => {
          if (prev.some(g => g.id === group.id)) return prev;
          const sorted = [...prev, group].sort((a, b) => a.name.localeCompare(b.name));
          return sorted;
        });
      }
    });
    return () => unsub();
  }, [channelId]);

  const loadGroups = async () => {
    if (!channelId) return;
    try {
      const data = await api.getGroups(channelId); 
      setGroups(data);
      // Auto-select first group if none selected
      if (data.length > 0 && !groupId) {
        navigate(`/messages/channel/${channelId}/group/${data[0].id}`, { replace: true });
      }
    } catch { /* silent */ }
  };

  const loadThreads = async () => {
    if (!channelId) return;
    try {
      const data = await api.getThreads(channelId);
      setThreads(data);
    } catch { /* silent */ }
  };

  const selectGroup = (group: Group) => {
    setCurrentGroup(group);
    navigate(`/messages/channel/${channelId}/group/${group.id}`);
  };

  const getGroupIcon = (type: Group['type']) => {
    const Icon = CHANNEL_ICONS[type] || MessageSquarePlus;
    return <Icon className="w-4 h-4" />;
  };

  const publicGroups = groups.filter(c => c.type === 'public');
  const privateGroups = groups.filter(c => c.type === 'private');
  const announcementGroups = groups.filter(c => c.type === 'announcement');

  const renderSection = (title: string, items: Group[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4">
        <div className="flex items-center justify-between px-3 mb-1">
          <span className="text-xs font-semibold text-surface-500 uppercase tracking-wider">{title}</span>
        </div>
        {items.map((ch) => (
          <button key={ch.id} onClick={() => selectGroup(ch)} className={`sidebar-item w-full text-sm ${groupId === ch.id ? 'active' : ''}`}>
            <span className="text-surface-500">{getGroupIcon(ch.type)}</span>
            <span className="truncate">{ch.name}</span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto py-2">
      <div className="px-3 mb-6 space-y-1">
        <button 
          onClick={() => toast.success('Threads feature coming soon!')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-surface-400 hover:text-white hover:bg-surface-800 transition-all group"
        >
          <div className="p-1.5 rounded-md bg-surface-800 group-hover:bg-brand-500/20 group-hover:text-brand-400 transition-all">
             <MessageSquarePlus className="w-4 h-4" />
          </div>
          <span className="font-medium">Browse Threads</span>
        </button>
        <button 
          onClick={() => navigate('/friends')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-surface-400 hover:text-white hover:bg-surface-800 transition-all group"
        >
          <div className="p-1.5 rounded-md bg-surface-800 group-hover:bg-emerald-500/20 group-hover:text-emerald-400 transition-all">
             <UserPlus className="w-4 h-4" />
          </div>
          <span className="font-medium">Personal Chat</span>
        </button>
      </div>

      <div className="px-3 mb-4">
        <button 
          onClick={() => setCreateGroupModalOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 hover:bg-brand-500 hover:text-white transition-all text-xs font-bold uppercase tracking-widest shadow-lg shadow-brand-500/5"
        >
          <Plus className="w-4 h-4" />
          Create New Group
        </button>
      </div>
      
      {announcementGroups.length > 0 && renderSection('Announcements', announcementGroups)}
      {renderSection('Public Groups', publicGroups)}
      {privateGroups.length > 0 && renderSection('Private', privateGroups)}

      {/* Threads Section */}
      {threads.length > 0 && (
        <div className="mt-6 mb-4">
          <div className="flex items-center justify-between px-3 mb-1">
            <span className="text-xs font-semibold text-surface-500 uppercase tracking-wider">Active Threads</span>
          </div>
          {threads.map((t) => (
            <button 
              key={t.id} 
              onClick={() => setSelectedThread(t)} 
              className="sidebar-item w-full text-sm group/thread"
            >
              <span className="text-brand-400/60 group-hover/thread:text-brand-400"><MessageCircle className="w-4 h-4" /></span>
              <span className="truncate">{t.title || 'Discussion'}</span>
            </button>
          ))}
        </div>
      )}

      {selectedThread && (
        <JoinThreadModal 
          thread={selectedThread} 
          onClose={() => setSelectedThread(null)} 
        />
      )}
    </div>
  );
}
