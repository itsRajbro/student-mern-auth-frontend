import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally — auto logout on token expiry
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("student");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const registerStudent = (data) => API.post("/register", data);
export const loginStudent    = (data) => API.post("/login", data);
export const getProfile      = ()     => API.get("/profile");
export const updatePassword  = (data) => API.put("/update-password", data);
export const updateCourse    = (data) => API.put("/update-course", data);

export default API;
