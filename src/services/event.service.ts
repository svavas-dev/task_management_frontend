import axios from "axios";

const GATEWAY_URL = (import.meta.env.VITE_API_BASE_URL || 'https://api.sthitih.com').replace(/\/+$/, '');
const EVENT_API_BASE_URL = `${GATEWAY_URL}/events-api`;

const eventApiClient = axios.create({
  baseURL: EVENT_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

eventApiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export class EventService {
  // Events
  static async getEvents() {
    try {
      console.log("📡 [EVENT-SERVICE-START] Fetching registered events for user...");
      const memRes = await eventApiClient.get("/events/my-memberships").catch((err) => {
        console.warn("⚠️ [EVENT-SERVICE-MEMBERSHIPS-FAILED] GET /events/my-memberships error:", err?.response?.data || err.message);
        return null;
      });
      const memberships = memRes?.data?.memberships || memRes?.data || [];
      console.log("📥 [EVENT-SERVICE-MEMBERSHIPS-RECEIVED] Raw memberships:", memberships);

      const eventsRes = await eventApiClient.get("/events").catch((err) => {
        console.warn("⚠️ [EVENT-SERVICE-ALL-EVENTS-FAILED] GET /events error:", err?.response?.data || err.message);
        return null;
      });
      const allEvents: any[] = eventsRes?.data?.data || eventsRes?.data || [];
      console.log("📥 [EVENT-SERVICE-ALL-EVENTS-RECEIVED] Total events on system:", allEvents.length);

      if (Array.isArray(memberships) && memberships.length > 0) {
        const memberEventIds = new Set(memberships.map((m: any) => m.eventId || m.event_id));
        const matchedEvents = allEvents.filter((e: any) => memberEventIds.has(e.id));
        
        if (matchedEvents.length > 0) {
          console.log(`✅ [EVENT-SERVICE-MATCHED] Found ${matchedEvents.length} matched event(s):`, matchedEvents);
          return matchedEvents;
        }

        const fallbackEvts = memberships.map((m: any) => ({
          id: m.eventId || m.event_id,
          name: m.eventName || m.event_name || 'Hackathon / Event',
          description: `Active role: ${m.role || 'participant'}`,
          type: 'Hackathon',
          event_mode: 'hybrid',
          start_date: new Date().toISOString()
        }));
        console.log(`✅ [EVENT-SERVICE-FALLBACK] Returning ${fallbackEvts.length} fallback membership event(s):`, fallbackEvts);
        return fallbackEvts;
      }

      console.log(`ℹ️ [EVENT-SERVICE-NO-MEMBERSHIPS] No specific memberships found. Returning all ${allEvents.length} public events.`);
      return allEvents;
    } catch (err: any) {
      console.error("❌ [EVENT-SERVICE-FATAL-ERROR] Failed to fetch events from backend:", err);
      return [];
    }
  }

  static async getEventDetails(id: string) {
    const res = await eventApiClient.get(`/events/${id}`);
    return res.data?.data || res.data;
  }

  static async registerForEvent(id: string, formResponses: any) {
    const res = await eventApiClient.post(`/events/${id}/register`, { form_responses: formResponses });
    return res.data?.data || res.data;
  }

  // Challenges / Problem Statements
  static async getChallenges(eventId: string) {
    try {
      const res = await eventApiClient.get(`/challenges/${eventId}`);
      return res.data?.data || res.data || [];
    } catch (err) {
      console.warn("Failed to fetch challenges:", err);
      return [];
    }
  }

  // Teams
  static async createTeam(eventId: string, name: string) {
    const res = await eventApiClient.post(`/teams/${eventId}/create`, { name });
    return res.data?.data || res.data;
  }

  static async joinTeam(inviteCode: string) {
    const res = await eventApiClient.post("/teams/join", { invite_code: inviteCode });
    return res.data?.data || res.data;
  }

  static async getMyTeam(eventId: string) {
    try {
      const res = await eventApiClient.get(`/teams/event/${eventId}/my`);
      const payload = res.data?.data;
      if (payload && (payload.id || payload.name)) {
        return payload;
      }
      return null;
    } catch (err) {
      return null;
    }
  }

  static async selectChallenge(id: string, challengeId: string) {
    const res = await eventApiClient.patch(`/teams/${id}/challenge`, { challenge_id: challengeId });
    return res.data?.data || res.data;
  }

  static async submitProject(id: string, data: { submission_url: string; submission_pitch?: string; submission_repo?: string }) {
    const res = await eventApiClient.post(`/teams/${id}/submit`, data);
    return res.data?.data || res.data;
  }

  static async getMatchmakerList(eventId: string) {
    try {
      const res = await eventApiClient.get(`/teams/${eventId}/matchmaker`);
      return res.data?.data || res.data || [];
    } catch (err) {
      return [];
    }
  }

  // QA Threads
  static async getThreads(eventId: string) {
    try {
      const res = await eventApiClient.get(`/qa/${eventId}/threads`);
      return res.data?.data || res.data || [];
    } catch (err) {
      return [];
    }
  }

  static async createThread(eventId: string, title: string, content: string, category?: string) {
    const res = await eventApiClient.post(`/qa/${eventId}/threads`, { title, content, category });
    return res.data?.data || res.data;
  }

  static async createReply(id: string, content: string) {
    const res = await eventApiClient.post(`/qa/threads/${id}/reply`, { content });
    return res.data?.data || res.data;
  }

  static async resolveThread(id: string) {
    const res = await eventApiClient.patch(`/qa/threads/${id}/resolve`);
    return res.data?.data || res.data;
  }

  // Leaderboard
  static async getLeaderboard(eventId: string) {
    try {
      const res = await eventApiClient.get(`/events/${eventId}/leaderboard`);
      return res.data?.data || res.data || [];
    } catch (err) {
      return [];
    }
  }

  // Extended Team Profile Features
  static async updateTeamProfile(teamId: string, data: { bio?: string; skills?: string[]; logo_url?: string; availability?: any }) {
    const res = await eventApiClient.patch(`/teams/${teamId}/profile`, data);
    return res.data?.data || res.data;
  }
}
