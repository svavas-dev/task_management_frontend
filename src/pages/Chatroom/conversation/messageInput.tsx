import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile, BarChart2, X, Loader2, FileText, Image as ImageIcon } from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import { socketService } from '@/utils/chatSocket';
import toast from 'react-hot-toast';
import EmojiPickerPopover from '@/components/Chatroom/modals/EmojiPickerPopover';
import PollModal from '@/components/Chatroom/modals/PollModal';

interface Props {
  conversationId: string;
}

export default function MessageInput({ conversationId }: Props) {
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);
  
  const { addMessage, updateMessage, currentGroup, currentChannel } = useAppStore();
  const user = useAuthStore((s) => s.user);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) {
        setShowEmoji(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    
    // Auto-resize textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }

    // Typing indicator
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socketService.startTyping(conversationId);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socketService.stopTyping(conversationId);
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selected = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...selected]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSelectEmoji = (emoji: string) => {
    setContent((prev) => prev + emoji);
    setShowEmoji(false);
    textareaRef.current?.focus();
  };

  const handleSubmit = async () => {
    const trimmed = content.trim();
    if ((!trimmed && files.length === 0) || sending) return;
    
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
       id: tempId,
       tempId: tempId,
       conversation_id: conversationId,
       sender_id: user?.id,
       sender: user,
       content: trimmed,
       type: files.length > 0 ? 'media' : 'standard',
       created_at: new Date().toISOString(),
       is_optimistic: true,
       read_by_user_ids: [],
       attachments: files.map(f => ({
         id: `temp-att-${Math.random()}`,
         filename: f.name,
         url: URL.createObjectURL(f),
         mime_type: f.type,
         size: f.size
       }))
    };

    addMessage(optimisticMsg);
    setSending(true);
    setContent('');
    const filesToUpload = [...files];
    setFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    try {
      let attachments: any[] = [];
      if (filesToUpload.length > 0) {
        const uploadPromises = filesToUpload.map(file => api.uploadFile(file));
        attachments = await Promise.all(uploadPromises);
      }

      const realMsg = await api.sendMessage(conversationId, { 
        content: trimmed,
        type: filesToUpload.length > 0 ? 'media' : 'standard',
        metadata: attachments.length > 0 ? { attachments } : null
      });

      updateMessage({ ...realMsg, tempId });
      isTypingRef.current = false;
      socketService.stopTyping(conversationId);
    } catch {
      toast.error('Failed to send message');
      useAppStore.getState().setMessages(
        useAppStore.getState().messages.filter(m => m.id !== tempId)
      );
    } finally { 
      setSending(false);
    }
  };

  const handlePollSubmit = async (data: { question: string; options: string[]; allow_multiple: boolean }) => {
    try {
      setSending(true);
      await api.sendMessage(conversationId, {
        content: `📊 POLL: ${data.question}`,
        type: 'poll',
        metadata: {
          poll: {
            question: data.question,
            options: data.options.map(text => ({ text })),
            allow_multiple: data.allow_multiple
          }
        }
      });
      setShowPollModal(false);
      toast.success('Poll created');
    } catch {
      toast.error('Failed to create poll');
    } finally {
      setSending(false);
    }
  };

  const placeholderText = currentGroup?.name 
    ? `Message #${currentGroup.name}...` 
    : currentChannel?.name 
    ? `Message in ${currentChannel.name}...` 
    : 'Type a message...';

  return (
    <div className="p-4 bg-white border-t border-[#E5E0D8] shrink-0">
      <div className="relative flex flex-col bg-[#FAF8F5] border border-[#E5E0D8] focus-within:border-[#993300] focus-within:ring-2 focus-within:ring-[#993300]/10 rounded-2xl shadow-sm transition-all">
        {/* Attachment Previews Bar */}
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 p-2.5 border-b border-[#E5E0D8] bg-white/60 rounded-t-2xl">
            {files.map((file, idx) => {
              const isImg = file.type.startsWith('image/');
              return (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-gray-200 text-xs shadow-xs"
                >
                  {isImg ? (
                    <ImageIcon className="w-3.5 h-3.5 text-[#993300]" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-gray-500" />
                  )}
                  <span className="truncate max-w-[140px] font-medium text-gray-700">{file.name}</span>
                  <button
                    onClick={() => removeFile(idx)}
                    className="p-0.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-red-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Input Textarea Area */}
        <div className="flex items-end gap-2 p-2 sm:p-2.5">
          {/* File Picker Button */}
          <input
            type="file"
            multiple
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 transition-colors shrink-0"
            title="Attach Files / Media"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Create Poll Button */}
          <button
            onClick={() => setShowPollModal(true)}
            className="p-2 rounded-xl text-gray-400 hover:text-[#993300] hover:bg-[#993300]/10 transition-colors shrink-0"
            title="Create a Poll"
          >
            <BarChart2 className="w-4 h-4" />
          </button>

          {/* Emoji Picker Button */}
          <div className="relative shrink-0" ref={emojiRef}>
            <button
              onClick={() => setShowEmoji(!showEmoji)}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 transition-colors"
              title="Insert Emoji"
            >
              <Smile className="w-4 h-4" />
            </button>
            {showEmoji && (
              <div className="absolute bottom-full left-0 mb-2 z-50">
                <EmojiPickerPopover
                  onSelectEmoji={handleSelectEmoji}
                  onClose={() => setShowEmoji(false)}
                />
              </div>
            )}
          </div>

          {/* Text Area */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholderText}
            rows={1}
            className="flex-1 bg-transparent border-0 resize-none text-xs sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none max-h-36 leading-relaxed py-1.5"
          />

          {/* Send Button */}
          <button
            onClick={handleSubmit}
            disabled={(!content.trim() && files.length === 0) || sending}
            className={`p-2 rounded-xl flex items-center justify-center transition-all shrink-0 ${
              content.trim() || files.length > 0
                ? 'bg-gradient-to-r from-[#993300] to-[#CC4400] text-white shadow-sm hover:shadow-md'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            title="Send Message"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Poll Creation Modal */}
      {showPollModal && (
        <PollModal
          isOpen={showPollModal}
          onClose={() => setShowPollModal(false)}
          onSubmit={handlePollSubmit}
        />
      )}
    </div>
  );
}
