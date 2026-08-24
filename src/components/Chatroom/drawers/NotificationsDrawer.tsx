import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Trash2, CheckCircle2, Inbox, Loader2 } from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsDrawer() {
  const { notificationsDrawerOpen, setNotificationsDrawerOpen, setCurrentConversationId } = useAppStore();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (notificationsDrawerOpen) {
      loadNotifications();
    }
  }, [notificationsDrawerOpen]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications();
      setNotifications(data || []);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark notifications as read');
    }
  };

  const handleClearAll = async () => {
    try {
      await api.clearNotifications();
      setNotifications([]);
      toast.success('Notifications cleared');
    } catch {
      toast.error('Failed to clear notifications');
    }
  };

  const handleItemClick = async (notif: any) => {
    if (!notif.is_read) {
      try {
        await api.markNotificationRead(notif.id);
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
      } catch { /* silent */ }
    }

    if (notif.conversation_id || notif.reference_id) {
      setCurrentConversationId(notif.conversation_id || notif.reference_id);
      setNotificationsDrawerOpen(false);
    }
  };

  if (!notificationsDrawerOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setNotificationsDrawerOpen(false)}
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
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Notifications</h3>
                <p className="text-[11px] text-gray-500">
                  {notifications.filter(n => !n.is_read).length} unread
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleMarkAllRead}
                className="p-2 rounded-xl text-gray-400 hover:text-[#993300] hover:bg-[#993300]/10 transition-colors"
                title="Mark all as read"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleClearAll}
                className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Clear all notifications"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setNotificationsDrawerOpen(false)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar">
            {loading ? (
              <div className="h-64 flex flex-col items-center justify-center gap-2 text-gray-400">
                <Loader2 className="w-7 h-7 text-[#993300] animate-spin" />
                <span className="text-xs">Loading notifications...</span>
              </div>
            ) : notifications.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-gray-400">
                <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center mb-3 text-gray-300">
                  <Inbox className="w-7 h-7" />
                </div>
                <h4 className="font-semibold text-gray-700 text-sm mb-1">All Caught Up!</h4>
                <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                  You don't have any unread notifications. New mentions and alerts will show up here.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleItemClick(n)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    n.is_read
                      ? 'bg-white border-gray-100 hover:border-gray-200'
                      : 'bg-[#993300]/5 border-[#993300]/20 shadow-sm hover:bg-[#993300]/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        n.is_read ? 'bg-gray-100 text-gray-400' : 'bg-[#993300] text-white'
                      }`}
                    >
                      <Bell className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h4 className={`text-xs font-bold truncate ${n.is_read ? 'text-gray-700' : 'text-gray-900'}`}>
                          {n.title || 'Notification'}
                        </h4>
                        {!n.is_read && <span className="w-2 h-2 rounded-full bg-[#993300] shrink-0" />}
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed mb-1.5 break-words">
                        {n.body || n.content}
                      </p>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {formatDistanceToNow(new Date(n.created_at || Date.now()))} ago
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
