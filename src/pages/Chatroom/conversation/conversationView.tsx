import { useEffect, useState, useRef } from 'react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import { socketService } from '@/utils/chatSocket';
import type { Message } from '@/types/chatroom';
import MessageItem from '@/pages/Chatroom/conversation/messageItem';
import MessageInput from '@/pages/Chatroom/conversation/messageInput';
import { useParams } from 'react-router-dom';
import { Loader2, Hash } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import toast from 'react-hot-toast';

export default function ConversationView() {
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const { groupId } = useParams();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { 
    currentConversationId, 
    currentGroup, 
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
    if (!groupId) return;
    if (currentGroup?.id !== groupId) {
      loadGroupDetails(groupId);
    }
  }, [groupId]);

  const loadGroupDetails = async (id: string) => {
    try {
      const group = await api.getGroup(id);
      setCurrentGroup(group);
      setCurrentConversationId(group.conversation_id);
      
      // Also sync currentChannel if not set
      if (group.channel_id) {
        const channel = await api.getChannel(group.channel_id);
        useAppStore.getState().setCurrentChannel(channel);
      }
    } catch (err) {
      toast.error('Failed to load group details. Is the server running?');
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

  useEffect(() => {
    if (!currentConversationId) return;
    const unsubNew = socketService.onNewMessage((msg) => {
      if (msg.conversation_id === currentConversationId) {
        addMessage(msg);
        scrollToBottom();
        // Mark as read if active
        api.markAsRead(currentConversationId, msg.id).catch(() => {});
      }
    });
    const unsubEdit = socketService.onMessageEdited((msg) => {
      updateMessage(msg);
    });
    const unsubDel = socketService.onMessageDeleted(({ messageId }) => {
      updateMessage({ id: messageId, is_deleted: true, content: null });
    });
    return () => { unsubNew(); unsubEdit(); unsubDel(); };
  }, [currentConversationId]);

  const loadMessages = async (convId: string, pageCursor?: string) => {
    setLoading(true);
    try {
      const data = await api.getMessages(convId, pageCursor);
      if (pageCursor) { 
        setMessages([...data.messages, ...messages]); 
      } else { 
        setMessages(data.messages); 
        setTimeout(scrollToBottom, 50); 
        // Mark last message as read
        if (data.messages.length > 0) {
          api.markAsRead(convId, data.messages[data.messages.length - 1].id).catch(() => {});
        }
      }
      setHasMore(data.has_more);
      setCursor(data.cursor);
    } catch { /* silent */ } finally { setLoading(false); }
  };

  const loadMore = () => {
    if (!currentConversationId || !hasMore || loading || !cursor) return;
    loadMessages(currentConversationId, cursor);
  };

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (el && el.scrollTop < 100 && hasMore && !loading) {
      loadMore();
    }
  };

  const currentTyping = currentConversationId ? Array.from(typingUsers.get(currentConversationId) || []) : [];

  if (!currentConversationId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-surface-950/50">
        <div className="text-center animate-fade-in max-w-sm px-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-surface-900 border border-white/5 mb-6 shadow-2xl">
            <Hash className="w-10 h-10 text-brand-400" />
          </div>
          <h3 className="heading-xl mb-2">Welcome to #{currentGroup?.name || 'this group'}!</h3>
          <p className="text-main text-surface-500">This is the start of the #{currentGroup?.name} group. You're ready to start chatting!</p>
        </div>
      </div>
    );
  }

  // Group messages by date
  const groupedMessages: { date: Date; messages: Message[] }[] = [];
  messages.forEach((msg) => {
    const msgDate = new Date(msg.created_at);
    const lastGroup = groupedMessages[groupedMessages.length - 1];
    if (lastGroup && isSameDay(lastGroup.date, msgDate)) {
      lastGroup.messages.push(msg);
    } else {
      groupedMessages.push({ date: msgDate, messages: [msg] });
    }
  });

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-surface-950 relative">
      <div 
        ref={scrollContainerRef} 
        onScroll={handleScroll} 
        className="flex-1 overflow-y-auto custom-scrollbar"
      >
        {hasMore && (
          <div className="flex justify-center py-6">
            <button 
              onClick={loadMore} 
              disabled={loading} 
              className="px-4 py-2 rounded-full bg-surface-900 border border-white/5 text-xs font-bold text-surface-400 hover:text-white hover:bg-surface-800 transition-all flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : null} 
              LOAD OLDER MESSAGES
            </button>
          </div>
        )}

        <div className="flex flex-col">
          {groupedMessages.map((group) => (
            <div key={group.date.toISOString()}>
              {/* Date Divider */}
              <div className="relative flex items-center my-6 px-4">
                <div className="flex-1 h-px bg-white/5" />
                <span className="mx-4 text-[10px] font-black text-surface-500 uppercase tracking-widest bg-surface-950 px-2">
                  {isSameDay(group.date, new Date()) ? 'Today' : format(group.date, 'MMMM d, yyyy')}
                </span>
                <div className="flex-1 h-px bg-white/5" />
              </div>

              {group.messages.map((msg) => (
                <MessageItem key={msg.id} message={msg} isOwn={msg.sender_id === user?.id} />
              ))}
            </div>
          ))}
        </div>
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Typing Indicator Overlay */}
      <div className="absolute bottom-[68px] left-0 right-0 px-4 h-6 pointer-events-none">
        {currentTyping.length > 0 && (
          <div className="bg-surface-950/80 backdrop-blur-sm inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/5 animate-slide-up">
            <div className="flex gap-0.5">
               <div className="w-1 h-1 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
               <div className="w-1 h-1 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
               <div className="w-1 h-1 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
            <p className="text-[10px] text-surface-400 font-bold uppercase tracking-wider">
              <span className="text-surface-200">{currentTyping.join(', ')}</span>{' '}
              {currentTyping.length === 1 ? 'is' : 'are'} typing
            </p>
          </div>
        )}
      </div>

      <MessageInput conversationId={currentConversationId} />
    </div>
  );
}
