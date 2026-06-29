import type { Message } from '@/types/chatroom';
import { format } from 'date-fns';
import { MessageCircle, Pencil, Trash2, SmilePlus, Check, CheckCheck, Clock } from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import { useState } from 'react';
import * as api from '@/services/chat.service';
import toast from 'react-hot-toast';
import PollMessage from './pollMessage';

interface Props {
  message: Message;
  isOwn: boolean;
}

export default function MessageItem({ message, isOwn }: Props) {
  const openThread = useAppStore((s) => s.openThread);
  const { updateMessage } = useAppStore();
  const user = useAuthStore((s) => s.user);
  const isCompact = user?.compact_mode;
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content || '');

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      await api.deleteMessage(message.id);
      updateMessage({ id: message.id, is_deleted: true, content: null });
      toast.success('Message deleted');
    } catch {
      toast.error('Failed to delete message');
    }
  };

  const handleEdit = async () => {
    if (!editContent.trim() || editContent === message.content) {
      setIsEditing(false);
      return;
    }
    try {
      const updated = await api.editMessage(message.id, editContent);
      updateMessage(updated);
      setIsEditing(false);
      toast.success('Message updated');
    } catch {
      toast.error('Failed to edit message');
    }
  };

  const handleReaction = async (emoji: string) => {
    try {
      const hasReaction = message.reactions?.some(r => r.emoji === emoji && r.user_id === user?.id);
      if (hasReaction) {
        await api.removeReaction(message.id, emoji);
      } else {
        await api.addReaction(message.id, emoji);
      }
      // Re-fetch or update local state (for simplicity, we assume socket will handle update)
    } catch {
      toast.error('Failed to update reaction');
    }
  };

  if (message.is_deleted) {
    return (
      <div className="px-4 py-2 group">
        <p className="text-sm text-surface-600 italic">This message was deleted</p>
      </div>
    );
  }

  if (message.type === 'system') {
    return (
      <div className="px-4 py-1.5 flex justify-center">
        <span className="text-xs text-surface-500 bg-surface-800/40 px-3 py-1 rounded-full">{message.content}</span>
      </div>
    );
  }

  const exactTime = format(new Date(message.created_at), 'h:mm a');
  const senderName = message.sender?.username || 'Unknown';
  const senderInitial = senderName.charAt(0).toUpperCase();

  const groupedReactions = (message.reactions || []).reduce<Record<string, number>>((acc, r) => {
    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className={`px-4 ${isCompact ? 'py-0.5' : 'py-1.5'} group hover:bg-surface-800/30 transition-colors ${message.type === 'announcement' ? 'border-l-2 border-amber-500/60 bg-amber-500/5' : ''}`}>
      <div className="flex gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 mt-0.5">
          {message.sender?.avatar_url ? <img src={message.sender.avatar_url} alt="" className="w-full h-full rounded-full object-cover" /> : senderInitial}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-sm text-surface-100">{senderName}</span>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-surface-600 font-medium">{exactTime}</span>
              {isOwn && user?.show_read_receipts && (
                <div className="flex items-center ml-0.5">
                  {(message as any).is_optimistic ? (
                    <Clock className="w-2.5 h-2.5 text-surface-600" />
                  ) : (message as any).read_by_user_ids?.length > 0 ? (
                    <CheckCheck className="w-3.5 h-3.5 text-brand-400" />
                  ) : (
                    <Check className="w-3.5 h-3.5 text-surface-600" />
                  )}
                </div>
              )}
            </div>
            {message.is_edited && <span className="text-xs text-surface-600">(edited)</span>}
            {message.type === 'announcement' && <span className="text-xs font-medium text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">📢 Announcement</span>}
          </div>
          
          {isEditing ? (
            <div className="mt-1 space-y-2">
              <textarea 
                value={editContent} 
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-surface-900 border border-brand-500/50 rounded-lg p-2 text-sm text-white focus:outline-none"
                rows={2}
                autoFocus
              />
              <div className="flex gap-2">
                <button onClick={handleEdit} className="px-3 py-1 bg-brand-600 text-white text-xs font-bold rounded-md hover:bg-brand-500 transition-all">Save</button>
                <button onClick={() => setIsEditing(false)} className="px-3 py-1 bg-surface-800 text-surface-400 text-xs font-bold rounded-md hover:bg-surface-700 transition-all">Cancel</button>
              </div>
            </div>
          ) : (
            <>
              {message.content && <p className="text-sm text-surface-200 mt-0.5 whitespace-pre-wrap break-words">{message.content}</p>}
              {message.type === 'poll' && message.poll && <PollMessage poll={message.poll} />}
            </>
          )}
          {Object.keys(groupedReactions).length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {Object.entries(groupedReactions).map(([emoji, count]) => (
                <button key={emoji} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-800/60 border border-surface-700/40 text-xs hover:bg-surface-700/60 transition-colors">
                  <span>{emoji}</span><span className="text-surface-400">{count}</span>
                </button>
              ))}
            </div>
          )}
          {message.thread_count > 0 && (
            <button onClick={() => openThread(message.id)} className="flex items-center gap-1.5 mt-1.5 text-xs text-brand-400 hover:text-brand-300 transition-colors">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{message.thread_count} {message.thread_count === 1 ? 'reply' : 'replies'}</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity ml-4 self-start pt-1">
          <button onClick={() => handleReaction('👍')} className="p-1.5 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all" title="React"><SmilePlus className="w-4 h-4" /></button>
          <button 
            onClick={() => openThread(message.id)} 
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all" 
            title="Reply in Thread"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest hidden md:inline">Reply</span>
          </button>
          {isOwn && (
            <>
              <button onClick={() => setIsEditing(true)} className="p-1.5 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-all" title="Edit"><Pencil className="w-4 h-4" /></button>
              <button onClick={handleDelete} className="p-1.5 rounded-lg text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition-all" title="Delete"><Trash2 className="w-4 h-4" /></button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
