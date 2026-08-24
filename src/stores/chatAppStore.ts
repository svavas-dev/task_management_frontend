import { create } from 'zustand';
import type { Channel, Group } from '@/types/chatroom';

interface AppState {
  // Current selections
  channels: Channel[];
  currentChannel: Channel | null;
  currentGroup: Group | null;
  currentConversationId: string | null;

  setChannels: (channels: Channel[]) => void;
  addChannel: (channel: Channel) => void;

  // UI state
  sidebarCollapsed: boolean;
  threadPanelOpen: boolean;
  threadMessageId: string | null;
  membersPanelOpen: boolean;
  pinnedDrawerOpen: boolean;
  notificationsDrawerOpen: boolean;
  searchModalOpen: boolean;
  activeImageModal: { url: string; filename?: string } | null;
  replyingToMessage: any | null;
  createChannelModalOpen: boolean;
  createGroupModalOpen: boolean;
  joinChannelModalOpen: boolean;
  friendSearchModalOpen: boolean;
  typingUsers: Map<string, Set<string>>;

  // Messages
  messages: any[];
  setMessages: (messages: any[]) => void;
  addMessage: (message: any) => void;
  updateMessage: (message: any) => void;

  // Actions
  setCurrentChannel: (channel: Channel | null) => void;
  setCurrentGroup: (group: Group | null) => void;
  setCurrentConversationId: (id: string | null) => void;
  toggleSidebar: () => void;
  toggleMembersPanel: () => void;
  setPinnedDrawerOpen: (open: boolean) => void;
  setNotificationsDrawerOpen: (open: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;
  setActiveImageModal: (modal: { url: string; filename?: string } | null) => void;
  setReplyingToMessage: (message: any | null) => void;
  openThread: (messageId: string) => void;
  closeThread: () => void;
  setCreateChannelModalOpen: (open: boolean) => void;
  setCreateGroupModalOpen: (open: boolean) => void;
  setJoinChannelModalOpen: (open: boolean) => void;
  setFriendSearchModalOpen: (open: boolean) => void;
  addTypingUser: (conversationId: string, username: string) => void;
  removeTypingUser: (conversationId: string, username: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentChannel: null,
  currentGroup: null,
  currentConversationId: null,
  sidebarCollapsed: false,
  threadPanelOpen: false,
  threadMessageId: null,
  membersPanelOpen: false,
  pinnedDrawerOpen: false,
  notificationsDrawerOpen: false,
  searchModalOpen: false,
  activeImageModal: null,
  replyingToMessage: null,
  createChannelModalOpen: false,
  createGroupModalOpen: false,
  joinChannelModalOpen: false,
  friendSearchModalOpen: false,
  typingUsers: new Map(),
  messages: [],
  channels: [],

  setChannels: (channels) => set({ 
    channels: [...channels].sort((a, b) => a.name.localeCompare(b.name)) 
  }),
  addChannel: (channel) => set((s) => {
    if (s.channels.some(c => c.id === channel.id)) return s;
    const unsorted = [...s.channels, channel];
    return { channels: unsorted.sort((a, b) => a.name.localeCompare(b.name)) };
  }),
  setMessages: (messages) => set({ 
    messages: Array.from(new Map(messages.map(m => [m.id, m])).values()) 
  }),
  addMessage: (message) => set((s) => {
    // 1. Exact ID match check
    if (s.messages.some(m => m.id === message.id)) return s;

    // 2. Reconcile optimistic message: if there's a pending optimistic message from same sender in same conversation with matching content
    const optimisticIndex = s.messages.findIndex(
      m => (m.is_optimistic || String(m.id).startsWith('temp-')) &&
           m.conversation_id === message.conversation_id &&
           m.sender_id === message.sender_id &&
           m.content === message.content
    );

    if (optimisticIndex !== -1) {
      const updated = [...s.messages];
      updated[optimisticIndex] = message;
      return { messages: updated };
    }

    return { messages: [...s.messages, message] };
  }),
  updateMessage: (message) => set((s) => {
    const updatedMessages: any[] = [];
    let replaced = false;

    for (const m of s.messages) {
      const isMatch = m.id === message.id || (message.tempId && m.id === message.tempId);
      if (isMatch) {
        if (!replaced) {
          updatedMessages.push(message);
          replaced = true;
        }
        // Skip duplicate if already replaced
      } else {
        updatedMessages.push(m);
      }
    }

    return { messages: updatedMessages };
  }),

  setCurrentChannel: (channel) => set({ 
    currentChannel: channel, 
    currentGroup: null, 
    currentConversationId: null,
    messages: [] 
  }),
  setCurrentGroup: (group) => set({
    currentGroup: group,
    currentConversationId: group?.conversation_id || null,
    messages: []
  }),
  setCurrentConversationId: (id) => set({ currentConversationId: id, messages: [] }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  toggleMembersPanel: () => set((s) => ({ membersPanelOpen: !s.membersPanelOpen })),
  setPinnedDrawerOpen: (open) => set({ pinnedDrawerOpen: open }),
  setNotificationsDrawerOpen: (open) => set({ notificationsDrawerOpen: open }),
  setSearchModalOpen: (open) => set({ searchModalOpen: open }),
  setActiveImageModal: (modal) => set({ activeImageModal: modal }),
  setReplyingToMessage: (message) => set({ replyingToMessage: message }),
  openThread: (messageId) => set({ threadPanelOpen: true, threadMessageId: messageId }),
  closeThread: () => set({ threadPanelOpen: false, threadMessageId: null }),
  setCreateChannelModalOpen: (open) => set({ createChannelModalOpen: open }),
  setCreateGroupModalOpen: (open) => set({ createGroupModalOpen: open }),
  setJoinChannelModalOpen: (open) => set({ joinChannelModalOpen: open }),
  setFriendSearchModalOpen: (open) => set({ friendSearchModalOpen: open }),

  addTypingUser: (conversationId, username) => {
    const typingUsers = new Map(get().typingUsers);
    if (!typingUsers.has(conversationId)) {
      typingUsers.set(conversationId, new Set());
    }
    typingUsers.get(conversationId)!.add(username);
    set({ typingUsers });
  },

  removeTypingUser: (conversationId, username) => {
    const typingUsers = new Map(get().typingUsers);
    typingUsers.get(conversationId)?.delete(username);
    set({ typingUsers });
  },
}));
