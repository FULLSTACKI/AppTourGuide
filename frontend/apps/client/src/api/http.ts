import axios from "axios";

export const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:5000";

export const http = axios.create({
  baseURL: API_BASE.replace(/\/+$/, ""),
  timeout: 20000,
  headers: {
    "ngrok-skip-browser-warning": "true",
  },
});
