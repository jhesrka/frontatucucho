import axios from "axios";

const ls = window.localStorage;

const apiadmin = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

apiadmin.interceptors.request.use(
  (config) => {
    const tokenadmin = ls.getItem("tokenadmin");
    if (tokenadmin) config.headers.Authorization = `Bearer ${tokenadmin}`;
    return config;
  },
  (error) => Promise.reject(error)
);
export default apiadmin;
