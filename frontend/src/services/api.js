import axios from "axios";

const api = axios.create({ baseURL: "/api", withCredentials: true });

export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error.response) return "Cannot reach the server. Check that the backend is running.";
  const detail = error.response.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length) {
    const first = detail[0];
    const field = first.loc?.slice(1).join(" ") || "input";
    return `${field}: ${first.msg}`;
  }
  return fallback;
}

export const authApi = {
  register: (data) => api.post("/auth/register", data).then((r) => r.data),
  login: (data) => api.post("/auth/login", data).then((r) => r.data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me").then((r) => r.data ?? null),
};

export const resumeApi = {
  list: () => api.get("/resumes").then((r) => r.data),
  get: (id) => api.get(`/resumes/${id}`).then((r) => r.data),
  create: (data) => api.post("/resumes", data).then((r) => r.data),
  update: (id, data) => api.put(`/resumes/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/resumes/${id}`),
  quality: (data) => api.post("/quality-check", data).then((r) => r.data),
};
