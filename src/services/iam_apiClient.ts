import axios from "axios";

const rawIamUrl = import.meta.env.VITE_IAM_API_URL || import.meta.env.VITE_API_BASE_URL;

const apiClient = axios.create({
  baseURL: rawIamUrl, // IAM Server URL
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
    const url = String(error?.config?.url || '');
    if ((error?.response?.status === 401 || error?.response?.status === 403) && (url.includes('/auth/me') || url.includes('/auth/verify'))) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default apiClient;