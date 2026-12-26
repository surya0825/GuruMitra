import axios from "axios";
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "/api" : "http://localhost:5000/api"),
  timeout: 15000,
});
api.interceptors.request.use((c) => {
  const t = localStorage.getItem("token");
  if (t) c.headers.Authorization = "Bearer " + t;
  return c;
});
api.interceptors.response.use(
  (r) => r.data,
  (e) => {
    if (e.response?.status === 401 && e.config?.url != "/auth/login")
      window.dispatchEvent(new Event("logout"));
    return Promise.reject(
      Error(
        e.response?.data?.message ||
          "Cannot reach GuruMitra. Check your connection and the API server.",
      ),
    );
  },
);
export default api;
