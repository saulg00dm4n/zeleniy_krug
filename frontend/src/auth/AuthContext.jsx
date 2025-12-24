import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const setToken = (t) => {
    if (t) {
      localStorage.setItem("token", t);
    } else {
      localStorage.removeItem("token");
    }
    setTokenState(t);
  };

  useEffect(() => {
    if (!token) return;

    api
      .get("/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((meRes) => {
        setUser(meRes.data);
        localStorage.setItem("user", JSON.stringify(meRes.data));
      })
      .catch(() => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("user");
      });
  }, [token]);

  const login = async (email, password) => {
    const formData = new FormData();
    formData.append("username", email.toLowerCase().trim());
    formData.append("password", password);

    const res = await api.post("/auth/login", formData);
    const accessToken = res.data.access_token;

    setToken(accessToken);

    const meRes = await api.get("/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    setUser(meRes.data);
    localStorage.setItem("user", JSON.stringify(meRes.data));
  };

  const register = async (username, email, password) => {
    const res = await api.post("/auth/register", {
      username,
      email: email.toLowerCase().trim(),
      password,
    });

    const accessToken = res.data.access_token;
    setToken(accessToken);

    const meRes = await api.get("/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    setUser(meRes.data);
    localStorage.setItem("user", JSON.stringify(meRes.data));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("user");
  };

  const value = {
    token,
    user,
    setToken,
    login,
    register,
    logout,
    isAuthed: Boolean(token),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
