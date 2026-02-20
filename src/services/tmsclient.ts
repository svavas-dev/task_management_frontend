// pisClient.ts
import axios from "axios";


export const tmsClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // http://localhost:7000
  headers: {
    "Content-Type": "application/json",
  },
});

tmsClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
