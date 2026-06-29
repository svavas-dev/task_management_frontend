import { useState, useEffect } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import { X, Loader2, Search, UserPlus, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateGroupModal() {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [type, setType] = useState<'public' | 'private' | 'announcement'>('public');
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  
  const { createGroupModalOpen, setCreateGroupModalOpen, currentChannel, setCurrentGroup } = useAppStore();

  useEffect(() => {
    if (createGroupModalOpen && currentChannel) {
      loadMembers();
    }
  }, [createGroupModalOpen, currentChannel]);

  const loadMembers = async () => {
    try {
      const data = await api.getChannelMembers(currentChannel!.id);
      setMembers(data);
    } catch (err) {
      toast.error('Failed to load members');
    }
  };

  if (!createGroupModalOpen || !currentChannel) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const group = await api.createGroup(currentChannel.id, { 
        name: name.trim(), 
        description: desc.trim() || undefined, 
        type,
        memberIds: selectedIds 
      });
      setCurrentGroup(group);
      setCreateGroupModalOpen(false);
      setName(''); setDesc(''); setType('public'); setSelectedIds([]);
      toast.success('Group created!');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to create group');
    } finally { setLoading(false); }
  };

  const filteredMembers = members.filter(m => 
    m.user.display_name.toLowerCase().includes(search.toLowerCase()) ||
    m.user.username.toLowerCase().includes(search.toLowerCase())
  );

  const toggleMember = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setCreateGroupModalOpen(false)}>
      <div className="glass-card w-full max-w-lg p-6 shadow-2xl animate-slide-up max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div>
             <h2 className="text-xl font-bold text-white tracking-tight">Create New Group</h2>
             <p className="text-xs text-surface-400 mt-1">A group is where your team communicates.</p>
          </div>
          <button onClick={() => setCreateGroupModalOpen(false)} className="p-2 rounded-full hover:bg-surface-800 text-surface-500 hover:text-white transition-all"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 flex-1 overflow-y-auto pr-1 custom-scrollbar">
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-surface-400 uppercase tracking-widest mb-1.5 ml-1">Group Name</label>
              <div className="relative group">
                 <div className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500 group-focus-within:text-brand-400 transition-colors">#</div>
                 <input 
                   value={name} 
                   onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))} 
                   className="w-full pl-8 pr-4 py-2.5 bg-surface-950/50 border border-white/5 rounded-xl text-sm text-white placeholder-surface-600 focus:outline-none focus:border-brand-500/50 focus:ring-4 focus:ring-brand-500/10 transition-all" 
                   placeholder="new-group" 
                   required 
                   autoFocus 
                 />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-surface-400 uppercase tracking-widest mb-1.5 ml-1">Description</label>
              <textarea 
                value={desc} 
                onChange={(e) => setDesc(e.target.value)} 
                className="w-full px-4 py-2.5 bg-surface-950/50 border border-white/5 rounded-xl text-sm text-white placeholder-surface-600 focus:outline-none focus:border-brand-500/50 focus:ring-4 focus:ring-brand-500/10 transition-all resize-none" 
                placeholder="What's this group about?" 
                rows={2}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-surface-400 uppercase tracking-widest mb-1.5 ml-1">Privacy Level</label>
              <div className="grid grid-cols-3 gap-3">
                {(['public', 'private', 'announcement'] as const).map((t) => (
                  <button 
                    key={t} 
                    type="button" 
                    onClick={() => setType(t)} 
                    className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl text-xs font-bold capitalize transition-all border ${
                      type === t 
                        ? 'bg-brand-500/10 border-brand-500/50 text-brand-400 shadow-lg shadow-brand-500/5' 
                        : 'bg-surface-800/30 border-white/5 text-surface-500 hover:bg-surface-800 hover:border-white/10'
                    }`}
                  >
                    <span className="capitalize">{t}</span>
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-surface-500 mt-2 ml-1 italic">
                {type === 'public' && 'Anyone in the channel can view and join.'}
                {type === 'private' && 'Only invited members can see and join.'}
                {type === 'announcement' && 'Only moderators can post messages.'}
              </p>
            </div>

            <div className="pt-2 border-t border-white/5">
              <label className="block text-[11px] font-bold text-surface-400 uppercase tracking-widest mb-3 ml-1">
                Add Members <span className="text-surface-600 font-normal ml-1">({selectedIds.length} selected)</span>
              </label>
              <div className="relative mb-3">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-600" />
                 <input 
                   type="text"
                   value={search}
                   onChange={(e) => setSearch(e.target.value)}
                   placeholder="Search workspace members..."
                   className="w-full pl-10 pr-4 py-2 bg-surface-950/50 border border-white/5 rounded-xl text-sm text-white placeholder-surface-600 focus:outline-none focus:border-brand-500/50 transition-all"
                 />
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                 {filteredMembers.map(m => (
                   <button
                     key={m.user_id}
                     type="button"
                     onClick={() => toggleMember(m.user_id)}
                     className={`w-full flex items-center justify-between p-2 rounded-lg transition-all group ${
                       selectedIds.includes(m.user_id) ? 'bg-brand-500/10' : 'hover:bg-surface-800/50'
                     }`}
                   >
                     <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-surface-700 flex items-center justify-center text-xs font-bold text-white">
                         {m.user.display_name.charAt(0).toUpperCase()}
                       </div>
                       <div className="text-left">
                         <p className={`text-sm font-medium ${selectedIds.includes(m.user_id) ? 'text-brand-400' : 'text-surface-200'}`}>
                           {m.user.display_name}
                         </p>
                         <p className="text-[10px] text-surface-500">@{m.user.username}</p>
                       </div>
                     </div>
                     <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                       selectedIds.includes(m.user_id) ? 'bg-brand-500 border-brand-500 text-white' : 'border-white/10 group-hover:border-white/20'
                     }`}>
                       {selectedIds.includes(m.user_id) && <Check className="w-3.5 h-3.5" />}
                     </div>
                   </button>
                 ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/5 sticky bottom-0 bg-surface-900/10 backdrop-blur-md">
            <button type="button" onClick={() => setCreateGroupModalOpen(false)} className="px-6 py-2.5 rounded-xl text-sm font-bold text-surface-400 hover:text-white hover:bg-surface-800 transition-all">Cancel</button>
            <button 
              type="submit" 
              disabled={loading || !name.trim()} 
              className="flex-1 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold py-2.5 rounded-xl shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2 transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Group
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
