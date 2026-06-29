import { useEffect, useState } from 'react';
import { Outlet, useLocation, useParams } from 'react-router-dom';
import { useAuthStore } from '@/stores/chatAuthStore';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import { socketService } from '@/utils/chatSocket';
import ChatSidebar from '@/components/Chatroom/layout/sidebar';
import TopBar from '@/components/Chatroom/layout/topBar';
import CreateChannelModal from '@/pages/Chatroom/channel/createChannelModal';
import JoinChannelModal from '@/pages/Chatroom/channel/joinChannelModal';
import CreateGroupModal from '@/pages/Chatroom/group/createGroupModal';
import FriendSearchModal from '@/pages/Chatroom/friend/friendSearchModal';
import ThreadPanel from '@/pages/Chatroom/conversation/threadPanel';
import MentorInvitationModal from '@/pages/Chatroom/channel/mentorInvitationModal';
import { Loader2 } from 'lucide-react';

/**
 * MessagesPage — Top-level wrapper for the entire Chatroom feature.
 * 
 * This component:
 * 1. Initializes the chatroom auth (connects socket with task manager's token)
 * 2. Renders the chatroom's own layout (sidebar + topbar + content area)
 * 3. Renders global chatroom modals
 * 
 * It lives inside the task manager's <Layout> so the main sidebar is still visible.
 */
export default function MessagesPage() {
  const checkAuth = useAuthStore((s) => s.checkAuth);
  const { user, isLoading } = useAuthStore();
  const { addTypingUser, removeTypingUser } = useAppStore();
  const location = useLocation();
  const { channelId } = useParams();

  const isSettings = 
    location.pathname.includes('/moderator-settings') ||
    location.pathname === '/messages/notifications' ||
    location.pathname === '/messages/pinned-messages';

  const theme = user?.theme_preference || 'dark';

  const [invitationNotification, setInvitationNotification] = useState<any | null>(null);

  // Initialize chatroom auth on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Check for pending mentor/advisor integration prompts on mount and periodically
  useEffect(() => {
    if (!user) return;

    const checkInvitations = async () => {
      try {
        const notifications = await api.getNotifications();
        const pendingInvite = notifications.find(
          (n: any) => !n.is_read && n.reference_type === 'mentor_invitation'
        );
        if (pendingInvite) {
          setInvitationNotification(pendingInvite);
        }
      } catch (err) {
        console.error('Failed to query notifications for mentor check:', err);
      }
    };

    checkInvitations();
    const interval = setInterval(checkInvitations, 15000);
    return () => clearInterval(interval);
  }, [user]);

  // Set up socket listeners for typing and notifications
  useEffect(() => {
    if (!user) return;

    const unsubStart = socketService.onTypingStart(({ username, conversationId }) => addTypingUser(conversationId, username));
    const unsubStop = socketService.onTypingStop(({ userId, conversationId }) => removeTypingUser(conversationId, userId));
    const unsubMsg = socketService.onNewMessage((msg) => {
      if (user?.notification_sounds && msg.sender_id !== user.id) {
        new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3').play().catch(() => {});
      }
    });
    return () => { unsubStart(); unsubStop(); unsubMsg(); };
  }, [user, addTypingUser, removeTypingUser]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-surface-950">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className={`chatroom-wrapper h-screen w-screen flex overflow-hidden theme-${theme} bg-surface-950 text-white`}>
      {!isSettings && (
        <div className={`${channelId ? 'hidden md:flex' : 'flex'} h-full shrink-0`}>
          <ChatSidebar />
        </div>
      )}
      <div className={`flex-1 flex flex-col min-w-0 ${!channelId && !isSettings ? 'hidden md:flex' : 'flex'}`}>
        {!isSettings && <TopBar />}
        <div className="flex-1 flex min-h-0 relative">
          <Outlet />
        </div>
      </div>
      <CreateChannelModal />
      <JoinChannelModal />
      <CreateGroupModal />
      <FriendSearchModal />
      <ThreadPanel />
      <MentorInvitationModal 
        notification={invitationNotification} 
        onClose={() => setInvitationNotification(null)} 
      />
    </div>
  );
}
