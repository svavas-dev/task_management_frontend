import { useEffect, useState, useRef } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import { socketService } from '@/utils/chatSocket';
import type { Message } from '@/types/chatroom';
import { X, MessageCircle, Loader2, Send, Smile, Paperclip } from 'lucide-react';
import MessageItem from './messageItem';
import toast from 'react-hot-toast';

export default function ThreadPanel() {
  const { threadPanelOpen, threadMessageId, closeThread } = useAppStore();
  const { user } = useAuthStore();
  const [rootMessage, setRootMessage] = useState<Message | null>(null);
  const [replies, setReplies] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (threadPanelOpen && threadMessageId) {
      fetchThreadData();
    } else {
      setRootMessage(null);
      setReplies([]);
    }
  }, [threadPanelOpen, threadMessageId]);

  // Listen for new messages in the thread
  useEffect(() => {
    if (!threadPanelOpen || !threadMessageId) return;

    const setupSocket = async () => {
      try {
        const threadConv = await api.getThreadByParentMessage(threadMessageId);
        const unsub = socketService.onNewMessage((msg) => {
          if (msg.conversation_id === threadConv.id) {
            setReplies(prev => [...prev, msg]);
          }
        });
        return unsub;
      } catch { return () => {}; }
    };

    let cleanup: any;
    setupSocket().then(unsub => { cleanup = unsub; });
    return () => { if (cleanup) cleanup(); };
  }, [threadPanelOpen, threadMessageId]);

  const fetchThreadData = async () => {
    if (!threadMessageId) return;
    setLoading(true);
    try {
      // Fetch thread conversation details
      const threadConv = await api.getThreadByParentMessage(threadMessageId);
      setRootMessage(threadConv.parentMessage);
      
      // Fetch replies (messages in the thread conversation)
      const data = await api.getMessages(threadConv.id);
      setReplies(data.messages);
      
      // Join the thread conversation room
      socketService.joinConversation(threadConv.id);
    } catch {
      toast.error('Failed to load thread');
      closeThread();
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !threadMessageId) return;

    try {
      const threadConv = await api.getThreadByParentMessage(threadMessageId);
      await api.sendMessage(threadConv.id, { content: content.trim(), type: 'standard' });
      setContent('');
      // Socket will handle the new message update
    } catch {
      toast.error('Failed to send reply');
    }
  };

  if (!threadPanelOpen) return null;

  return (
    <div className="w-[400px] border-l border-surface-800 bg-surface-950 flex flex-col animate-slide-left z-30">
      {/* Header */}
      <div className="h-12 px-4 border-b border-surface-800 flex items-center justify-between bg-surface-950/50 backdrop-blur-md">
        <div className="flex items-center gap-2 overflow-hidden">
          <MessageCircle className="w-4 h-4 text-surface-400 flex-shrink-0" />
          <h2 className="font-bold text-sm text-white truncate">Thread</h2>
        </div>
        <button 
          onClick={closeThread}
          className="p-1.5 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6" ref={scrollRef}>
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
          </div>
        ) : (
          <>
            {/* Root Message */}
            {rootMessage && (
              <div className="pb-4 border-b border-surface-800/50">
                <p className="text-xs text-surface-500 font-bold uppercase tracking-widest mb-4">Root Message</p>
                <MessageItem message={rootMessage} isOwn={rootMessage.sender_id === user?.id} />
              </div>
            )}

            {/* Replies */}
            <div className="space-y-4">
               <p className="text-[10px] font-black text-surface-600 uppercase tracking-[0.2em]">Replies — {replies.length}</p>
               {replies.length > 0 ? (
                 <div className="space-y-1">
                   {replies.map(reply => (
                     <MessageItem key={reply.id} message={reply} isOwn={reply.sender_id === user?.id} />
                   ))}
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center py-10 text-center opacity-30">
                    <MessageCircle className="w-12 h-12 mb-2" />
                    <p className="text-xs font-medium">No replies yet. Be the first to chime in!</p>
                 </div>
               )}
            </div>
          </>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-surface-950/80 backdrop-blur-md border-t border-surface-800">
        <form onSubmit={handleSend} className="relative group">
          <div className="flex items-center gap-2 bg-surface-900 border border-surface-800 rounded-xl px-3 py-2 focus-within:border-brand-500/50 transition-all">
            <button type="button" className="p-1.5 text-surface-500 hover:text-brand-400 transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
            <input 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Reply to thread..."
              className="flex-1 bg-transparent border-none text-sm text-white focus:outline-none placeholder:text-surface-600"
            />
            <button type="button" className="p-1.5 text-surface-500 hover:text-amber-400 transition-colors">
              <Smile className="w-5 h-5" />
            </button>
            <button 
              type="submit"
              disabled={!content.trim()}
              className="p-1.5 bg-brand-500 text-white rounded-lg disabled:opacity-50 disabled:bg-surface-800 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
