import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import type { Group } from '@/types/chatroom';
import { Plus, Hash, Lock, Megaphone, MessageCircle } from 'lucide-react';
import { socketService } from '@/utils/chatSocket';
import JoinThreadModal from '@/pages/Chatroom/conversation/joinThreadModal';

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
          return [...prev, group].sort((a, b) => a.name.localeCompare(b.name));
        });
      }
    });
    return () => unsub();
  }, [channelId]);

  const loadGroups = async () => {
    if (!channelId) return;
    try {
      const data = await api.getGroups(channelId); 
      setGroups(data || []);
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
      setThreads(data || []);
    } catch { /* silent */ }
  };

  const selectGroup = (group: Group) => {
    setCurrentGroup(group);
    navigate(`/messages/channel/${channelId}/group/${group.id}`);
  };

  const getGroupIcon = (type: Group['type']) => {
    switch (type) {
      case 'announcement':
        return <Megaphone className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
      case 'private':
        return <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />;
      default:
        return <Hash className="w-3.5 h-3.5 text-gray-400 shrink-0" />;
    }
  };

  const announcementGroups = groups.filter(c => c.type === 'announcement');
  const publicGroups = groups.filter(c => c.type === 'public' || !c.type);
  const privateGroups = groups.filter(c => c.type === 'private');

  const renderSection = (title: string, items: Group[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4">
        <div className="flex items-center justify-between px-3 mb-1.5">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{title}</span>
        </div>
        <div className="space-y-0.5">
          {items.map((ch) => {
            const isActive = groupId === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => selectGroup(ch)}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs transition-all text-left ${
                  isActive
                    ? 'bg-[#993300]/10 text-[#993300] font-bold shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                {getGroupIcon(ch.type)}
                <span className="truncate flex-1">{ch.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
      {/* Action Header */}
      <div className="mb-4">
        <button 
          onClick={() => setCreateGroupModalOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2 px-3.5 rounded-xl bg-white border border-[#E5E0D8] text-[#993300] hover:bg-[#993300] hover:text-white transition-all text-xs font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Create New Group
        </button>
      </div>

      {/* Sections */}
      {announcementGroups.length > 0 && renderSection('Announcements', announcementGroups)}
      {renderSection('Public Channels', publicGroups)}
      {privateGroups.length > 0 && renderSection('Private Channels', privateGroups)}

      {/* Active Threads Section */}
      {threads.length > 0 && (
        <div className="mt-5 mb-3">
          <div className="flex items-center justify-between px-3 mb-1.5">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Threads</span>
          </div>
          <div className="space-y-0.5">
            {threads.map((t) => (
              <button 
                key={t.id} 
                onClick={() => setSelectedThread(t)} 
                className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs text-gray-600 hover:text-[#993300] hover:bg-white transition-all text-left group"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#993300] shrink-0" />
                <span className="truncate flex-1">{t.title || 'Discussion Thread'}</span>
              </button>
            ))}
          </div>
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
