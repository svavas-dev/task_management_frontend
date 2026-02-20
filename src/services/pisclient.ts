// pisClient.ts
import axios from "axios";

export const pisClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // http://localhost:4000
  headers: {
    "Content-Type": "application/json",
  },
});

pisClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
