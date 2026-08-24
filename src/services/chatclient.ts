import axios from "axios";

const CHAT_API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/chat/api`;

export const chatClient = axios.create({
  baseURL: CHAT_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

chatClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

chatClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Return error without destroying the main application session
    return Promise.reject(error);
  }
);
