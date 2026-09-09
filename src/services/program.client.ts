import axios from "axios";

const GATEWAY_URL = (import.meta.env.VITE_API_BASE_URL || 'https://api.sthitih.com').replace(/\/+$/, '');

const apiClient = axios.create({
  baseURL: `${GATEWAY_URL}/program`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      console.warn(`⚠️ [PROGRAM-CLIENT] 401/403 response for ${error.config?.url}. Suppressing global logout to allow multi-service co-existence.`);
    }
    return Promise.reject(error);
  }
);

export default apiClient;