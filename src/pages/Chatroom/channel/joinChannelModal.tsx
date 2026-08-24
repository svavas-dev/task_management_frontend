import { useState } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import { X, Loader2, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function JoinChannelModal() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { joinChannelModalOpen, setJoinChannelModalOpen, setCurrentChannel } = useAppStore();

  if (!joinChannelModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || loading) return;
    setLoading(true);
    try {
      const ch = await api.joinChannel(code.trim());
      setCurrentChannel(ch);
      setJoinChannelModalOpen(false);
      setCode('');
      toast.success(`Joined ${ch.name}!`);
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to join workspace');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none"
        onClick={() => setJoinChannelModalOpen(false)}
      >
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white border border-gray-200 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 z-50"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300]">
                <KeyRound className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-gray-900">Join Workspace</h2>
            </div>
            <button 
              onClick={() => setJoinChannelModalOpen(false)} 
              className="p-1 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Invite Code</label>
              <input 
                value={code} 
                onChange={(e) => setCode(e.target.value)} 
                className="w-full bg-[#FAF8F5] border border-gray-200 rounded-xl px-3.5 py-3 text-center text-sm font-mono tracking-widest text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#993300] focus:ring-1 focus:ring-[#993300]" 
                placeholder="ABC-12345" 
                required 
                autoFocus 
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setJoinChannelModalOpen(false)} 
                className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading || !code.trim()} 
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#993300] hover:bg-[#7F2A00] disabled:opacity-40 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : 'Join Workspace'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
