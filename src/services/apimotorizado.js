import axios from "axios";
import { setupInterceptors } from "./setupInterceptors";

const ls = window.localStorage;

const apimotorizado = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

apimotorizado.interceptors.request.use(
  (config) => {
    const tokenmotorizado = ls.getItem("tokenmotorizado");
    if (tokenmotorizado)
      config.headers.Authorization = `Bearer ${tokenmotorizado}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export default apimotorizado;
