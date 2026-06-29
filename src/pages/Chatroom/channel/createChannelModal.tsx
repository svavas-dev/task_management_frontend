import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import { X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateChannelModal() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const { createChannelModalOpen, setCreateChannelModalOpen, setCurrentChannel, addChannel } = useAppStore();

  if (!createChannelModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const ch = await api.createChannel({ name: name.trim(), description: desc.trim() || undefined });
      addChannel(ch);
      setCurrentChannel(ch);
      navigate(`/messages/channel/${ch.id}`);
      setCreateChannelModalOpen(false);
      setName(''); setDesc('');
      toast.success('Channel created!');
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to create channel');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setCreateChannelModalOpen(false)}>
      <div className="glass-card w-full max-w-md p-6 shadow-2xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-surface-100">Create Channel</h2>
          <button onClick={() => setCreateChannelModalOpen(false)} className="p-1 text-surface-500 hover:text-surface-300"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1.5">Channel Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="Acme Team" required autoFocus />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1.5">Description (optional)</label>
            <input value={desc} onChange={(e) => setDesc(e.target.value)} className="input-field" placeholder="What's this channel for?" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setCreateChannelModalOpen(false)} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={loading || !name.trim()} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
