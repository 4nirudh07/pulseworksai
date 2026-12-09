import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:3000/" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      try {
        localStorage.removeItem("token");
        sessionStorage.removeItem("pulseworks_auth_token");
      } catch {
        // Ignore storage errors in restricted environments.
      }
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default api;
