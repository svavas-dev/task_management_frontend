import axios from "axios";

const rawEventBase = import.meta.env.VITE_EVENT_API_BASE_URL || import.meta.env.VITE_API_BASE_URL;
if (!rawEventBase) {
  console.warn("[ENV-WARNING] VITE_EVENT_API_BASE_URL / VITE_API_BASE_URL not defined in .env. Defaulting to relative API endpoint.");
}
const EVENT_API_BASE_URL = rawEventBase ? (rawEventBase.replace(/\/+$/, '') + (rawEventBase.endsWith('/api') ? '' : '/api')) : '/api';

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
      const memRes = await eventApiClient.get("/events/my-memberships").catch(() => null);
      const memberships = memRes?.data?.memberships || memRes?.data || [];

      const eventsRes = await eventApiClient.get("/events").catch(() => null);
      const allEvents: any[] = eventsRes?.data?.data || eventsRes?.data || [];

      if (Array.isArray(memberships) && memberships.length > 0) {
        const memberEventIds = new Set(memberships.map((m: any) => m.eventId || m.event_id));
        const matchedEvents = allEvents.filter((e: any) => memberEventIds.has(e.id));
        
        if (matchedEvents.length > 0) {
          return matchedEvents;
        }

        return memberships.map((m: any) => ({
          id: m.eventId || m.event_id,
          name: m.eventName || m.event_name || 'Hackathon / Event',
          description: `Active role: ${m.role || 'participant'}`,
          type: 'Hackathon',
          event_mode: 'hybrid',
          start_date: new Date().toISOString()
        }));
      }

      return allEvents;
    } catch (err) {
      console.warn("Failed to fetch events from backend:", err);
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
      return res.data?.data || res.data;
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
