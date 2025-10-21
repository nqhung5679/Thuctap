import axios from "axios";

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 15000
});

http.interceptors.response.use(
  (r) => r,
  (err) => {
    // place to handle global errors / notifications
    return Promise.reject(err);
  }
);
