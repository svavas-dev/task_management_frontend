import axios from "axios";

const GATEWAY_URL = import.meta.env.VITE_API_BASE_URL || "https://api.sthitih.com";

const eventApiClient = axios.create({
  baseURL: `${GATEWAY_URL}/events-api/events`,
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

export const StudentProfileService = {
  getProfile: async () => {
    try {
      const res = await eventApiClient.get("/participant/profile");
      return res.data?.data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        const fallbackRes = await eventApiClient.get("/profile").catch(() => null);
        return fallbackRes?.data?.data || null;
      }
      console.warn("Could not fetch participant profile:", err?.message);
      return null;
    }
  },

  getProfileById: async (userId?: string, email?: string) => {
    try {
      if (!userId && !email) return null;
      const query = email ? `?email=${encodeURIComponent(email)}` : '';
      const endpoint = userId ? `/participant/profile/${userId}${query}` : `/participant/profile${query}`;
      const res = await eventApiClient.get(endpoint);
      return res.data?.data || null;
    } catch (err: any) {
      console.warn("Could not fetch candidate profile by id:", err?.message);
      return null;
    }
  },

  updateProfile: async (data: any) => {
    try {
      const res = await eventApiClient.put("/participant/profile", data);
      return res.data?.data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        const fallbackRes = await eventApiClient.put("/profile", data).catch(() => null);
        return fallbackRes?.data?.data || null;
      }
      throw err;
    }
  },

  getProblemStatements: async (eventId: string) => {
    const dedupe = (list: any[]) => {
      const seen = new Set<string>();
      return (list || []).filter((item: any) => {
        const codeKey = (item.psId || item.ps_id || item.code || '').trim().toUpperCase();
        const titleKey = (item.title || item.name || '').trim().toLowerCase();
        const key = codeKey ? `code::${codeKey}` : `title::${titleKey}`;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };

    try {
      const cleanEventId = String(eventId).replace(/^\/+/, '');
      const res = await eventApiClient.get(`/${cleanEventId}/problem-statements?status=published`);
      if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) return dedupe(res.data.data);
      if (Array.isArray(res.data) && res.data.length > 0) return dedupe(res.data);
    } catch {}
    try {
      const cleanEventId = String(eventId).replace(/^\/+/, '');
      const res = await eventApiClient.get(`/${cleanEventId}/problem-statements`);
      return dedupe(res.data?.data || res.data || []);
    } catch {
      return [];
    }
  },

  getProblemStatementById: async (eventId: string, psId: string) => {
    try {
      const cleanEventId = String(eventId).replace(/^\/+/, '');
      const res = await eventApiClient.get(`/${cleanEventId}/problem-statements/${psId}`);
      if (res.data?.data) return res.data.data;
      if (res.data) return res.data;
    } catch {}
    // Fallback: search within the list
    const all = await StudentProfileService.getProblemStatements(eventId);
    return (all || []).find((p: any) => String(p.id) === String(psId) || String(p.ps_id) === String(psId)) || null;
  },

  getFreeAgents: async (eventId: string, params?: { keywords?: string; skills?: string; role?: string; q?: string }) => {
    const query = new URLSearchParams();
    if (params?.keywords) query.set('keywords', params.keywords);
    if (params?.skills) query.set('skills', params.skills);
    if (params?.role) query.set('role', params.role);
    if (params?.q) query.set('q', params.q);
    const queryString = query.toString() ? `?${query.toString()}` : '';
    const res = await eventApiClient.get(`/${eventId}/free-agents${queryString}`);
    return res.data?.data || [];
  },

  createTeamWithPS: async (eventId: string, payload: any) => {
    const res = await eventApiClient.post(`/${eventId}/teams/create-with-ps`, payload);
    return res.data?.data;
  },

  createJobPost: async (payload: any) => {
    try {
      const res = await eventApiClient.post("/job-posts/create", payload);
      return res.data?.data || res.data;
    } catch {
      const fallback = await eventApiClient.post("/events/job-posts/create", payload);
      return fallback.data?.data || fallback.data;
    }
  },

  getJobPosts: async (params?: any) => {
    try {
      const res = await eventApiClient.get("/job-posts/all", { params });
      return res.data?.data || res.data || [];
    } catch {
      const fallback = await eventApiClient.get("/events/job-posts/all", { params });
      return fallback.data?.data || fallback.data || [];
    }
  },

  applyToJobPost: async (postId: string, note?: string) => {
    try {
      const res = await eventApiClient.post(`/job-posts/${postId}/apply`, { note });
      return res.data?.data || res.data;
    } catch {
      const fallback = await eventApiClient.post(`/events/job-posts/${postId}/apply`, { note });
      return fallback.data?.data || fallback.data;
    }
  },

  getFacultyMentors: async (eventId?: string) => {
    try {
      const res = await eventApiClient.get(eventId ? `/${eventId}/faculty-mentors` : "/faculty-mentors");
      return res.data?.data || [];
    } catch {
      return [];
    }
  },

  getIncompleteTeams: async (eventId: string) => {
    try {
      const res = await eventApiClient.get(`/${eventId}/teams/incomplete`);
      return res.data?.data || [];
    } catch {
      return [];
    }
  },
};
