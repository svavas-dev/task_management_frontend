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

  // Automatically detect Hackathon / Event context from route
  const isEventRoute =
    typeof window !== "undefined" &&
    (window.location.pathname.includes("/events/") || window.location.pathname.includes("/events"));

  if (isEventRoute) {
    config.headers["x-context"] = "EVENT";
    if (config.method === "get") {
      config.params = {
        context: "EVENT",
        ...config.params,
      };
    } else if (config.data && typeof config.data === "object" && !config.data.context) {
      config.data.context = "EVENT";
    }
  }

  return config;
});

tmsClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      console.warn(`⚠️ [TMS-CLIENT] 401/403 response for ${error.config?.url}. Suppressing global logout to allow multi-service co-existence.`);
    }
    return Promise.reject(error);
  }
);
