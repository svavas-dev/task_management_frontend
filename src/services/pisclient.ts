// pisClient.ts
import axios from "axios";

const GATEWAY_URL = (import.meta.env.VITE_API_BASE_URL || 'https://api.sthitih.com').replace(/\/+$/, '');

export const pisClient = axios.create({
  baseURL: `${GATEWAY_URL}/pis`, // 👈 add /pis here
  withCredentials: true,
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

pisClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Suppress global logout for PIS to allow multi-service co-existence
    return Promise.reject(error);
  }
);