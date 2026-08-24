// @/services/chat.service.ts
import { chatClient } from "./chatclient";
import type {
  ChatApiResponse as ApiResponse,
  ChatUser as User,
  Channel,
  Group,
  Message,
  PaginatedMessages,
  ChannelMember,
  ChatSession as Session,
  ChannelRole,
} from "@/types/chatroom";

// ==============================
// AUTH APIs
// ==============================

export const chatGetMe = async (): Promise<{ user: User }> => {
  const res = await chatClient.get<ApiResponse<{ user: User }>>("/auth/me");
  return res.data.data!;
};

export const chatToggle2FA = async (enabled: boolean): Promise<void> => {
  await chatClient.post("/auth/settings/2fa", { enabled });
};

export const chatGetSessions = async (): Promise<Session[]> => {
  const res = await chatClient.get<ApiResponse<{ sessions: Session[] }>>("/auth/sessions");
  return res.data.data!.sessions;
};

export const chatUpdateSettings = async (data: Partial<User>): Promise<User> => {
  const res = await chatClient.patch<ApiResponse<{ user: User }>>("/auth/settings", data);
  return res.data.data!.user;
};

export const chatRevokeSession = async (sessionId: string): Promise<void> => {
  await chatClient.delete(`/auth/sessions/${sessionId}`);
};

export const chatRequestPasswordReset = async (email: string): Promise<void> => {
  await chatClient.post("/auth/password/reset-request", { email });
};

export const chatResetPassword = async (email: string, otp: string, password: string): Promise<void> => {
  await chatClient.post("/auth/password/reset", { email, otp, password });
};

// ==============================
// CHANNEL (Workspace) APIs
// ==============================

export const getChannels = async (): Promise<Channel[]> => {
  const res = await chatClient.get<ApiResponse<{ workspaces: Channel[] }>>("/workspaces");
  return res.data.data!.workspaces;
};

export const getChannel = async (id: string): Promise<Channel> => {
  const res = await chatClient.get<ApiResponse<{ workspace: Channel }>>(`/workspaces/${id}`);
  return res.data.data!.workspace;
};

export const createChannel = async (data: { name: string; description?: string }): Promise<Channel> => {
  const res = await chatClient.post<ApiResponse<{ workspace: Channel }>>("/workspaces", data);
  return res.data.data!.workspace;
};

export const joinChannel = async (inviteCode: string): Promise<Channel> => {
  const res = await chatClient.post<ApiResponse<{ workspace: Channel }>>("/workspaces/join", { invite_code: inviteCode });
  return res.data.data!.workspace;
};

export const updateChannel = async (channelId: string, data: { name?: string; description?: string }): Promise<Channel> => {
  const res = await chatClient.patch<ApiResponse<{ workspace: Channel }>>(`/workspaces/${channelId}`, data);
  return res.data.data!.workspace;
};

export const deleteChannel = async (channelId: string): Promise<void> => {
  await chatClient.delete(`/workspaces/${channelId}`);
};

export const getChannelMembers = async (channelId: string): Promise<ChannelMember[]> => {
  const res = await chatClient.get<ApiResponse<{ members: ChannelMember[] }>>(`/workspaces/${channelId}/members`);
  return res.data.data!.members;
};

// ==============================
// MEMBER MANAGEMENT APIs
// ==============================

export const updateMemberRole = async (channelId: string, userId: string, role: ChannelRole): Promise<ChannelMember> => {
  const res = await chatClient.patch<ApiResponse<{ member: ChannelMember }>>(`/workspaces/${channelId}/members/${userId}`, { role });
  return res.data.data!.member;
};

export const removeMember = async (channelId: string, userId: string): Promise<void> => {
  await chatClient.delete(`/workspaces/${channelId}/members/${userId}`);
};

// ==============================
// GROUP (Channel) APIs
// ==============================

export const getGroups = async (channelId: string): Promise<Group[]> => {
  const res = await chatClient.get<ApiResponse<{ channels: Group[] }>>(`/workspaces/${channelId}/channels`);
  return res.data.data!.channels;
};

export const getGroup = async (groupId: string): Promise<Group> => {
  const res = await chatClient.get<ApiResponse<{ channel: Group }>>(`/channels/${groupId}`);
  return res.data.data!.channel;
};

export const createGroup = async (channelId: string, data: { name: string; description?: string; type?: string; memberIds?: string[] }): Promise<Group> => {
  const res = await chatClient.post<ApiResponse<{ channel: Group }>>(`/workspaces/${channelId}/channels`, data);
  return res.data.data!.channel;
};

// ==============================
// MESSAGE APIs
// ==============================

export const getMessages = async (conversationId: string, cursor?: string, limit = 50): Promise<PaginatedMessages> => {
  const params = new URLSearchParams();
  if (cursor) params.set("cursor", cursor);
  params.set("limit", limit.toString());
  params.set("direction", "before");

  const res = await chatClient.get<ApiResponse<PaginatedMessages>>(`/conversations/${conversationId}/messages?${params}`);
  return res.data.data!;
};

export const sendMessage = async (conversationId: string, data: { content: string; type?: string; metadata?: any }): Promise<Message> => {
  const res = await chatClient.post<ApiResponse<{ message: Message }>>(`/conversations/${conversationId}/messages`, data);
  return res.data.data!.message;
};

export const editMessage = async (messageId: string, content: string): Promise<Message> => {
  const res = await chatClient.patch<ApiResponse<{ message: Message }>>(`/messages/${messageId}`, { content });
  return res.data.data!.message;
};

export const deleteMessage = async (messageId: string): Promise<void> => {
  await chatClient.delete(`/messages/${messageId}`);
};

