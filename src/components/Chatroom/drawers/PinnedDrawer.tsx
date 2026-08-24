import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pin, X, Trash2, Hash, Loader2, PinOff } from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function PinnedDrawer() {
  const { pinnedDrawerOpen, setPinnedDrawerOpen, setCurrentConversationId } = useAppStore();
  const [pinnedMessages, setPinnedMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pinnedDrawerOpen) {
      loadPinned();
    }
  }, [pinnedDrawerOpen]);

  const loadPinned = async () => {
    setLoading(true);
    try {
      const data = await api.getPinnedMessages();
      setPinnedMessages(data || []);
    } catch {
      toast.error('Failed to load pinned messages');
    } finally {
      setLoading(false);
    }
  };

  const handleUnpin = async (messageId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.unpinMessage(messageId);
      setPinnedMessages(prev => prev.filter(m => m.message_id !== messageId));
      toast.success('Message unpinned');
    } catch {
      toast.error('Failed to unpin message');
    }
  };

  if (!pinnedDrawerOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setPinnedDrawerOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        />

        {/* Drawer Container */}
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-50 border-l border-gray-200"
        >
          {/* Header */}
          <div className="h-16 px-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300]">
                <Pin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Pinned Messages</h3>
                <p className="text-[11px] text-gray-500">{pinnedMessages.length} pinned item{pinnedMessages.length === 1 ? '' : 's'}</p>
              </div>
            </div>
            <button
              onClick={() => setPinnedDrawerOpen(false)}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {loading ? (
              <div className="h-64 flex flex-col items-center justify-center gap-2 text-gray-400">
                <Loader2 className="w-7 h-7 text-[#993300] animate-spin" />
                <span className="text-xs">Loading pinned messages...</span>
              </div>
            ) : pinnedMessages.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-gray-400">
                <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center mb-3 text-gray-300">
                  <PinOff className="w-7 h-7" />
                </div>
                <h4 className="font-semibold text-gray-700 text-sm mb-1">No Pinned Messages</h4>
                <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                  Pin important announcements, links, or documents so anyone can access them quickly.
                </p>
              </div>
            ) : (
              pinnedMessages.map((pm) => {
                const sender = pm.message?.sender;
                const senderName = sender?.display_name || sender?.username || 'User';
                const initial = senderName.charAt(0).toUpperCase();

                return (
                  <div
                    key={pm.id || pm.message_id}
                    onClick={() => {
                      if (pm.conversation_id) {
                        setCurrentConversationId(pm.conversation_id);
                        setPinnedDrawerOpen(false);
                      }
                    }}
                    className="group relative bg-white border border-gray-100 rounded-2xl p-4 hover:border-[#993300]/30 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm">
                        {sender?.avatar_url ? (
                          <img src={sender.avatar_url} className="w-full h-full rounded-xl object-cover" alt="" />
                        ) : (
                          initial
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-gray-900 truncate">@{sender?.username || 'unknown'}</span>
                          <span className="text-[10px] text-gray-400 font-medium shrink-0">
                            {formatDistanceToNow(new Date(pm.created_at || Date.now()))} ago
                          </span>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed mb-3 break-words whitespace-pre-wrap">
                          {pm.message?.content || '(Attachment or media)'}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                          <div className="flex items-center gap-1 text-[11px] font-medium text-[#993300]">
                            <Hash className="w-3 h-3" />
                            <span className="truncate max-w-[180px]">{pm.conversation?.title || 'Channel'}</span>
                          </div>
                          <button
                            onClick={(e) => handleUnpin(pm.message_id, e)}
                            className="p-1 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Unpin message"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
