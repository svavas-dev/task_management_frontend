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
    } catch {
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
    const res = await eventApiClient.get(`/${eventId}/problem-statements?status=published`);
    return res.data?.data || [];
  },

  getFreeAgents: async (eventId: string) => {
    const res = await eventApiClient.get(`/${eventId}/free-agents`);
    return res.data?.data || [];
  },

  createTeamWithPS: async (eventId: string, payload: any) => {
    const res = await eventApiClient.post(`/${eventId}/teams/create-with-ps`, payload);
    return res.data?.data;
  },

  createJobPost: async (payload: any) => {
    const res = await eventApiClient.post("/job-posts/create", payload);
    return res.data?.data;
  },

  getJobPosts: async (params?: any) => {
    const res = await eventApiClient.get("/job-posts/all", { params });
    return res.data?.data || [];
  },

  applyToJobPost: async (postId: string, note?: string) => {
    const res = await eventApiClient.post(`/job-posts/${postId}/apply`, { note });
    return res.data?.data;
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
