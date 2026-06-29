// ── Chatroom Types ──
// All types specific to the chatroom feature

// ── User (Chatroom-specific user with extended profile fields) ──
export interface ChatUser {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  status: 'online' | 'offline' | 'idle' | 'dnd';
  bio: string | null;
  phone_number: string | null;
  phone_country_code: string | null;
  last_seen_at: string | null;
  two_factor_enabled: boolean;
  is_private: boolean;
  allow_unknown_requests: boolean;
  public_fields: string[];
  theme_preference: 'dark' | 'light' | 'midnight';
  compact_mode: boolean;
  notification_sounds: boolean;
  show_read_receipts: boolean;

  // ── Extended Notification Settings ──
  desktop_notifications: boolean;
  message_preview_in_notifications: boolean;
  notify_on_mention: boolean;
  notify_on_dm: boolean;
  notify_on_friend_request: boolean;
  notify_on_channel_invite: boolean;
  mute_all_notifications: boolean;
  notification_schedule_enabled: boolean;
  notification_schedule_start: string;
  notification_schedule_end: string;

  // ── Extended Appearance Settings ──
  font_size: 'small' | 'normal' | 'large' | 'extra-large';
  message_display: 'cozy' | 'compact';
  show_embeds: boolean;
  show_link_previews: boolean;
  animate_emoji: boolean;
  show_role_colors: boolean;

  // ── Chat & Text Settings ──
  send_on_enter: boolean;
  enable_emoji_suggestions: boolean;
  enable_sticker_suggestions: boolean;
  convert_emoticons: boolean;
  show_timestamps: 'always' | 'hover' | 'never';

  // ── Accessibility Settings ──
  reduce_motion: boolean;
  high_contrast: boolean;

  created_at: string;
  updated_at: string;
}

export interface ChatSession {
  id: string;
  device_info: string | null;
  ip_address: string | null;
  is_current?: boolean;
  created_at: string;
  expires_at: string;
}

// ── Auth ──
export interface ChatAuthResponse {
  user?: ChatUser;
  access_token?: string;
  refresh_token?: string;
  require_2fa?: boolean;
  temp_token?: string;
}

export interface ChatLoginInput {
  identifier: string;
  password: string;
}

export interface ChatRegisterInput {
  email: string;
  username: string;
  password: string;
  display_name: string;
}

// ── Channel (formerly Workspace) ──
export type ChannelRole = 'owner' | 'admin' | 'moderator' | 'co-moderator' | 'member' | 'guest';

export interface Channel {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
  owner_id: string;
  invite_code: string;
  role?: ChannelRole;
  member_count?: number;
  created_at: string;
  updated_at: string;
}

export interface ChannelMember {
  id: string;
  channel_id: string;
  user_id: string;
  role: ChannelRole;
  joined_at: string;
  user?: ChatUser;
}

// ── Channel Permissions (for moderator panel) ──
export interface ChannelPermissions {
  can_send_messages: boolean;
  can_embed_links: boolean;
  can_attach_files: boolean;
  can_add_reactions: boolean;
  can_use_mentions: boolean;
  can_manage_messages: boolean;
  can_manage_members: boolean;
  can_manage_groups: boolean;
  can_manage_roles: boolean;
  can_kick_members: boolean;
  can_ban_members: boolean;
  can_invite_members: boolean;
  can_change_channel_info: boolean;
}

