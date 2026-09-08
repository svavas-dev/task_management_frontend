import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Pin, Plus, X, Paperclip, Trash2, ExternalLink 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import axios from 'axios';

interface NoticeBoardViewProps {
  event: {
    id: string;
    name?: string;
    guidelines?: any;
    [key: string]: any;
  };
  readOnly?: boolean;
}

export interface NoticeAttachment {
  name: string;
  url: string;
  size?: string;
  type?: string;
}

export interface EventNoticeItem {
  id: string;
  event_id: string;
  author_id?: string;
  author_name: string;
  author_role: string;
  title: string;
  content: string;
  category: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  color: 'yellow' | 'blue' | 'green' | 'pink' | 'purple' | 'amber';
  rotation: number;
  visibility: 'all' | 'mentors_only' | 'participants_only' | 'leaders_only';
  target_departments?: string[];
  attachments?: NoticeAttachment[];
  is_pinned: boolean;
  createdAt: string;
  updatedAt?: string;
}

const COLOR_THEMES: Record<string, { bg: string; text: string; border: string; badge: string; pinBg: string }> = {
  yellow: {
    bg: 'bg-[#FFF9C4]',
    text: 'text-[#4A3B00]',
    border: 'border-[#FFF176]',
    badge: 'bg-[#FFF176] text-[#4A3B00]',
    pinBg: 'bg-red-500',
  },
  blue: {
    bg: 'bg-[#E1F5FE]',
    text: 'text-[#01579B]',
    border: 'border-[#B3E5FC]',
    badge: 'bg-[#B3E5FC] text-[#01579B]',
    pinBg: 'bg-blue-600',
  },
  green: {
    bg: 'bg-[#E8F5E9]',
    text: 'text-[#1B5E20]',
    border: 'border-[#C8E6C9]',
    badge: 'bg-[#C8E6C9] text-[#1B5E20]',
    pinBg: 'bg-emerald-600',
  },
  pink: {
    bg: 'bg-[#FCE4EC]',
    text: 'text-[#880E4F]',
    border: 'border-[#F8BBD0]',
    badge: 'bg-[#F8BBD0] text-[#880E4F]',
    pinBg: 'bg-pink-600',
  },
  purple: {
    bg: 'bg-[#F3E5F5]',
    text: 'text-[#4A148C]',
    border: 'border-[#E1BEE7]',
    badge: 'bg-[#E1BEE7] text-[#4A148C]',
    pinBg: 'bg-purple-600',
  },
  amber: {
    bg: 'bg-[#FFF3E0]',
    text: 'text-[#E65100]',
    border: 'border-[#FFE0B2]',
    badge: 'bg-[#FFE0B2] text-[#E65100]',
    pinBg: 'bg-amber-600',
  },
};

