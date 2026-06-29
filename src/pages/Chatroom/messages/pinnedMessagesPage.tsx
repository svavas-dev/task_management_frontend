import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pin, ChevronLeft, Trash2, MessageSquare, Hash, Loader2 } from 'lucide-react';
import * as api from '@/services/chat.service';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function PinnedMessagesPage() {
  const navigate = useNavigate();
  const [pinnedMessages, setPinnedMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPinnedMessages();
  }, []);

  const loadPinnedMessages = async () => {
    try {
      setLoading(true);
      const data = await api.getPinnedMessages();
      setPinnedMessages(data);
    } catch {
      toast.error('Failed to load pinned messages');
    } finally {
      setLoading(false);
    }
  };

  const handleUnpin = async (messageId: string) => {
    try {
      await api.unpinMessage(messageId);
      setPinnedMessages(pinnedMessages.filter(m => m.message_id !== messageId));
      toast.success('Message unpinned');
    } catch {
      toast.error('Failed to unpin message');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-surface-950 flex flex-col animate-fade-in font-inter">
      <div className="h-16 px-8 border-b border-white/5 flex items-center justify-between bg-surface-950/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/messages')}
            className="p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-all"
          >
             <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="h-6 w-px bg-white/5 mx-2" />
          <div className="flex items-center gap-3">
             <Pin className="w-6 h-6 text-amber-500" />
             <h1 className="text-2xl font-black text-white tracking-tight">Pinned Messages</h1>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 lg:p-20 max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          </div>
        ) : pinnedMessages.length > 0 ? (
          <div className="space-y-6">
             {pinnedMessages.map((pm) => (
               <div 
                 key={pm.id} 
                 className="group relative bg-surface-900/50 border border-white/5 rounded-3xl p-6 hover:border-amber-500/30 hover:bg-surface-900 transition-all"
               >
                  <div className="flex items-start gap-5">
                     <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-black text-lg shadow-lg overflow-hidden">
                        {pm.message?.sender?.avatar_url ? (
                          <img src={pm.message.sender.avatar_url} className="w-full h-full object-cover" />
                        ) : (
                          pm.message?.sender?.username?.charAt(0).toUpperCase() || '?'
                        )}
                     </div>
                     <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                           <span className="font-bold text-white">@{pm.message?.sender?.username || 'Unknown'}</span>
                           <span className="text-[10px] text-surface-500 font-bold uppercase tracking-widest">
                             {formatDistanceToNow(new Date(pm.created_at))} ago
                           </span>
                        </div>
                        <p className="text-surface-300 leading-relaxed mb-4">{pm.message?.content}</p>
                        <div className="flex items-center gap-4">
                           <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-800 border border-white/5 text-[11px] font-bold text-surface-400">
                              <Hash className="w-3 h-3" />
                              {pm.conversation?.title || 'Unknown Channel'}
                           </div>
                           <button 
                             onClick={() => handleUnpin(pm.message_id)}
                             className="text-xs font-bold text-red-400 hover:underline flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                           >
                              <Trash2 className="w-3.5 h-3.5" />
                              Unpin Message
                           </button>
                        </div>
                     </div>
                     <button 
                       onClick={() => navigate(`/messages/channel/${pm.conversation_id}`)}
                       className="p-3 bg-surface-800 rounded-2xl text-surface-400 hover:text-white hover:bg-brand-500 transition-all shadow-xl shadow-black/20"
                     >
                        <MessageSquare className="w-5 h-5" />
                     </button>
                  </div>
               </div>
             ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-40 py-20">
             <div className="w-24 h-24 bg-surface-900 rounded-3xl flex items-center justify-center mb-6">
                <Pin className="w-12 h-12 text-surface-500" />
             </div>
             <h3 className="text-xl font-bold text-white mb-2">No pinned messages</h3>
             <p className="text-sm text-surface-500 max-w-xs mx-auto">Messages pinned in any of your channels will appear here for quick access.</p>
          </div>
        )}
      </div>
    </div>
  );
}
