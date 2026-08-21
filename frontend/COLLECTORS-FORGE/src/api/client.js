import axios from "axios";

// Change this if your backend runs on a different host/port
export const API_BASE_URL = "http://localhost:5000/api";

// Base URL of the backend server itself (no "/api"), used to resolve
// uploaded file paths like "/uploads/blogs/xyz.jpg" into full URLs.
export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");

// Turns a stored image value into something an <img> tag can load.
// - Empty/undefined -> "" (caller can fall back to a placeholder)
// - Full URLs (http://...) -> returned unchanged
// - Relative uploaded paths (/uploads/...) -> prefixed with the server origin
export function resolveImageUrl(value) {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${SERVER_BASE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach the saved token (if any) to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("cf_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
