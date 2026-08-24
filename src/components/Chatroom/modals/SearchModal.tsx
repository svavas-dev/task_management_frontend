import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, MessageSquare, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';
import { formatDistanceToNow } from 'date-fns';

export default function SearchModal() {
  const { searchModalOpen, setSearchModalOpen, messages, currentChannel, currentGroup, setCurrentConversationId } = useAppStore();
  const [query, setQuery] = useState('');

  if (!searchModalOpen) return null;

  const filteredMessages = query.trim().length > 0
    ? messages.filter((m) =>
        m.content?.toLowerCase().includes(query.toLowerCase()) ||
        m.sender?.username?.toLowerCase().includes(query.toLowerCase()) ||
        m.sender?.display_name?.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSearchModalOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: -20 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col z-50 max-h-[75vh]"
        >
          {/* Search Header */}
          <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-gray-50/70">
            <Search className="w-5 h-5 text-[#993300] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search messages in #${currentGroup?.name || currentChannel?.name || 'chat'}...`}
              className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none font-medium"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200/60"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => setSearchModalOpen(false)}
              className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-200/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar">
            {query.trim().length === 0 ? (
              <div className="h-48 flex flex-col items-center justify-center text-center text-gray-400 p-6">
                <Search className="w-8 h-8 mb-2 text-gray-300" />
                <p className="text-xs">Type a keyword, user name, or message phrase to find messages.</p>
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="h-48 flex flex-col items-center justify-center text-center text-gray-400 p-6">
                <MessageSquare className="w-8 h-8 mb-2 text-gray-300" />
                <p className="text-xs font-semibold text-gray-600 mb-1">No matches found</p>
                <p className="text-[11px] text-gray-400">Try searching with a different term or keyword.</p>
              </div>
            ) : (
              filteredMessages.map((msg) => {
                const senderName = msg.sender?.display_name || msg.sender?.username || 'User';
                const initial = senderName.charAt(0).toUpperCase();

                return (
                  <div
                    key={msg.id}
                    onClick={() => {
                      if (msg.conversation_id) {
                        setCurrentConversationId(msg.conversation_id);
                      }
                      setSearchModalOpen(false);
                    }}
                    className="p-3.5 rounded-2xl bg-white border border-gray-100 hover:border-[#993300]/30 hover:bg-[#993300]/5 transition-all cursor-pointer group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        {msg.sender?.avatar_url ? (
                          <img src={msg.sender.avatar_url} className="w-full h-full rounded-xl object-cover" alt="" />
                        ) : (
                          initial
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-gray-900 truncate">@{msg.sender?.username || 'user'}</span>
                          <span className="text-[10px] text-gray-400">
                            {formatDistanceToNow(new Date(msg.created_at || Date.now()))} ago
                          </span>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed break-words line-clamp-2">
                          {msg.content}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#993300] shrink-0 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
