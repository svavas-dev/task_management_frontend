import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import { socketService } from '@/utils/chatSocket';
import type { Message } from '@/types/chatroom';
import { X, Send, MessageCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function ThreadPanel() {
  const { threadPanelOpen, threadMessageId, closeThread } = useAppStore();
  const user = useAuthStore((s) => s.user);
  
  const [rootMessage, setRootMessage] = useState<Message | null>(null);
  const [replies, setReplies] = useState<Message[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (threadPanelOpen && threadMessageId) {
      fetchThreadData();
    }
  }, [threadPanelOpen, threadMessageId]);

  useEffect(() => {
    if (!threadPanelOpen || !threadMessageId) return;

    let cleanup: any;
    api.getThreadByParentMessage(threadMessageId)
      .then(threadConv => {
        const unsub = socketService.onNewMessage((msg) => {
          if (msg.conversation_id === threadConv.id) {
            setReplies(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev, msg]));
            setTimeout(() => {
              scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
            }, 60);
          }
        });
        cleanup = unsub;
      })
      .catch(() => {});

    return () => { if (cleanup) cleanup(); };
  }, [threadPanelOpen, threadMessageId]);

  const fetchThreadData = async () => {
    if (!threadMessageId) return;
    setLoading(true);
    try {
      const threadConv = await api.getThreadByParentMessage(threadMessageId);
      setRootMessage(threadConv.parentMessage);
      const data = await api.getMessages(threadConv.id);
      setReplies(data.messages || []);
      setTimeout(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      }, 80);
    } catch {
      toast.error('Failed to load thread');
      closeThread();
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !threadMessageId || sending) return;

    setSending(true);
    try {
      const threadConv = await api.getThreadByParentMessage(threadMessageId);
      await api.sendMessage(threadConv.id, { content: content.trim(), type: 'standard' });
      setContent('');
    } catch {
      toast.error('Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  if (!threadPanelOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-40 overflow-hidden flex justify-end">
        {/* Backdrop for mobile */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeThread}
          className="fixed inset-0 bg-black/30 backdrop-blur-xs md:hidden"
        />

        {/* Thread Drawer Container */}
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="relative w-full sm:w-[420px] bg-white h-full shadow-2xl flex flex-col z-50 border-l border-[#E5E0D8]"
        >
          {/* Header */}
          <div className="h-14 px-5 border-b border-[#E5E0D8] flex items-center justify-between bg-gradient-to-r from-gray-50 to-white shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300]">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-xs">Thread Discussion</h3>
                <p className="text-[10px] text-gray-400">{replies.length} repl{replies.length === 1 ? 'y' : 'ies'}</p>
              </div>
            </div>
            <button
              onClick={closeThread}
              className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" ref={scrollRef}>
            {loading ? (
              <div className="h-48 flex flex-col items-center justify-center gap-2 text-gray-400">
                <Loader2 className="w-6 h-6 text-[#993300] animate-spin" />
                <span className="text-xs">Loading thread replies...</span>
              </div>
            ) : (
              <>
                {/* Root Parent Message Card */}
                {rootMessage && (
                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E5E0D8] shadow-xs">
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#993300] to-[#CC4400] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        {rootMessage.sender?.username?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900">
                          {rootMessage.sender?.display_name || rootMessage.sender?.username || 'User'}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {formatDistanceToNow(new Date(rootMessage.created_at || Date.now()))} ago
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-800 leading-relaxed break-words whitespace-pre-wrap pl-9">
                      {rootMessage.content}
                    </p>
                  </div>
                )}

                <div className="relative flex items-center my-2">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="mx-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-white px-2">
                    Replies
                  </span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {/* Reply Messages Stream */}
                {replies.length === 0 ? (
                  <div className="py-8 text-center text-gray-400">
                    <p className="text-xs">No replies yet. Be the first to respond!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {replies.map((reply) => {
                      const isOwn = reply.sender_id === user?.id;
                      const senderName = reply.sender?.display_name || reply.sender?.username || 'User';

                      return (
                        <div key={reply.id} className="flex gap-2.5 items-start">
                          <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-xs mt-0.5">
                            {senderName.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0 bg-white border border-gray-100 rounded-2xl p-2.5 shadow-xs">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-xs font-bold text-gray-900 truncate">
                                {isOwn ? 'You' : senderName}
                              </span>
                              <span className="text-[10px] text-gray-400">
                                {formatDistanceToNow(new Date(reply.created_at || Date.now()))} ago
                              </span>
                            </div>
                            <p className="text-xs text-gray-800 leading-relaxed break-words whitespace-pre-wrap">
                              {reply.content}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Reply Input Form */}
          <form onSubmit={handleSend} className="p-3 border-t border-[#E5E0D8] bg-white">
            <div className="flex items-center gap-2 p-1.5 bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl focus-within:border-[#993300]">
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Reply to thread..."
                className="flex-1 bg-transparent px-2.5 py-1.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!content.trim() || sending}
                className="p-1.5 rounded-lg bg-[#993300] text-white hover:bg-[#7F2A00] disabled:opacity-30 transition-colors shrink-0"
              >
                {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </div>
          </form>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
