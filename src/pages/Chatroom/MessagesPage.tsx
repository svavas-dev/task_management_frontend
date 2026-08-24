import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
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
import PinnedDrawer from '@/components/Chatroom/drawers/PinnedDrawer';
import NotificationsDrawer from '@/components/Chatroom/drawers/NotificationsDrawer';
import SearchModal from '@/components/Chatroom/modals/SearchModal';
import MediaViewerModal from '@/components/Chatroom/modals/MediaViewerModal';
import MentorInvitationModal from '@/pages/Chatroom/channel/mentorInvitationModal';
import { Loader2 } from 'lucide-react';

export default function MessagesPage() {
  const checkAuth = useAuthStore((s) => s.checkAuth);
  const { user, isLoading } = useAuthStore();
  const { addTypingUser, removeTypingUser } = useAppStore();
  const location = useLocation();

  const isSettings = 
    location.pathname.includes('/moderator-settings') ||
    location.pathname === '/messages/notifications' ||
    location.pathname === '/messages/pinned-messages';

  const [invitationNotification, setInvitationNotification] = useState<any | null>(null);

  // Initialize chatroom auth on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Check for pending mentor/advisor integration prompts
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
    const interval = setInterval(checkInvitations, 20000);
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
      <div className="h-screen w-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#993300] animate-spin" />
          <span className="text-xs font-semibold text-gray-500">Connecting to Chatroom...</span>
        </div>
      </div>
    );
  }

  const isHomeHub = location.pathname === '/messages' || location.pathname === '/messages/';
  const showSidebar = !isSettings && !isHomeHub;
  const showTopBar = !isSettings && !isHomeHub;

  return (
    <div className="chatroom-wrapper h-screen w-screen flex overflow-hidden bg-[#F9FAFB] text-gray-900 font-sans">
      {showSidebar && (
        <div className="h-full shrink-0 flex">
          <ChatSidebar />
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {showTopBar && <TopBar />}
        <div className="flex-1 flex min-h-0 relative bg-white">
          <Outlet />
        </div>
      </div>

      {/* Global Modals & Drawers */}
      <CreateChannelModal />
      <JoinChannelModal />
      <CreateGroupModal />
      <FriendSearchModal />
      <ThreadPanel />
      <PinnedDrawer />
      <NotificationsDrawer />
      <SearchModal />
      <MediaViewerModal />
      <MentorInvitationModal 
        notification={invitationNotification} 
        onClose={() => setInvitationNotification(null)} 
      />
    </div>
  );
}
