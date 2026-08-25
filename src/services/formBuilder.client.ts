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

formBuilderClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      console.warn(`⚠️ [FORM-BUILDER-CLIENT] 401/403 response for ${error.config?.url}. Suppressing global logout to allow multi-service co-existence.`);
    }
    return Promise.reject(error);
  }
);
