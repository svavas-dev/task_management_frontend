import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronLeft, Trash2, CheckCircle2, Inbox, Loader2 } from 'lucide-react';
import * as api from '@/services/chat.service';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await api.getNotifications();
      setNotifications(data);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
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

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch { /* silent */ }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-surface-950 flex flex-col animate-fade-in font-inter">
      <div className="h-16 px-8 border-b border-white/5 flex items-center justify-between bg-surface-950/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/messages')}
            className="p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-all"
          >
             <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="h-6 w-px bg-white/5 mx-2" />
          <div className="flex items-center gap-3">
             <Bell className="w-6 h-6 text-brand-500" />
             <h1 className="text-2xl font-black text-white tracking-tight">Notifications</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <button 
             onClick={handleMarkAllRead}
             className="px-4 py-2 rounded-xl text-xs font-bold text-surface-400 hover:text-white hover:bg-surface-800 transition-all flex items-center gap-2"
           >
              <CheckCircle2 className="w-4 h-4" />
              Mark all as read
           </button>
           <button 
             onClick={handleClearAll}
             className="px-4 py-2 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-all flex items-center gap-2"
           >
              <Trash2 className="w-4 h-4" />
              Clear all
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 lg:p-20 max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
          </div>
        ) : notifications.length > 0 ? (
          <div className="space-y-4">
             {notifications.map((n) => (
               <div 
                 key={n.id} 
                 onClick={() => !n.is_read && handleMarkAsRead(n.id)}
                 className={`group flex items-center justify-between p-6 rounded-2xl border transition-all cursor-pointer ${
                   n.is_read ? 'bg-surface-900/40 border-white/5' : 'bg-brand-500/5 border-brand-500/20 shadow-lg shadow-brand-500/5'
                 } hover:border-white/10`}
               >
                  <div className="flex items-center gap-5 min-w-0">
                     <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                       n.is_read ? 'bg-surface-800 text-surface-500' : 'bg-brand-500 text-white'
                     }`}>
                        <Bell className="w-6 h-6" />
                     </div>
                     <div className="min-w-0">
                        <p className="text-sm font-bold text-white mb-0.5">
                           {n.title}
                        </p>
                        <p className="text-xs text-surface-400 mb-1">{n.body}</p>
                        <p className="text-[10px] text-surface-500 font-bold uppercase tracking-widest">{formatDistanceToNow(new Date(n.created_at))} ago</p>
                     </div>
                  </div>
                  {!n.is_read && (
                    <div className="w-2.5 h-2.5 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                  )}
               </div>
             ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-40 py-20">
             <div className="w-24 h-24 bg-surface-900 rounded-3xl flex items-center justify-center mb-6">
                <Inbox className="w-12 h-12 text-surface-500" />
             </div>
             <h3 className="text-xl font-bold text-white mb-2">All caught up!</h3>
             <p className="text-sm text-surface-500 max-w-xs mx-auto">No new notifications. Check back later for mentions and activity.</p>
          </div>
        )}
      </div>
    </div>
  );
}
