import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load any saved session on first mount, and confirm it's still valid
  // with the backend (a stale/tampered/expired token should not silently
  // grant access in a fresh tab).
  useEffect(() => {
    const savedToken = localStorage.getItem("cf_token");
    const savedUser = localStorage.getItem("cf_user");

    if (!savedToken || !savedUser) {
      setLoading(false);
      return;
    }

    // Show the cached session immediately (avoids a login flash)...
    setToken(savedToken);
    setUser(JSON.parse(savedUser));

    // ...then confirm it against the server. If the token is invalid,
    // expired, or the account/role changed, drop the session.
    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem("cf_user", JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem("cf_token");
        localStorage.removeItem("cf_user");
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    const { token: newToken, user: newUser } = res.data;

    localStorage.setItem("cf_token", newToken);
    localStorage.setItem("cf_user", JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);

    return newUser;
  }

  async function register(username, email, password) {
    const res = await api.post("/auth/register", { username, email, password });
    return res.data;
  }

  function logout() {
    localStorage.removeItem("cf_token");
    localStorage.removeItem("cf_user");
    setToken(null);
    setUser(null);
  }

  function updateUser(updatedFields) {
    setUser((prev) => {
      const next = { ...prev, ...updatedFields };
      localStorage.setItem("cf_user", JSON.stringify(next));
      return next;
    });
  }

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- hook lives alongside its provider by design
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