export const DEFAULT_ROLE_PERMISSIONS: Record<ChannelRole, ChannelPermissions> = {
  owner: {
    can_send_messages: true,
    can_embed_links: true,
    can_attach_files: true,
    can_add_reactions: true,
    can_use_mentions: true,
    can_manage_messages: true,
    can_manage_members: true,
    can_manage_groups: true,
    can_manage_roles: true,
    can_kick_members: true,
    can_ban_members: true,
    can_invite_members: true,
    can_change_channel_info: true,
  },
  admin: {
    can_send_messages: true,
    can_embed_links: true,
    can_attach_files: true,
    can_add_reactions: true,
    can_use_mentions: true,
    can_manage_messages: true,
    can_manage_members: true,
    can_manage_groups: true,
    can_manage_roles: true,
    can_kick_members: true,
    can_ban_members: true,
    can_invite_members: true,
    can_change_channel_info: true,
  },
  moderator: {
    can_send_messages: true,
    can_embed_links: true,
    can_attach_files: true,
    can_add_reactions: true,
    can_use_mentions: true,
    can_manage_messages: true,
    can_manage_members: true,
    can_manage_groups: false,
    can_manage_roles: false,
    can_kick_members: true,
    can_ban_members: false,
    can_invite_members: true,
    can_change_channel_info: false,
  },
  'co-moderator': {
    can_send_messages: true,
    can_embed_links: true,
    can_attach_files: true,
    can_add_reactions: true,
    can_use_mentions: true,
    can_manage_messages: true,
    can_manage_members: false,
    can_manage_groups: false,
    can_manage_roles: false,
    can_kick_members: false,
    can_ban_members: false,
    can_invite_members: true,
    can_change_channel_info: false,
  },
  member: {
    can_send_messages: true,
    can_embed_links: true,
    can_attach_files: true,
    can_add_reactions: true,
    can_use_mentions: true,
    can_manage_messages: false,
    can_manage_members: false,
    can_manage_groups: false,
    can_manage_roles: false,
    can_kick_members: false,
    can_ban_members: false,
    can_invite_members: false,
    can_change_channel_info: false,
  },
  guest: {
    can_send_messages: true,
    can_embed_links: false,
    can_attach_files: false,
    can_add_reactions: true,
    can_use_mentions: false,
    can_manage_messages: false,
    can_manage_members: false,
    can_manage_groups: false,
    can_manage_roles: false,
    can_kick_members: false,
    can_ban_members: false,
    can_invite_members: false,
    can_change_channel_info: false,
  },
};

// ── Group (formerly Channel) ──
export type GroupType = 'public' | 'private' | 'announcement';

export interface Group {
  id: string;
  channel_id: string;
  workspace_id?: string;
  name: string;
  slug: string;
  description: string | null;
  type: GroupType;
  conversation_id: string;
  created_by: string;
  is_archived: boolean;
  member_count?: number;
  created_at: string;
  updated_at: string;
}

// ── Conversation ──
export type ConversationType = 'group' | 'thread' | 'dm' | 'channel_chat';

export interface Conversation {
  id: string;
  type: ConversationType;
  channel_id: string | null;
  group_id: string | null;
  parent_message_id: string | null;
  title: string | null;
  created_by: string;
  last_message_at: string | null;
  message_count: number;
  created_at: string;
  updated_at: string;
}

// ── Message ──
export type MessageType = 'standard' | 'announcement' | 'system' | 'media' | 'thread_root' | 'poll';

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  parent_message_id: string | null;
  type: MessageType;
  content: string | null;
  metadata: Record<string, unknown> | null;
  is_edited: boolean;
  is_deleted: boolean;
  edited_at: string | null;
  thread_count: number;
  reaction_count: number;
  sender?: ChatUser;
  reactions?: Reaction[];
  attachments?: Attachment[];
  poll?: Poll;
  created_at: string;
  updated_at: string;
}

export interface Reaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  user?: Pick<ChatUser, 'id' | 'username'>;
  created_at: string;
}

export interface Attachment {
  id: string;
  message_id: string;
  url: string;
  filename: string;
  mime_type: string;
  size: number;
  uploaded_by: string;
  created_at: string;
}

// ── Notification ──
export type ChatNotificationType = 'mention' | 'thread_reply' | 'reaction' | 'announcement' | 'invitation' | 'system';

export interface ChatNotification {
  id: string;
  user_id: string;
  type: ChatNotificationType;
  title: string;
  body: string | null;
  reference_type: string | null;
  reference_id: string | null;
  is_read: boolean;
  created_at: string;
}

// ── Poll ──
export interface Poll {
  id: string;
  message_id: string;
  question: string;
  allow_multiple: boolean;
  options: PollOption[];
  created_by: string;
  expires_at: string | null;
}

export interface PollOption {
  id: string;
  poll_id: string;
  text: string;
  votes?: PollVote[];
  _count?: { votes: number };
}

export interface PollVote {
  id: string;
  poll_option_id: string;
  user_id: string;
}

// ── API Response ──
export interface ChatApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    message: string;
    statusCode: number;
  };
}

export interface PaginatedMessages {
  messages: Message[];
  has_more: boolean;
  cursor: string | null;
}
