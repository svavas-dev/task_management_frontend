import { useEffect, useState, useRef } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import { socketService } from '@/utils/chatSocket';
import type { Message } from '@/types/chatroom';
import MessageItem from '@/pages/Chatroom/conversation/messageItem';
import MessageInput from '@/pages/Chatroom/conversation/messageInput';
import { useParams } from 'react-router-dom';
import { Loader2, Hash, MessageSquare, Lock, Megaphone } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import toast from 'react-hot-toast';

export default function ConversationView() {
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const { groupId, conversationId } = useParams();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { 
    currentConversationId, 
    currentGroup, 
    currentChannel,
    setCurrentGroup, 
    setCurrentConversationId, 
    typingUsers,
    messages,
    setMessages,
    addMessage,
    updateMessage
  } = useAppStore();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (conversationId) {
      setCurrentConversationId(conversationId);
      setCurrentGroup(null);
    } else if (groupId) {
      if (currentGroup?.id !== groupId) {
        loadGroupDetails(groupId);
      }
    }
  }, [groupId, conversationId]);

  const loadGroupDetails = async (id: string) => {
    try {
      const group = await api.getGroup(id);
      setCurrentGroup(group);
      setCurrentConversationId(group.conversation_id);
      
      if (group.channel_id) {
        const channel = await api.getChannel(group.channel_id);
        useAppStore.getState().setCurrentChannel(channel);
      }
    } catch {
      toast.error('Failed to load channel details.', { id: 'failed-group-details' });
    }
  };

  useEffect(() => {
    if (!currentConversationId) return;
    setCursor(null); 
    setHasMore(false);
    loadMessages(currentConversationId);

    // Join socket room
    socketService.joinConversation(currentConversationId);
    return () => {
      socketService.leaveConversation(currentConversationId);
    };
  }, [currentConversationId]);

  // Real-time WebSocket Listeners
  useEffect(() => {
    if (!currentConversationId) return;

    const unsubNew = socketService.onNewMessage((msg) => {
      if (msg.conversation_id === currentConversationId) {
        addMessage(msg);
        scrollToBottom();
        api.markAsRead(currentConversationId, msg.id).catch(() => {});
      }
    });

    const unsubEdit = socketService.onMessageEdited((msg) => {
      updateMessage(msg);
    });

    const unsubDel = socketService.onMessageDeleted(({ messageId }) => {
      updateMessage({ id: messageId, is_deleted: true, content: null });
    });

    const unsubReactionAdd = socketService.onReactionAdded(({ messageId, emoji, userId }) => {
      const target = messages.find(m => m.id === messageId);
      if (target) {
        const reactions = target.reactions || [];
        if (!reactions.some((r: any) => r.emoji === emoji && r.user_id === userId)) {
          updateMessage({ ...target, reactions: [...reactions, { emoji, user_id: userId }] });
        }
      }
    });

    const unsubReactionRem = socketService.onReactionRemoved(({ messageId, emoji, userId }) => {
      const target = messages.find(m => m.id === messageId);
      if (target && target.reactions) {
        const reactions = target.reactions.filter((r: any) => !(r.emoji === emoji && r.user_id === userId));
        updateMessage({ ...target, reactions });
      }
    });

    const unsubPin = socketService.onMessagePinned(({ messageId }) => {
      const target = messages.find(m => m.id === messageId);
      if (target) {
        updateMessage({ ...target, is_pinned: true });
      }
    });

    const unsubUnpin = socketService.onMessageUnpinned(({ messageId }) => {
      const target = messages.find(m => m.id === messageId);
      if (target) {
        updateMessage({ ...target, is_pinned: false });
      }
    });

    return () => { 
      unsubNew(); 
      unsubEdit(); 
      unsubDel(); 
      unsubReactionAdd(); 
      unsubReactionRem(); 
      unsubPin(); 
      unsubUnpin(); 
    };
  }, [currentConversationId, messages]);

  const loadMessages = async (convId: string, pageCursor?: string) => {
    setLoading(true);
    try {
      const data = await api.getMessages(convId, pageCursor);
      if (pageCursor) { 
        setMessages([...data.messages, ...messages]); 
      } else { 
        setMessages(data.messages); 
        setTimeout(scrollToBottom, 60); 
        if (data.messages.length > 0) {
          api.markAsRead(convId, data.messages[data.messages.length - 1].id).catch(() => {});
        }
      }
      setCursor(data.cursor || null);
      setHasMore(data.has_more || false);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (!cursor || loading || !currentConversationId) return;
    loadMessages(currentConversationId, cursor);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (e.currentTarget.scrollTop === 0 && hasMore && !loading) {
      loadMore();
    }
  };

  const currentTyping = Array.from(typingUsers.get(currentConversationId || '') || []);

  if (!currentConversationId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white">
        <div className="w-16 h-16 rounded-2xl bg-[#993300]/10 flex items-center justify-center text-[#993300] mb-4 shadow-sm">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-1">Select a Channel or Conversation</h3>
        <p className="text-xs text-gray-500 max-w-sm">
          Choose a channel from the left sidebar or start a direct message to collaborate with your team.
        </p>
      </div>
    );
  }

  // Deduplicate messages by ID before grouping
  const uniqueMessagesMap = new Map<string, Message>();
  messages.forEach((msg) => {
    if (msg.id) {
      uniqueMessagesMap.set(msg.id, msg);
    }
  });
  const uniqueMessages = Array.from(uniqueMessagesMap.values());

  const groupedMessages: { date: Date; messages: Message[] }[] = [];
  uniqueMessages.forEach((msg) => {
    const msgDate = new Date(msg.created_at || Date.now());
    const lastGroup = groupedMessages[groupedMessages.length - 1];
    if (lastGroup && isSameDay(lastGroup.date, msgDate)) {
      lastGroup.messages.push(msg);
    } else {
      groupedMessages.push({ date: msgDate, messages: [msg] });
    }
  });

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white relative">
      {/* ── Scrollable Message Stream ── */}
      <div 
        ref={scrollContainerRef} 
        onScroll={handleScroll} 
        className="flex-1 overflow-y-auto custom-scrollbar"
      >
        {/* Load older messages button */}
        {hasMore && (
          <div className="flex justify-center py-4">
            <button 
              onClick={loadMore} 
              disabled={loading} 
              className="px-4 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-600 transition-all flex items-center gap-2 shadow-xs"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#993300]" /> : null} 
              Load older messages
            </button>
          </div>
        )}

        {/* Empty State Banner when conversation has no messages */}
        {uniqueMessages.length === 0 && !loading && (
          <div className="p-8 max-w-lg mx-auto text-center flex flex-col items-center justify-center min-h-[50vh]">
            <div className="w-16 h-16 rounded-2xl bg-[#993300]/10 flex items-center justify-center text-[#993300] mb-4 shadow-sm">
              {currentGroup?.type === 'announcement' ? (
                <Megaphone className="w-8 h-8" />
              ) : currentGroup?.type === 'private' ? (
                <Lock className="w-8 h-8" />
              ) : (
                <Hash className="w-8 h-8" />
              )}
            </div>
            <h3 className="font-bold text-gray-900 text-base mb-1">
              Welcome to #{currentGroup?.name || currentChannel?.name || 'this channel'}!
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              This is the beginning of the #{currentGroup?.name || currentChannel?.name} channel. Send the first message to get the conversation going.
            </p>
          </div>
        )}

        {/* Grouped Messages Stream */}
        <div className="flex flex-col py-2">
          {groupedMessages.map((group) => (
            <div key={group.date.toISOString()}>
              {/* Date Divider */}
              <div className="relative flex items-center my-4 px-6">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="mx-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-white px-2">
                  {isSameDay(group.date, new Date()) ? 'Today' : format(group.date, 'MMMM d, yyyy')}
                </span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {group.messages.map((msg) => (
                <MessageItem key={msg.id} message={msg} isOwn={msg.sender_id === user?.id} />
              ))}
            </div>
          ))}
        </div>
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* ── Typing Indicator Overlay ── */}
      <div className="px-6 py-1 h-6 pointer-events-none">
        {currentTyping.length > 0 && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 border border-gray-200/60 shadow-xs animate-fade-in">
            <div className="flex gap-1">
               <div className="w-1.5 h-1.5 bg-[#993300] rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
               <div className="w-1.5 h-1.5 bg-[#993300] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
               <div className="w-1.5 h-1.5 bg-[#993300] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
            </div>
            <p className="text-[10px] text-gray-600 font-semibold">
              <span className="text-gray-900">{currentTyping.join(', ')}</span>{' '}
              {currentTyping.length === 1 ? 'is' : 'are'} typing...
            </p>
          </div>
        )}
      </div>

      {/* ── Composer ── */}
      <MessageInput conversationId={currentConversationId} />
    </div>
  );
}
