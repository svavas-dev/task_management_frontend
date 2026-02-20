import axios from "axios";

const iam_apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_IAM_BASE_URL}/api`, // http://localhost:4000/api
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
iam_apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
export default iam_apiClient;

