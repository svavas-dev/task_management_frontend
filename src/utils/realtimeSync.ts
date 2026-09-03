/**
 * Realtime Synchronization Engine
 * Combines browser BroadcastChannel (0ms instant cross-tab sync)
 * and Server-Sent Events (SSE) from the backend for cross-browser synchronization.
 */

export interface RealtimeSyncEvent {
  type: 'mentor:invited' | 'mentor:accepted' | 'mentor:declined' | 'team:roster_updated' | 'team:updated' | string;
  eventId?: string;
  teamId?: string;
  mentorEmail?: string;
  mentorName?: string;
  [key: string]: any;
}

type SyncHandler = (event: RealtimeSyncEvent) => void;

const CHANNEL_NAME = 'sthiti_realtime_event_team_sync';

let channel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }
} catch (err) {
  console.warn('BroadcastChannel initialization warning:', err);
}

const listeners = new Set<SyncHandler>();

// Listen to messages from other browser tabs
if (channel) {
  channel.onmessage = (msg: MessageEvent<RealtimeSyncEvent>) => {
    if (msg?.data) {
      listeners.forEach((handler) => {
        try {
          handler(msg.data);
        } catch (err) {
          console.error('RealtimeSync handler error:', err);
        }
      });
    }
  };
}

/**
 * Emit an event locally to all listeners and across all browser tabs
 */
export function emitRealtimeEvent(event: RealtimeSyncEvent): void {
  // 1. Dispatch locally in current window
  listeners.forEach((handler) => {
    try {
      handler(event);
    } catch (err) {
      console.error('Local realtime handler error:', err);
    }
  });

  // 2. Dispatch cross-tab
  try {
    channel?.postMessage(event);
  } catch (err) {
    console.warn('BroadcastChannel postMessage error:', err);
  }
}

/**
 * Subscribe to realtime sync events
 */
export function subscribeRealtimeEvent(handler: SyncHandler): () => void {
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
}

/**
 * Connect to backend SSE live stream for this specific event
 */
export function connectLiveStream(
  eventId: string,
  onRemoteEvent?: (event: RealtimeSyncEvent) => void
): () => void {
  if (typeof window === 'undefined' || !eventId) {
    return () => {};
  }

  const rawBaseUrl = import.meta.env.VITE_EVENT_API_URL || 'http://localhost:8080/events-api';
  const baseUrl = rawBaseUrl.replace(/\/+$/, '');
  const url = `${baseUrl}/teams/events/${eventId}/live-stream`;

  let eventSource: EventSource | null = null;

  try {
    eventSource = new EventSource(url);

    eventSource.onmessage = (messageEvent) => {
      try {
        const data = JSON.parse(messageEvent.data) as RealtimeSyncEvent;
        if (data && data.type !== 'connected') {
          emitRealtimeEvent(data);
          onRemoteEvent?.(data);
        }
      } catch {
        // Heartbeat or malformed frame
      }
    };

    eventSource.onerror = () => {
      // Stream reconnection is handled automatically by the browser EventSource
    };
  } catch (err) {
    console.warn('EventSource initialization warning:', err);
  }

  return () => {
    try {
      eventSource?.close();
    } catch {}
  };
}
