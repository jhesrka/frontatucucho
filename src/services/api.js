import axios from "axios";

const ls = window.localStorage;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

api.interceptors.request.use(
  (config) => {
    const token = ls.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export const googleLogin = async (token) => {
  const result = await api.post("/api/user/google-login", { token });
  return result.data;
};

export default api;
