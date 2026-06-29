import { create } from 'zustand';
import type { ChatUser } from '@/types/chatroom';
import { chatGetMe, chatUpdateSettings } from '@/services/chat.service';
import { getMyProfile } from '@/services/auth.service';
import { socketService } from '@/utils/chatSocket';

/**
 * Chatroom Auth Store
 * 
 * This store bridges the task manager's auth (which stores token as 'accessToken')
 * with the chatroom's API/socket services. Login and register are handled by the
 * task manager's AuthProvider — this store only manages the chatroom user profile
 * (which has extended fields like avatar, status, theme etc.) and socket connection.
 */
interface ChatAuthState {
  user: ChatUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: ChatUser) => void;
}

export const useAuthStore = create<ChatAuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  checkAuth: async () => {
    try {
      // Read token from task manager's localStorage key
      const token = localStorage.getItem('accessToken');
      if (!token) {
        set({ isLoading: false });
        return;
      }
      const data = await chatGetMe();
      let chatUser = data.user;

      // Auto-fetch profile from task manager and sync to chatroom database
      try {
        const profileRes = await getMyProfile();
        const tmProfile = profileRes?.data?.data || profileRes?.data;
        if (tmProfile) {
          const tmFullName = [tmProfile.Firstname, tmProfile.lastname].filter(Boolean).join(' ');
          const tmUsername = tmProfile.username || '';
          
          const needsSync = 
            chatUser.display_name !== tmFullName ||
            chatUser.username !== tmUsername ||
            chatUser.email !== tmProfile.email;

          if (needsSync) {
            chatUser = await chatUpdateSettings({
              display_name: tmFullName || chatUser.display_name,
              username: tmUsername || chatUser.username,
              email: tmProfile.email || chatUser.email,
            });
          }
        }
      } catch (err) {
        console.error('Failed to sync profile with task manager:', err);
      }

      set({ user: chatUser, isAuthenticated: true, isLoading: false });
      socketService.connect(token);
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  logout: async () => {
    socketService.disconnect();
    set({ user: null, isAuthenticated: false });
  },

  setUser: (user) => set({ user }),
}));
