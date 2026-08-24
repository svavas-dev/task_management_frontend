import { useState, useEffect } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import { X, Loader2, Search, Check, Hash, Lock, Megaphone } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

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
      setMembers(data || []);
    } catch {
      toast.error('Failed to load members');
    }
  };

  if (!createGroupModalOpen || !currentChannel) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || loading) return;
    setLoading(true);
    try {
      const group = await api.createGroup(currentChannel.id, { 
        name: name.trim().toLowerCase().replace(/\s+/g, '-'), 
        description: desc.trim() || undefined, 
        type,
        memberIds: selectedIds 
      });
      setCurrentGroup(group);
      setCreateGroupModalOpen(false);
      setName('');
      setDesc('');
      setType('public');
      setSelectedIds([]);
      toast.success('Channel group created!');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  const filteredMembers = members.filter(m => 
    m.user?.display_name?.toLowerCase().includes(search.toLowerCase()) ||
    m.user?.username?.toLowerCase().includes(search.toLowerCase())
  );

  const toggleMember = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none"
        onClick={() => setCreateGroupModalOpen(false)}
      >
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white border border-gray-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl p-6 z-50 max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300]">
                <Hash className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Create Discussion Channel</h2>
                <p className="text-[11px] text-gray-400">Inside {currentChannel.name}</p>
              </div>
            </div>
            <button 
              onClick={() => setCreateGroupModalOpen(false)} 
              className="p-1 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-1">
            {/* Channel Type Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Channel Type</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setType('public')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    type === 'public'
                      ? 'border-[#993300] bg-[#993300]/5 text-[#993300] font-bold shadow-xs'
                      : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <Hash className="w-4 h-4 mb-1" />
                  <p className="text-xs font-bold">Public</p>
                  <p className="text-[10px] text-gray-400 font-normal">All members</p>
                </button>

                <button
                  type="button"
                  onClick={() => setType('private')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    type === 'private'
                      ? 'border-[#993300] bg-[#993300]/5 text-[#993300] font-bold shadow-xs'
                      : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <Lock className="w-4 h-4 mb-1" />
                  <p className="text-xs font-bold">Private</p>
                  <p className="text-[10px] text-gray-400 font-normal">Invited only</p>
                </button>

                <button
                  type="button"
                  onClick={() => setType('announcement')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    type === 'announcement'
                      ? 'border-[#993300] bg-[#993300]/5 text-[#993300] font-bold shadow-xs'
                      : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <Megaphone className="w-4 h-4 mb-1" />
                  <p className="text-xs font-bold">Broadcast</p>
                  <p className="text-[10px] text-gray-400 font-normal">Admin posts</p>
                </button>
              </div>
            </div>

            {/* Name Input */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Channel Name</label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-gray-400 text-xs font-bold">#</span>
                <input 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full bg-[#FAF8F5] border border-gray-200 rounded-xl pl-7 pr-3.5 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#993300] focus:ring-1 focus:ring-[#993300] font-medium" 
                  placeholder="e.g. backend-updates, announcements" 
                  required 
                  autoFocus 
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Description (optional)</label>
              <input 
                value={desc} 
                onChange={(e) => setDesc(e.target.value)} 
                className="w-full bg-[#FAF8F5] border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#993300] focus:ring-1 focus:ring-[#993300]" 
                placeholder="What is discussed in this channel?" 
              />
            </div>

            {/* Member Selector (for Private Channels) */}
            {type === 'private' && (
              <div className="space-y-2 pt-1">
                <label className="text-xs font-bold text-gray-700">Add Workspace Members</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter members..."
                    className="w-full pl-8 pr-3 py-1.5 bg-[#FAF8F5] border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#993300]"
                  />
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1 border border-gray-100 rounded-2xl p-1.5 bg-gray-50/50 custom-scrollbar">
                  {filteredMembers.map((m) => {
                    const isSelected = selectedIds.includes(m.user_id);
                    return (
                      <div
                        key={m.user_id}
                        onClick={() => toggleMember(m.user_id)}
                        className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#993300]/10 text-[#993300] font-bold' : 'hover:bg-white text-gray-700'
                        }`}
                      >
                        <span className="truncate">{m.user?.display_name || m.user?.username}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#993300]" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-3 shrink-0">
              <button 
                type="button" 
                onClick={() => setCreateGroupModalOpen(false)} 
                className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading || !name.trim()} 
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#993300] hover:bg-[#7F2A00] disabled:opacity-40 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : 'Create Channel'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
