import { useState } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import { X, MessageCircle, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  thread: any;
  onClose: () => void;
}

export default function JoinThreadModal({ thread, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const openThread = useAppStore((s) => s.openThread);

  const handleJoin = async () => {
    setLoading(true);
    try {
      await api.joinConversation(thread.id);
      openThread(thread.parent_message_id);
      onClose();
      toast.success('Joined thread!');
    } catch {
      toast.error('Failed to join thread');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface-900 border border-white/5 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-zoom-in">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h3 className="heading-lg">Join Thread?</h3>
          <button onClick={onClose} className="p-2 rounded-xl text-surface-500 hover:text-white hover:bg-surface-800 transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-8 text-center">
          <div className="w-20 h-20 bg-brand-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-brand-500/20 glow-brand">
            <MessageCircle className="w-10 h-10 text-brand-400" />
          </div>
          <h4 className="text-xl font-bold text-white mb-2">{thread.title || 'Ongoing Discussion'}</h4>
          <p className="text-sm text-surface-400 mb-8">This is a thread started by <span className="text-surface-200">@{thread.parentMessage?.sender?.username || 'someone'}</span>. Would you like to participate?</p>
          
          <div className="flex flex-col gap-3">
             <button 
               onClick={handleJoin}
               disabled={loading}
               className="btn-primary w-full py-4 flex items-center justify-center gap-2"
             >
               {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Join Discussion</span><ArrowRight className="w-5 h-5" /></>}
             </button>
             <button 
               onClick={onClose}
               className="w-full py-4 rounded-xl text-surface-400 font-bold hover:text-white hover:bg-surface-800 transition-all"
             >
               Maybe Later
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
