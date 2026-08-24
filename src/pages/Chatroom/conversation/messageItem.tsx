import { useState, useRef, useEffect } from 'react';
import type { Message } from '@/types/chatroom';
import { format } from 'date-fns';
import { 
  MessageCircle, 
  Pencil, 
  Trash2, 
  SmilePlus, 
  Check, 
  CheckCheck, 
  Clock, 
  Pin, 
  PinOff,
  Copy, 
  FileText, 
  Download, 
  ExternalLink
} from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import toast from 'react-hot-toast';
import PollMessage from './pollMessage';
import EmojiPickerPopover from '@/components/Chatroom/modals/EmojiPickerPopover';

interface Props {
  message: Message;
  isOwn: boolean;
}

export default function MessageItem({ message, isOwn }: Props) {
  const { openThread, updateMessage, setActiveImageModal } = useAppStore();
  const user = useAuthStore((s) => s.user);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content || '');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [copied, setCopied] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      await api.deleteMessage(message.id);
      updateMessage({ ...message, is_deleted: true, content: null });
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
        // Optimistically update reactions
        const updated = (message.reactions || []).filter(r => !(r.emoji === emoji && r.user_id === user?.id));
        updateMessage({ ...message, reactions: updated });
      } else {
        await api.addReaction(message.id, emoji);
        // Optimistically add reaction
        const updated = [...(message.reactions || []), { emoji, user_id: user?.id || '' }];
        updateMessage({ ...message, reactions: updated });
      }
    } catch {
      toast.error('Failed to update reaction');
    }
  };

  const handleTogglePin = async () => {
    try {
      const isPinned = (message as any).is_pinned;
      if (isPinned) {
        await api.unpinMessage(message.id);
        updateMessage({ ...message, is_pinned: false });
        toast.success('Message unpinned');
      } else {
        await api.pinMessage(message.id);
        updateMessage({ ...message, is_pinned: true });
        toast.success('Message pinned to channel');
      }
    } catch {
      toast.error('Failed to update pin status');
    }
  };

  const handleCopyText = () => {
    if (!message.content) return;
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  if (message.is_deleted) {
    return (
      <div className="px-5 py-2">
        <p className="text-xs text-gray-400 italic">This message was deleted</p>
      </div>
    );
  }

  if (message.type === 'system') {
    return (
      <div className="px-5 py-2 flex justify-center">
        <span className="text-[11px] text-gray-500 bg-gray-100 border border-gray-200/80 px-3 py-1 rounded-full font-medium shadow-xs">
          {message.content}
        </span>
      </div>
    );
  }

  const exactTime = format(new Date(message.created_at || Date.now()), 'h:mm a');
  const senderName = message.sender?.display_name || message.sender?.username || 'User';
  const senderInitial = senderName.charAt(0).toUpperCase();

  const groupedReactions = (message.reactions || []).reduce<Record<string, { count: number; hasReacted: boolean }>>((acc, r) => {
    if (!acc[r.emoji]) {
      acc[r.emoji] = { count: 0, hasReacted: false };
    }
    acc[r.emoji].count += 1;
    if (r.user_id === user?.id) {
      acc[r.emoji].hasReacted = true;
    }
    return acc;
  }, {});

  // Extract attachments from message or metadata
  const attachments: any[] = (message as any).attachments || message.metadata?.attachments || [];
  const isPinned = (message as any).is_pinned;

  return (
    <div className={`relative px-5 py-2.5 group hover:bg-[#FAF8F5] transition-colors ${
      isPinned ? 'bg-amber-50/40 border-l-2 border-amber-500' : ''
    } ${
      message.type === 'announcement' ? 'bg-[#993300]/5 border-l-2 border-[#993300]' : ''
    }`}>
      {/* ── Hover Action Toolbar (Positioned Top-Right) ── */}
      <div className="absolute right-4 -top-3.5 hidden group-hover:flex items-center gap-0.5 bg-white border border-gray-200 rounded-xl shadow-md p-0.5 z-20">
        {/* Quick Emojis */}
        {['👍', '❤️', '🔥', '🎉'].map((emo) => (
          <button
            key={emo}
            onClick={() => handleReaction(emo)}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-sm transition-transform hover:scale-110"
            title={`React with ${emo}`}
          >
            {emo}
          </button>
        ))}

        {/* Emoji Picker Button */}
        <div className="relative" ref={emojiPickerRef}>
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            title="More Reactions"
          >
            <SmilePlus className="w-3.5 h-3.5" />
          </button>
          {showEmojiPicker && (
            <div className="absolute right-0 top-full mt-1 z-50">
              <EmojiPickerPopover
                onSelectEmoji={(emoji) => {
                  handleReaction(emoji);
                  setShowEmojiPicker(false);
                }}
                onClose={() => setShowEmojiPicker(false)}
              />
            </div>
          )}
        </div>

        {/* Reply in Thread */}
        <button
          onClick={() => openThread(message.id)}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-[#993300] hover:bg-[#993300]/10 transition-colors"
          title="Reply in Thread"
        >
          <MessageCircle className="w-3.5 h-3.5" />
        </button>

        {/* Copy Message */}
        <button
          onClick={handleCopyText}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          title="Copy Text"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
        </button>

        {/* Pin Message */}
        <button
          onClick={handleTogglePin}
          className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${
            isPinned 
              ? 'text-amber-600 hover:bg-amber-50' 
              : 'text-gray-400 hover:text-amber-600 hover:bg-amber-50'
          }`}
          title={isPinned ? 'Unpin message' : 'Pin message'}
        >
          {isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
        </button>

        {/* Edit (Own message) */}
        {isOwn && (
          <button
            onClick={() => setIsEditing(true)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            title="Edit"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Delete (Own message or admin) */}
        {isOwn && (
          <button
            onClick={handleDelete}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* ── Message Layout ── */}
      <div className="flex gap-3 items-start">
        {/* Avatar */}
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm overflow-hidden mt-0.5">
          {message.sender?.avatar_url ? (
            <img src={message.sender.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            senderInitial
          )}
        </div>

        {/* Content Column */}
        <div className="flex-1 min-w-0">
          {/* Header Row */}
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <span className="font-bold text-xs text-gray-900 leading-none">{senderName}</span>
            <span className="text-[10px] text-gray-400 font-medium leading-none">{exactTime}</span>

            {/* Read status indicator for own messages */}
            {isOwn && (
              <div className="flex items-center text-gray-400">
                {(message as any).is_optimistic ? (
                  <Clock className="w-3 h-3 text-gray-400" />
                ) : (message as any).read_by_user_ids?.length > 0 ? (
                  <CheckCheck className="w-3.5 h-3.5 text-[#993300]" />
                ) : (
                  <Check className="w-3.5 h-3.5 text-gray-400" />
                )}
              </div>
            )}

            {message.is_edited && (
              <span className="text-[10px] text-gray-400 italic leading-none">(edited)</span>
            )}

            {isPinned && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-semibold">
                <Pin className="w-2.5 h-2.5" /> Pinned
              </span>
            )}

            {message.type === 'announcement' && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#993300]/10 text-[#993300] text-[10px] font-bold">
                📢 Announcement
              </span>
            )}
          </div>

          {/* Edit Box vs Message Body */}
          {isEditing ? (
            <div className="mt-1.5 space-y-2 max-w-xl">
              <textarea 
                value={editContent} 
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-white border border-[#993300] rounded-xl p-2.5 text-xs text-gray-900 focus:outline-none shadow-sm"
                rows={2}
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleEdit}
                  className="px-3 py-1 bg-[#993300] text-white text-xs font-bold rounded-lg hover:bg-[#7F2A00] transition-colors"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Text Content */}
              {message.content && (
                <p className="text-xs text-gray-800 leading-relaxed break-words whitespace-pre-wrap font-normal">
                  {message.content}
                </p>
              )}

              {/* Poll Message View */}
              {message.type === 'poll' && message.poll && (
                <PollMessage poll={message.poll} />
              )}

              {/* Attachments (Images, PDFs, Documents) */}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {attachments.map((att, idx) => {
                    const isImg = att.mime_type?.startsWith('image/') || att.url?.match(/\.(jpeg|jpg|png|gif|webp)$/i);

                    if (isImg) {
                      return (
                        <div
                          key={idx}
                          onClick={() => setActiveImageModal({ url: att.url, filename: att.filename })}
                          className="relative rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 hover:shadow-md transition-all cursor-pointer max-w-xs group/img"
                        >
                          <img
                            src={att.url}
                            alt={att.filename || 'Attachment'}
                            className="max-h-48 w-auto object-cover select-none"
                          />
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                            <ExternalLink className="w-4 h-4" /> View Full
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-gray-200 shadow-xs max-w-sm"
                      >
                        <div className="w-9 h-9 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300] shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-800 truncate">{att.filename || 'Document'}</p>
                          <p className="text-[10px] text-gray-400">
                            {att.size ? `${(att.size / 1024).toFixed(1)} KB` : 'File Attachment'}
                          </p>
                        </div>
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noreferrer"
                          download={att.filename}
                          className="p-2 rounded-xl text-gray-500 hover:text-[#993300] hover:bg-[#993300]/10 transition-colors"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Reactions Bar ── */}
          {Object.keys(groupedReactions).length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {Object.entries(groupedReactions).map(([emoji, data]) => (
                <button
                  key={emoji}
                  onClick={() => handleReaction(emoji)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-all ${
                    data.hasReacted
                      ? 'bg-[#993300]/15 border border-[#993300]/30 text-[#993300] font-bold shadow-xs'
                      : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm">{emoji}</span>
                  <span className="text-[11px]">{data.count}</span>
                </button>
              ))}
            </div>
          )}

          {/* ── Thread Replies Preview Bar ── */}
          {message.thread_count > 0 && (
            <button
              onClick={() => openThread(message.id)}
              className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-xl bg-[#993300]/10 text-[#993300] hover:bg-[#993300] hover:text-white transition-colors text-xs font-bold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{message.thread_count} {message.thread_count === 1 ? 'reply' : 'replies'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
