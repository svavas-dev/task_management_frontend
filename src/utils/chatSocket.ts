import { io, Socket } from 'socket.io-client';
import type { Message } from '@/types/chatroom';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_CHAT_SOCKET_URL || 'http://localhost:10000';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<(...args: unknown[]) => void>> = new Map();
  private hasShownConnected = false;

  connect(token: string): void {
    if (this.socket) return;

    this.socket = io(SOCKET_URL, {
      auth: { token },
      path: '/chat/socket.io',
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.socket.on('connect', () => {
      // Only show on reconnection, not initial connection (avoids noise)
      if (this.hasShownConnected) {
        toast.success('Reconnected to server', { id: 'socket-reconnect', duration: 2000 });
      }
      this.hasShownConnected = true;
    });

    this.socket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect' || reason === 'transport close') {
        toast.error('Disconnected from server. Reconnecting...', { id: 'socket-disconnect', duration: 4000 });
      }
    });

    this.socket.on('connect_error', () => {
      // Only show once, not for every retry
      toast.error('Connection error. Retrying...', { id: 'socket-error', duration: 3000 });
    });

    // Re-register all listeners
    this.listeners.forEach((callbacks, event) => {
      callbacks.forEach((cb) => {
        this.socket?.on(event, cb as any);
      });
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
    this.hasShownConnected = false;
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  // ── Conversations ──
  joinConversation(conversationId: string): void {
    this.socket?.emit('conversation:join', conversationId);
  }

  leaveConversation(conversationId: string): void {
    this.socket?.emit('conversation:leave', conversationId);
  }

  joinWorkspace(workspaceId: string): void {
    this.socket?.emit('workspace:join', workspaceId);
  }

  // ── Messages ──
  sendMessage(conversationId: string, content: string, type = 'standard'): void {
    this.socket?.emit('message:send', { conversationId, content, type });
  }

  editMessage(messageId: string, content: string, conversationId: string): void {
    this.socket?.emit('message:edit', { messageId, content, conversationId });
  }

  deleteMessage(messageId: string, conversationId: string): void {
    this.socket?.emit('message:delete', { messageId, conversationId });
  }

  // ── Typing ──
  startTyping(conversationId: string): void {
    this.socket?.emit('typing:start', { conversationId });
  }

  stopTyping(conversationId: string): void {
    this.socket?.emit('typing:stop', { conversationId });
  }

  // ── Read Receipts ──
  updateReadPosition(conversationId: string, messageId: string): void {
    this.socket?.emit('read:update', { conversationId, messageId });
  }

  // ── Event Listeners ──
  on(event: string, callback: (...args: any[]) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    this.socket?.on(event, callback);
    return () => this.off(event, callback);
  }

  off(event: string, callback: (...args: any[]) => void): void {
    this.listeners.get(event)?.delete(callback);
    this.socket?.off(event, callback);
  }

  // ── Message Listeners (typed) ──
  onNewMessage(callback: (message: Message) => void): () => void {
    this.on('message:new', callback);
    return () => this.off('message:new', callback);
  }

  onMessageEdited(callback: (message: Message) => void): () => void {
    this.on('message:edited', callback);
    return () => this.off('message:edited', callback);
  }

  onMessageDeleted(callback: (data: { messageId: string }) => void): () => void {
    this.on('message:deleted', callback);
    return () => this.off('message:deleted', callback);
  }

  onTypingStart(callback: (data: { userId: string; username: string; conversationId: string }) => void): () => void {
    this.on('typing:start', callback);
    return () => this.off('typing:start', callback);
  }

  onTypingStop(callback: (data: { userId: string; conversationId: string }) => void): () => void {
    this.on('typing:stop', callback);
    return () => this.off('typing:stop', callback);
  }

  onPresenceChanged(callback: (data: { userId: string; status: string }) => void): () => void {
    this.on('presence:changed', callback);
    return () => this.off('presence:changed', callback);
  }

  onReadUpdate(callback: (data: { userId: string; conversationId: string; messageId: string }) => void): () => void {
    this.on('read:updated', callback);
    return () => this.off('read:updated', callback);
  }

  onReactionAdded(callback: (data: { messageId: string; emoji: string; userId: string; reaction?: any }) => void): () => void {
    this.on('reaction:added', callback);
    return () => this.off('reaction:added', callback);
  }

  onReactionRemoved(callback: (data: { messageId: string; emoji: string; userId: string }) => void): () => void {
    this.on('reaction:removed', callback);
    return () => this.off('reaction:removed', callback);
  }

  onMessagePinned(callback: (data: { messageId: string; pinnedBy: string }) => void): () => void {
    this.on('message:pinned', callback);
    return () => this.off('message:pinned', callback);
  }

  onMessageUnpinned(callback: (data: { messageId: string }) => void): () => void {
    this.on('message:unpinned', callback);
    return () => this.off('message:unpinned', callback);
  }

  onWorkspaceCreated(callback: (workspace: any) => void): () => void {
    this.on('workspace:created', callback);
    return () => this.off('workspace:created', callback);
  }
}

export const socketService = new SocketService();