const VISIBILITY_LABELS: Record<string, { label: string; style: string }> = {
  all: { label: 'Public to All', style: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  mentors_only: { label: 'Mentors Only', style: 'bg-blue-100 text-blue-900 border-blue-300' },
  participants_only: { label: 'Participants Only', style: 'bg-amber-100 text-amber-900 border-amber-300' },
  leaders_only: { label: 'Team Leaders Only', style: 'bg-purple-100 text-purple-900 border-purple-300' },
};

const GATEWAY_URL = (import.meta.env.VITE_API_BASE_URL || 'https://api.sthitih.com').replace(/\/+$/, '');
const EVENT_API_BASE_URL = `${GATEWAY_URL}/events-api`;

const noticeApiClient = axios.create({
  baseURL: EVENT_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

noticeApiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken') || sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const NoticeBoardView: React.FC<NoticeBoardViewProps> = ({ event, readOnly = false }) => {
  const [notices, setNotices] = useState<EventNoticeItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [selectedNotice, setSelectedNotice] = useState<EventNoticeItem | null>(null);

  // New Notice Modal State
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('Announcement');
  const [newPriority, setNewPriority] = useState<'low' | 'normal' | 'high' | 'urgent'>('normal');
  const [newColor, setNewColor] = useState<'yellow' | 'blue' | 'green' | 'pink' | 'purple' | 'amber'>('yellow');
  const [newVisibility, setNewVisibility] = useState<'all' | 'mentors_only' | 'participants_only' | 'leaders_only'>('all');
  const [newIsPinned, setNewIsPinned] = useState(false);
  const [newAttachmentName, setNewAttachmentName] = useState('');
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');
  const [attachmentsList, setAttachmentsList] = useState<NoticeAttachment[]>([]);
  const [isPosting, setIsPosting] = useState(false);

  // Fetch notices from backend
  const fetchNotices = async () => {
    if (!event?.id) return;
    setLoading(true);
    try {
      const res = await noticeApiClient.get(`/events/${event.id}/notices`);
      const list = res.data?.data || res.data || [];
      setNotices(list);
    } catch (err: any) {
      console.warn('Failed to load notices from API:', err);
      if (event.guidelines?.notices && Array.isArray(event.guidelines.notices)) {
        setNotices(event.guidelines.notices as any);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [event?.id]);

  const formatNoticeDate = (item: any) => {
    if (!item) return 'Recent';
    const raw = item.created_at || item.createdAt;
    if (!raw) return item.date || 'Recent';
    const d = new Date(raw);
    return isNaN(d.getTime()) ? (item.date || 'Recent') : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatNoticeTime = (item: any) => {
    if (!item) return '';
    const raw = item.created_at || item.createdAt;
    if (!raw) return '';
    const d = new Date(raw);
    return isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  useEffect(() => {
    if (!selectedNotice && !isCreateOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedNotice) setSelectedNotice(null);
        if (isCreateOpen) setIsCreateOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow || '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedNotice, isCreateOpen]);

  const handleAddAttachment = () => {
    if (!newAttachmentName.trim() || !newAttachmentUrl.trim()) {
      toast.error('Enter attachment name and valid URL / file link');
      return;
    }
    setAttachmentsList((prev) => [
      ...prev,
      {
        name: newAttachmentName.trim(),
        url: newAttachmentUrl.trim(),
      },
    ]);
    setNewAttachmentName('');
    setNewAttachmentUrl('');
  };

  const handleRemoveAttachment = (idx: number) => {
    setAttachmentsList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      toast.error('Please enter notice title and detailed content');
      return;
    }

    setIsPosting(true);
    try {
      const payload = {
        title: newTitle.trim(),
        content: newContent.trim(),
        category: newCategory,
        priority: newPriority,
        color: newColor,
        visibility: newVisibility,
        is_pinned: newIsPinned,
        attachments: attachmentsList,
      };

      const res = await noticeApiClient.post(`/events/${event.id}/notices`, payload);
      const createdNotice = res.data?.data || res.data;

      setNotices((prev) => [createdNotice, ...prev]);
      toast.success('📌 Notice successfully pinned to Notice Board!');
      setIsCreateOpen(false);

      setNewTitle('');
      setNewContent('');
      setNewCategory('Announcement');
      setNewPriority('normal');
      setNewColor('yellow');
      setNewVisibility('all');
      setNewIsPinned(false);
      setAttachmentsList([]);
    } catch (err: any) {
      console.error('Failed to pin notice:', err);
      toast.error(err.response?.data?.message || 'Failed to pin notice');
    } finally {
      setIsPosting(false);
    }
  };

  const handleDeleteNotice = async (noticeId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Are you sure you want to remove this notice from the board?')) return;

    try {
      await noticeApiClient.delete(`/events/${event.id}/notices/${noticeId}`);
      setNotices((prev) => prev.filter((n) => n.id !== noticeId));
      if (selectedNotice?.id === noticeId) {
        setSelectedNotice(null);
      }
      toast.success('Notice removed from board');
    } catch (err: any) {
      toast.error('Failed to remove notice');
    }
  };

  const handleTogglePin = async (notice: EventNoticeItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await noticeApiClient.put(`/events/${event.id}/notices/${notice.id}/pin`);
      const updated = res.data?.data || { ...notice, is_pinned: !notice.is_pinned };
      setNotices((prev) => prev.map((n) => (n.id === notice.id ? updated : n)));
      toast.success(updated.is_pinned ? 'Notice pinned to top' : 'Notice unpinned');
    } catch (err: any) {
      toast.error('Failed to toggle pin state');
    }
  };

  const filteredNotices = notices.filter((n) => {
    if (filterCategory === 'all') return true;
    if (filterCategory === 'pinned') return n.is_pinned;
    return n.category.toLowerCase() === filterCategory.toLowerCase();
  });

  return (
    <div className="w-full space-y-6 select-none animate-fadeIn">
      {/* ═══════════════ TOP NOTICE BOARD HEADER ═══════════════ */}
      <div className="bg-white border-2 border-[#D8CFBC] p-6 rounded-3xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full bg-[#E2ECE9] text-[#1B4332] border border-[#2D6A4F]/30 text-[10px] font-black uppercase tracking-wider">
              Communication Canvas
            </span>
            <span className="text-xs text-gray-400 font-bold">•</span>
            <span className="text-xs font-bold text-gray-500">{event.name || 'Hackathon Notice Board'}</span>
          </div>
          <h1 className="text-2xl font-black text-[#1B4332] tracking-tight">Official Notice Board</h1>
          <p className="text-xs text-[#5C615E] font-medium leading-relaxed max-w-2xl mt-0.5">
            Real-time official announcements, schedule updates, room allocations, and briefs synchronized directly with the Event Management system.
          </p>
        </div>

        {/* Action Button */}
        {!readOnly && (
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-6 py-3.5 bg-[#1B4332] hover:bg-[#123023] text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-emerald-300" />
            <span>Pin New Notice</span>
          </button>
        )}
      </div>

      {/* ═══════════════ CATEGORY FILTER TABS ═══════════════ */}
      <div className="flex flex-wrap items-center gap-2">
        {['all', 'pinned', 'Announcement', 'Schedule', 'Urgent Alert', 'Guidelines'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              filterCategory === cat
                ? 'bg-[#1B4332] text-white shadow-xs'
                : 'bg-white border border-[#D8CFBC] text-[#5C615E] hover:bg-[#FAF7F2] hover:text-[#1B4332]'
            }`}
          >
            {cat === 'all' ? `All Notices (${notices.length})` : cat === 'pinned' ? `Pinned 📌` : cat}
          </button>
        ))}
      </div>

      {/* ═══════════════ REALISTIC CORKBOARD CANVAS ═══════════════ */}
      <div 
        className="w-full min-h-[600px] rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl border-8 border-[#8B5A2B]"
        style={{
          backgroundColor: '#D9C8A9',
          backgroundImage: `
            radial-gradient(#B89E72 2px, transparent 2px),
            radial-gradient(#8C734B 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px, 12px 12px',
          boxShadow: 'inset 0 0 40px rgba(74, 43, 14, 0.45), 0 20px 30px -10px rgba(0,0,0,0.3)',
        }}
      >
        <div className="absolute inset-0 pointer-events-none rounded-2xl border-4 border-black/15 shadow-inner" />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-12 h-12 border-4 border-[#8B5A2B] border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-sm font-black text-[#5A3A1B] uppercase tracking-wider">
              Loading notices from board...
            </span>
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-center max-w-md mx-auto">
            <div className="w-16 h-16 rounded-full bg-white/80 border-2 border-[#8B5A2B]/40 flex items-center justify-center text-2xl mb-3 shadow-lg">
              📌
            </div>
            <h3 className="text-base font-black text-[#4A2E14] uppercase tracking-wider">The Notice Board is Empty</h3>
            <p className="text-xs text-[#5A3A1B] font-semibold mt-1 mb-5">
              {readOnly ? 'No announcements have been posted yet.' : 'Click the button below to attach your first official announcement or sticky memo to this board.'}
            </p>
            {!readOnly && (
              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="px-5 py-2.5 bg-[#4A2E14] hover:bg-[#2F1D0D] text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg cursor-pointer"
              >
                Pin First Announcement
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 relative z-10 items-start">
            {filteredNotices.map((notice) => {
              const theme = COLOR_THEMES[notice.color] || COLOR_THEMES.yellow;
              const vis = VISIBILITY_LABELS[notice.visibility] || VISIBILITY_LABELS.all;
              const rot = notice.rotation || 0;

              return (
                <motion.div
                  key={notice.id}
                  whileHover={{ scale: 1.04, y: -6, zIndex: 40 }}
                  transition={{ duration: 0.2 }}
                  style={{ transform: `rotate(${rot}deg)` }}
                  onClick={() => setSelectedNotice(notice)}
                  className={`relative p-5 sm:p-6 rounded-2xl border-2 ${theme.border} ${theme.bg} shadow-lg hover:shadow-2xl cursor-pointer transition-shadow flex flex-col justify-between min-h-[260px] group`}
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center drop-shadow-md">
                    <div className={`w-4 h-4 rounded-full ${theme.pinBg} border-2 border-black/30 shadow-inner flex items-center justify-center`}>
                      <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
                    </div>
                    <div className="w-1 h-2 bg-gradient-to-b from-gray-400 to-gray-800 shadow-xs" />
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 pt-1 mb-2.5">
                      <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border border-black/10 ${theme.badge}`}>
                        {notice.category}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {notice.is_pinned && (
                          <span className="text-[10px] font-black text-red-700 bg-red-100/80 px-1.5 py-0.2 rounded border border-red-300">
                            📌 PINNED
                          </span>
                        )}
                        <span className="text-[10px] font-bold text-gray-500">
                          {formatNoticeDate(notice)}
                        </span>
                      </div>
                    </div>

                    <h3 className={`text-sm sm:text-base font-black ${theme.text} tracking-tight leading-snug line-clamp-2 mb-2`}>
                      {notice.title}
                    </h3>

                    <p className="text-xs text-gray-800 font-medium leading-relaxed line-clamp-3 mb-4">
                      {notice.content}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-black/10 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                      <span className={`px-2 py-0.5 rounded border text-[9px] font-extrabold ${vis.style}`}>
                        {vis.label}
                      </span>

                      {notice.attachments && notice.attachments.length > 0 && (
                        <span className="text-gray-700 flex items-center gap-1 bg-white/70 px-2 py-0.5 rounded-md border border-gray-300 shadow-2xs font-black">
                          <Paperclip className="w-3 h-3 text-[#1B4332]" />
                          <span>{notice.attachments.length}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[10px] font-semibold text-gray-600 truncate">
                        By {notice.author_name || 'Event Management'}
                      </span>

                      {!readOnly && (
                        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => handleTogglePin(notice, e)}
                            className="p-1 rounded-lg hover:bg-black/10 text-gray-700 transition-colors"
                            title={notice.is_pinned ? 'Unpin Notice' : 'Pin Notice to Top'}
                          >
                            <Pin className={`w-3.5 h-3.5 ${notice.is_pinned ? 'fill-red-600 text-red-600' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteNotice(notice.id, e)}
                            className="p-1 rounded-lg hover:bg-red-500/20 text-red-700 transition-colors"
                            title="Remove notice"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ═══════════════ NOTICE DETAIL MODAL ═══════════════ */}
      {createPortal(
        <AnimatePresence>
          {selectedNotice && (
            <div 
              className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn"
              onClick={() => setSelectedNotice(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className={`max-w-2xl w-full rounded-3xl border-4 ${
                  COLOR_THEMES[selectedNotice.color]?.border || 'border-[#D8CFBC]'
                } ${
                  COLOR_THEMES[selectedNotice.color]?.bg || 'bg-white'
                } p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6 relative`}
              >
                <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
                  <div className={`w-5 h-5 rounded-full ${COLOR_THEMES[selectedNotice.color]?.pinBg || 'bg-red-500'} border-2 border-black/30 shadow-md`} />
                </div>

                <div className="flex items-start justify-between gap-4 pt-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="px-3 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-black/10 text-gray-900 border border-black/10">
                        {selectedNotice.category}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-extrabold border ${
                        VISIBILITY_LABELS[selectedNotice.visibility]?.style || ''
                      }`}>
                        {VISIBILITY_LABELS[selectedNotice.visibility]?.label}
                      </span>
                      {selectedNotice.is_pinned && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-red-100 text-red-800 border border-red-300">
                          📌 PINNED
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                      {selectedNotice.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedNotice(null)}
                    className="p-2 rounded-xl bg-black/10 hover:bg-black/20 text-gray-800 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-600 font-semibold border-y border-black/10 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#1B4332] text-white flex items-center justify-center font-black text-xs">
                      {(selectedNotice.author_name || 'EM')[0]}
                    </div>
                    <div>
                      <span className="font-black text-gray-900 block">{selectedNotice.author_name}</span>
                      <span className="text-[10px] text-gray-500 block">{selectedNotice.author_role}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block font-bold text-gray-700">
                      {formatNoticeDate(selectedNotice)}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {formatNoticeTime(selectedNotice)}
                    </span>
                  </div>
                </div>

                <div className="bg-white/80 p-5 sm:p-6 rounded-2xl border border-black/10 text-xs sm:text-sm text-gray-800 leading-relaxed font-medium whitespace-pre-wrap shadow-2xs">
                  {selectedNotice.content}
                </div>

                {selectedNotice.attachments && selectedNotice.attachments.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
                      <Paperclip className="w-4 h-4 text-[#1B4332]" />
                      <span>Attached Resources & Downloads ({selectedNotice.attachments.length})</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedNotice.attachments.map((file, idx) => (
                        <a
                          key={idx}
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3.5 bg-white rounded-2xl border border-black/10 hover:border-[#1B4332] hover:bg-[#FAF7F2] transition-all flex items-center justify-between gap-3 group shadow-2xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-[#E2ECE9] text-[#1B4332] flex items-center justify-center shrink-0">
                              <Paperclip className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-bold text-gray-900 group-hover:text-[#1B4332] truncate">
                              {file.name}
                            </span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#1B4332] shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className={`flex items-center ${readOnly ? 'justify-end' : 'justify-between'} pt-4 border-t border-black/10`}>
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => handleDeleteNotice(selectedNotice.id)}
                      className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-red-700 bg-red-100 hover:bg-red-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Notice</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedNotice(null)}
                    className="px-6 py-2.5 bg-[#1B4332] hover:bg-[#123023] text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* ═══════════════ POST NEW NOTICE MODAL ═══════════════ */}
      {createPortal(
        <AnimatePresence>
          {isCreateOpen && (
            <div 
              className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn"
              onClick={() => setIsCreateOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="max-w-2xl w-full bg-[#FFFDF9] rounded-3xl border-2 border-[#D8CFBC] p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6"
              >
                <div className="flex items-center justify-between border-b border-[#D8CFBC] pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs">
                      <Pin className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-[#1B4332] uppercase tracking-wider">
                        Pin Announcement to Notice Board
                      </h2>
                      <p className="text-[11px] text-gray-500 font-semibold">
                        Broadcasts will be published live to the selected stakeholder groups.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="p-2 text-gray-400 hover:text-gray-700 rounded-xl cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleCreateNotice} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-black text-[#1B4332] uppercase tracking-wider mb-1">
                      Notice Title *
                    </label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. Schedule for Preliminary Round 1 Pitching"
                      className="w-full px-4 py-3 rounded-2xl border border-[#B8A790]/50 bg-white text-xs sm:text-sm font-semibold text-gray-900 outline-none focus:border-[#2D6A4F] shadow-2xs"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-[#1B4332] uppercase tracking-wider mb-1">
                        Notice Category
                      </label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl border border-[#B8A790]/50 bg-white text-xs font-semibold text-gray-900 outline-none focus:border-[#2D6A4F] shadow-2xs cursor-pointer"
                      >
                        <option value="Announcement">Announcement</option>
                        <option value="Schedule">Schedule Update</option>
                        <option value="Urgent Alert">Urgent Alert</option>
                        <option value="Guidelines">Guidelines & Instructions</option>
                        <option value="Evaluation">Evaluation Criteria</option>
                        <option value="Venue">Venue & Logistics</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-[#1B4332] uppercase tracking-wider mb-1">
                        Urgency / Priority
                      </label>
                      <select
                        value={newPriority}
                        onChange={(e) => setNewPriority(e.target.value as any)}
                        className="w-full px-4 py-2.5 rounded-2xl border border-[#B8A790]/50 bg-white text-xs font-semibold text-gray-900 outline-none focus:border-[#2D6A4F] shadow-2xs cursor-pointer"
                      >
                        <option value="normal">Normal</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                        <option value="low">Low</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-[#1B4332] uppercase tracking-wider mb-1.5">
                      Sticky Note Pastel Color
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      {(['yellow', 'blue', 'green', 'pink', 'purple', 'amber'] as const).map((clr) => {
                        const t = COLOR_THEMES[clr];
                        return (
                          <button
                            key={clr}
                            type="button"
                            onClick={() => setNewColor(clr)}
                            className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                              t.border
                            } ${t.bg} ${newColor === clr ? 'ring-2 ring-[#1B4332] scale-105 shadow-xs' : 'opacity-80'}`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${t.pinBg}`} />
                            <span className={t.text}>{clr}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-[#1B4332] uppercase tracking-wider mb-1.5">
                      Audience Visibility (Who can see this notice?)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(['all', 'mentors_only', 'participants_only', 'leaders_only'] as const).map((vKey) => (
                        <button
                          key={vKey}
                          type="button"
                          onClick={() => setNewVisibility(vKey)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            newVisibility === vKey
                              ? 'border-[#1B4332] bg-[#E2ECE9] shadow-xs'
                              : 'border-[#D8CFBC] bg-white hover:bg-[#FAF7F2]'
                          }`}
                        >
                          <span className="block text-xs font-black text-gray-900">
                            {VISIBILITY_LABELS[vKey].label}
                          </span>
                          <span className="text-[10px] text-gray-500 font-medium">
                            {vKey === 'all' && 'Visible to all participants, mentors & leaders'}
                            {vKey === 'mentors_only' && 'Only faculty & industry mentors can see'}
                            {vKey === 'participants_only' && 'Only students & team members can see'}
                            {vKey === 'leaders_only' && 'Only designated Team Leaders can see'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-[#1B4332] uppercase tracking-wider mb-1.5">
                      Announcement Details / Text *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      placeholder="Write your announcement details, instructions, room allocations, or assessment updates here..."
                      className="w-full px-4 py-3 rounded-xl border border-[#D8CFBC] bg-white text-xs font-medium text-gray-900 focus:outline-none focus:border-[#1B4332] placeholder:text-gray-400 resize-none leading-relaxed"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#D8CFBC] space-y-3">
                    <label className="block text-xs font-black text-[#1B4332] uppercase tracking-wider">
                      Add Document / Resource Link
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newAttachmentName}
                        onChange={(e) => setNewAttachmentName(e.target.value)}
                        placeholder="Link Label (e.g. Schedule PDF, Rubric Doc)"
                        className="flex-1 px-3 py-2 rounded-xl border border-[#D8CFBC] bg-white text-xs font-medium focus:outline-none focus:border-[#1B4332]"
                      />
                      <input
                        type="url"
                        value={newAttachmentUrl}
                        onChange={(e) => setNewAttachmentUrl(e.target.value)}
                        placeholder="URL (https://...)"
                        className="flex-1 px-3 py-2 rounded-xl border border-[#D8CFBC] bg-white text-xs font-medium focus:outline-none focus:border-[#1B4332]"
                      />
                      <button
                        type="button"
                        onClick={handleAddAttachment}
                        className="px-4 py-2 bg-[#1B4332] text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-[#123023] cursor-pointer shrink-0"
                      >
                        Add Link
                      </button>
                    </div>

                    {attachmentsList.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {attachmentsList.map((att, idx) => (
                          <div
                            key={idx}
                            className="px-3 py-1 bg-white rounded-lg border border-gray-300 text-[11px] font-bold text-gray-800 flex items-center gap-2 shadow-2xs"
                          >
                            <Paperclip className="w-3 h-3 text-[#1B4332]" />
                            <span className="truncate max-w-[150px]">{att.name}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveAttachment(idx)}
                              className="text-gray-400 hover:text-red-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="pin_toggle_tm"
                      checked={newIsPinned}
                      onChange={(e) => setNewIsPinned(e.target.checked)}
                      className="w-4 h-4 rounded text-[#1B4332] focus:ring-[#2D6A4F] cursor-pointer"
                    />
                    <label htmlFor="pin_toggle_tm" className="text-xs font-black text-[#1B4332] cursor-pointer">
                      Pin this announcement to the top of the canvas
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#D8CFBC]">
                    <button
                      type="button"
                      onClick={() => setIsCreateOpen(false)}
                      className="px-5 py-2.5 rounded-xl border border-[#D8CFBC] text-gray-600 text-xs font-bold hover:bg-gray-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isPosting}
                      className="px-7 py-2.5 bg-[#1B4332] hover:bg-[#123023] text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Pin className="w-4 h-4 text-emerald-300" />
                      <span>{isPosting ? 'Pinning Notice...' : 'Pin Notice to Canvas'}</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default NoticeBoardView;
