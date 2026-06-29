import { useState } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import { X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function JoinChannelModal() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { joinChannelModalOpen, setJoinChannelModalOpen, setCurrentChannel } = useAppStore();

  if (!joinChannelModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    try {
      const ch = await api.joinChannel(code.trim());
      setCurrentChannel(ch);
      setJoinChannelModalOpen(false);
      setCode('');
      toast.success(`Joined ${ch.name}!`);
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to join channel');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setJoinChannelModalOpen(false)}>
      <div className="glass-card w-full max-w-md p-6 shadow-2xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-surface-100">Join Channel</h2>
          <button onClick={() => setJoinChannelModalOpen(false)} className="p-1 text-surface-500 hover:text-surface-300"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1.5">Invite Code</label>
            <input value={code} onChange={(e) => setCode(e.target.value)} className="input-field font-mono tracking-wider text-center text-lg" placeholder="ABC12345" required autoFocus />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setJoinChannelModalOpen(false)} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={loading || !code.trim()} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Join'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
