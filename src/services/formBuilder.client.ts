// @/services/formBuilder.client.ts

import axios from "axios";

export const formBuilderClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // http://localhost:8000
  headers: {
    "Content-Type": "application/json",
  },
});

formBuilderClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
