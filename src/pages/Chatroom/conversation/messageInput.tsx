import { useState, useRef, useEffect } from 'react';
import { socketService } from '@/utils/chatSocket';
import { Send, Paperclip, Smile } from 'lucide-react';
import toast from 'react-hot-toast';
import * as api from '@/services/chat.service';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import EmojiPicker, { Theme as EmojiTheme } from 'emoji-picker-react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileIcon, ImageIcon, Music, User, BarChart3, Plus } from 'lucide-react';
import { convertTextToEmoji } from '@/utils/emojiMap';
import PollModal from '@/components/Chatroom/modals/PollModal';

interface Props {
  conversationId: string;
}

export default function MessageInput({ conversationId }: Props) {
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isTypingRef = useRef(false);
  
  const { addMessage, updateMessage } = useAppStore();
  const user = useAuthStore((s) => s.user);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const emojiRef = useRef<HTMLDivElement>(null);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const [showPollModal, setShowPollModal] = useState(false);

  const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB
  const MAX_TOTAL_SIZE = 500 * 1024 * 1024; // 500MB

  // Handle click outside to close menus
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(event.target as Node)) {
        setShowEmoji(false);
      }
      if (attachMenuRef.current && !attachMenuRef.current.contains(event.target as Node)) {
        setShowAttachMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const onDrop = (acceptedFiles: File[]) => {
    let totalSize = files.reduce((sum, f) => sum + f.size, 0);
    const validFiles: File[] = [];

    for (const file of acceptedFiles) {
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name} exceeds 3MB limit`);
        continue;
      }
      if (totalSize + file.size > MAX_TOTAL_SIZE) {
        toast.error('Total attachments exceed 500MB limit');
        break;
      }
      validFiles.push(file);
      totalSize += file.size;
    }

    setFiles(prev => [...prev, ...validFiles]);
    setShowAttachMenu(false);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    noClick: true,
    noKeyboard: true
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let val = e.target.value;
    if (user?.convert_emoticons !== false) {
      val = convertTextToEmoji(val);
    }
    setContent(val);
    
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 150) + 'px';

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socketService.startTyping(conversationId);
    }
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socketService.stopTyping(conversationId);
    }, 2000);
  };

  const handleSubmit = async () => {
    const trimmed = content.trim();
    if ((!trimmed && files.length === 0) || sending) return;
    
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
       id: tempId,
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
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    try {
      let attachments: any[] = [];
      if (files.length > 0) {
        setSending(true);
        const uploadPromises = files.map(file => api.uploadFile(file));
        attachments = await Promise.all(uploadPromises);
      }

      const realMsg = await api.sendMessage(conversationId, { 
        content: trimmed,
        metadata: attachments.length > 0 ? { attachments } : null
      });
      // Update the optimistic message with the real one
      updateMessage({ ...realMsg, tempId }); 
      
      setFiles([]);
      isTypingRef.current = false;
      socketService.stopTyping(conversationId);
    } catch (error: any) {
      toast.error('Failed to send message');
      // Remove optimistic message on failure
      useAppStore.getState().setMessages(
        useAppStore.getState().messages.filter(m => m.id !== tempId)
      );
    } finally { 
      setSending(false);
      setShowEmoji(false);
    }
  };

  const toggleEmoji = () => {
    if (!showEmoji) setShowAttachMenu(false);
    setShowEmoji(!showEmoji);
  };

  const toggleAttachMenu = () => {
    if (!showAttachMenu) setShowEmoji(false);
    setShowAttachMenu(!showAttachMenu);
  };

  const handlePollSubmit = async (data: { question: string; options: string[]; allow_multiple: boolean }) => {
    try {
      setSending(true);
      await api.sendMessage(conversationId, {
        content: `📊 POLL: ${data.question}`,
        type: 'poll',
        metadata: { poll: data }
      });
      toast.success('Poll created successfully');
    } catch {
      toast.error('Failed to create poll');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  return (
    <div className="px-4 pb-4 pt-2 relative" {...getRootProps()}>
      <input {...getInputProps()} />
      
      <AnimatePresence>
        {isDragActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-brand-500/20 backdrop-blur-sm border-2 border-dashed border-brand-500 m-4 rounded-2xl flex items-center justify-center"
          >
            <div className="text-center">
              <Paperclip className="w-12 h-12 text-brand-400 mx-auto mb-2 animate-bounce" />
              <p className="text-white font-bold">Drop files to attach</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-surface-800/60 border border-surface-700/50 rounded-xl focus-within:border-brand-500/40 focus-within:ring-1 focus-within:ring-brand-500/20 transition-all relative">
        {/* Attachment Previews */}
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 p-3 border-b border-surface-700/30">
            {files.map((file, i) => (
              <div key={i} className="relative group/file bg-surface-900 rounded-lg p-2 flex items-center gap-2 border border-white/5 pr-8">
                {file.type.startsWith('image/') ? <ImageIcon className="w-4 h-4 text-brand-400" /> : <FileIcon className="w-4 h-4 text-brand-400" />}
                <span className="text-xs text-surface-200 truncate max-w-[100px]">{file.name}</span>
                <button 
                  onClick={() => removeFile(i)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-md text-surface-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover/file:opacity-100 transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea ref={textareaRef} value={content} onChange={handleChange} onKeyDown={handleKeyDown} placeholder="Send a message..." className="w-full px-4 py-3 bg-transparent text-surface-100 placeholder-surface-600 resize-none focus:outline-none text-sm" rows={1} />
        
        <div className="flex items-center justify-between px-3 pb-2">
          <div className="flex items-center gap-1">
            <div className="relative" ref={attachMenuRef}>
              <button 
                onClick={toggleAttachMenu}
                className={`p-1.5 rounded-lg transition-colors ${showAttachMenu ? 'text-brand-400 bg-brand-500/10' : 'text-surface-500 hover:text-surface-300 hover:bg-surface-700/50'}`} 
                title="Attach"
              >
                <Plus className={`w-4 h-4 transition-transform duration-300 ${showAttachMenu ? 'rotate-45' : ''}`} />
              </button>

              <AnimatePresence>
                {showAttachMenu && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                    className="absolute bottom-full left-0 mb-4 w-56 bg-surface-900 border border-white/5 rounded-2xl shadow-2xl overflow-hidden z-50 p-2"
                  >
                    {[
                      { icon: FileIcon, label: 'Document', color: 'text-indigo-400', bg: 'bg-indigo-500/10', accept: '*' },
                      { icon: ImageIcon, label: 'Photos & videos', color: 'text-blue-400', bg: 'bg-blue-500/10', accept: 'image/*,video/*' },
                      { icon: Music, label: 'Audio', color: 'text-orange-400', bg: 'bg-orange-500/10', accept: 'audio/*' },
                      { icon: User, label: 'Contact', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
                      { icon: BarChart3, label: 'Poll', color: 'text-amber-400', bg: 'bg-amber-500/10', action: () => setShowPollModal(true) },
                    ].map((item, idx) => (
                      <label 
                        key={idx} 
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-800 transition-all cursor-pointer group"
                        onClick={item.action}
                      >
                        <div className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium text-surface-200">{item.label}</span>
                        {item.accept && (
                          <input 
                            type="file" 
                            className="hidden" 
                            multiple 
                            accept={item.accept}
                            onChange={(e) => onDrop(Array.from(e.target.files || []))} 
                          />
                        )}
                      </label>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative" ref={emojiRef}>
              <button 
                onClick={toggleEmoji}
                className={`p-1.5 rounded-lg transition-colors ${showEmoji ? 'text-brand-400 bg-brand-500/10' : 'text-surface-500 hover:text-surface-300 hover:bg-surface-700/50'}`} 
                title="Emoji"
              >
                <Smile className="w-4 h-4" />
              </button>
              
              <AnimatePresence>
                {showEmoji && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute bottom-full left-0 mb-4 z-50 shadow-2xl"
                  >
                    <div className="bg-surface-900 border border-white/10 rounded-2xl overflow-hidden">
                      <EmojiPicker 
                        theme={EmojiTheme.DARK}
                        width={350}
                        height={450}
                        searchDisabled={false}
                        skinTonesDisabled={false}
                        onEmojiClick={(emojiData) => {
                          setContent(prev => prev + emojiData.emoji);
                          // setShowEmoji(false); // WhatsApp-like: don't close immediately
                        }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <button onClick={handleSubmit} disabled={(!content.trim() && files.length === 0) || sending} className="p-2 rounded-lg bg-brand-600 text-white hover:bg-brand-500 disabled:opacity-30 disabled:hover:bg-brand-600 transition-all">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      <PollModal 
        isOpen={showPollModal} 
        onClose={() => setShowPollModal(false)} 
        onSubmit={handlePollSubmit} 
      />
    </div>
  );
}
