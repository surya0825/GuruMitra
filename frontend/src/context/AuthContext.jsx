import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";
export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const home = (u) =>
  !u ? "/login" : u.status === "approved" ? "/" + u.role : "/verification";
export function Session({ children }) {
  const [user, set] = useState(() =>
    localStorage.token
      ? JSON.parse(localStorage.getItem("user") || "null")
      : null,
  );
  const [loading, wait] = useState(!!localStorage.token),
    [error, fail] = useState("");
  function save(u) {
    localStorage.setItem("user", JSON.stringify(u));
    set(u);
  }
  function logout() {
    sessionStorage.removeItem("mode");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set(null);
    fail("");
  }
  async function login(form) {
    const { token, user } = await api.post("/auth/login", form);
    localStorage.setItem("token", token);
    save(user);
  }
  async function refresh() {
    const token = localStorage.token;
    const current = await api.get("/auth/me");
    if (token && token === localStorage.token) save(current);
  }
  useEffect(() => {
    function sessionChanged(event) {
      if (event.key === "token" || event.key === null) {
        sessionStorage.removeItem("mode");
        window.location.reload();
      }
    }
    window.addEventListener("storage", sessionChanged);
    window.addEventListener("logout", logout);
    if (localStorage.token)
      refresh()
        .catch((e) => localStorage.token && fail(e.message))
        .finally(() => wait(false));
    return () => {
      window.removeEventListener("storage", sessionChanged);
      window.removeEventListener("logout", logout);
    };
  }, []);
  if (loading) return <main>Restoring session…</main>;
  if (error)
    return (
      <main>
        {error} <button onClick={() => location.reload()}>Retry</button>
        <button onClick={logout}>Logout</button>
      </main>
    );
  return (
    <AuthContext.Provider value={{ user, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