export const addReaction = async (messageId: string, emoji: string): Promise<void> => {
  await chatClient.post(`/messages/${messageId}/reactions`, { emoji });
};

export const removeReaction = async (messageId: string, emoji: string): Promise<void> => {
  await chatClient.delete(`/messages/${messageId}/reactions/${emoji}`);
};

export const markAsRead = async (conversationId: string, messageId: string): Promise<void> => {
  await chatClient.post(`/conversations/${conversationId}/read`, { message_id: messageId });
};

export const joinConversation = async (conversationId: string): Promise<void> => {
  await chatClient.post(`/conversations/${conversationId}/join`);
};

export const getThreads = async (workspaceId: string): Promise<any[]> => {
  const res = await chatClient.get<ApiResponse<any[]>>(`/workspaces/${workspaceId}/threads`);
  return res.data.data!;
};

export const getThreadByParentMessage = async (parentMessageId: string): Promise<any> => {
  const res = await chatClient.get<ApiResponse<any>>(`/messages/thread/${parentMessageId}`);
  return res.data.data!;
};

export const uploadFile = async (file: File): Promise<{ url: string; filename: string; mime_type: string; size: number }> => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await chatClient.post<ApiResponse<{ url: string; filename: string; mime_type: string; size: number }>>("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.data!;
};

// ==============================
// NOTIFICATION APIs
// ==============================

export const chatGetNotifications = async (): Promise<any[]> => {
  const res = await chatClient.get<ApiResponse<any[]>>("/notifications");
  return res.data.data!;
};

export const chatMarkNotificationRead = async (id: string): Promise<void> => {
  await chatClient.post(`/notifications/${id}/read`);
};

export const chatMarkAllNotificationsRead = async (): Promise<void> => {
  await chatClient.post("/notifications/mark-all-read");
};

export const chatClearNotifications = async (): Promise<void> => {
  await chatClient.delete("/notifications/clear-all");
};

// ==============================
// PINNED MESSAGE APIs
// ==============================

export const getPinnedMessages = async (): Promise<any[]> => {
  const res = await chatClient.get<ApiResponse<any[]>>("/messages/pinned");
  return res.data.data!;
};

export const pinMessage = async (messageId: string): Promise<void> => {
  await chatClient.post(`/messages/${messageId}/pin`);
};

export const unpinMessage = async (messageId: string): Promise<void> => {
  await chatClient.delete(`/messages/${messageId}/pin`);
};

export const votePoll = async (pollId: string, optionId: string): Promise<{ voted: boolean }> => {
  const res = await chatClient.post<ApiResponse<{ voted: boolean }>>(`/messages/polls/${pollId}/vote`, { optionId });
  return res.data.data!;
};

// ==============================
// DIRECT MESSAGE APIs
// ==============================

export const getOrCreateDm = async (recipientId: string): Promise<any> => {
  const res = await chatClient.post<ApiResponse<{ conversation: any }>>("/conversations/dm", { recipientId });
  return res.data.data!.conversation;
};

export const getDmConversations = async (): Promise<any[]> => {
  const res = await chatClient.get<ApiResponse<{ conversations: any[] }>>("/conversations/dm");
  return res.data.data!.conversations;
};

// ==============================
// FRIEND APIs
// ==============================

export const searchUsers = async (query: string): Promise<User[]> => {
  const res = await chatClient.get<ApiResponse<User[]>>(`/friends/search?q=${encodeURIComponent(query)}`);
  return res.data.data!;
};

export const searchChannels = async (query: string): Promise<Channel[]> => {
  const res = await chatClient.get<ApiResponse<{ workspaces: Channel[] }>>(`/workspaces/search?q=${encodeURIComponent(query)}`);
  return res.data.data!.workspaces;
};

export const getFriends = async (): Promise<User[]> => {
  const res = await chatClient.get<ApiResponse<User[]>>("/friends/friends");
  return res.data.data!;
};

export const getPendingRequests = async (): Promise<any[]> => {
  const res = await chatClient.get<ApiResponse<any[]>>("/friends/requests/pending");
  return res.data.data!;
};

export const sendFriendRequest = async (receiverId: string): Promise<void> => {
  await chatClient.post("/friends/requests", { receiverId });
};

export const respondToFriendRequest = async (requestId: string, status: "accepted" | "rejected"): Promise<void> => {
  await chatClient.post("/friends/requests/respond", { requestId, status });
};

export const getBlockedUsers = async (): Promise<User[]> => {
  try {
    const res = await chatClient.get<ApiResponse<User[]>>("/friends/blocked");
    return res.data.data || [];
  } catch {
    return [];
  }
};

export const blockUser = async (userId: string): Promise<void> => {
  await chatClient.post("/friends/block", { userId });
};

export const unblockUser = async (userId: string): Promise<void> => {
  await chatClient.post("/friends/unblock", { userId });
};

export const acceptMentorInvitation = async (notificationId: string, channelIds: string[]): Promise<void> => {
  await chatClient.post(`/integration/integration-notifications/${notificationId}/accept`, { channelIds });
};

export const declineMentorInvitation = async (notificationId: string): Promise<void> => {
  await chatClient.post(`/integration/integration-notifications/${notificationId}/decline`);
};

// Aliases for compatibility with the component code expecting api.* structure
export const getMe = chatGetMe;
export const toggle2FA = chatToggle2FA;
export const getSessions = chatGetSessions;
export const updateSettings = chatUpdateSettings;
export const revokeSession = chatRevokeSession;
export const requestPasswordReset = chatRequestPasswordReset;
export const resetPassword = chatResetPassword;
export const getNotifications = chatGetNotifications;
export const markNotificationRead = chatMarkNotificationRead;
export const markAllNotificationsRead = chatMarkAllNotificationsRead;
export const clearNotifications = chatClearNotifications;

