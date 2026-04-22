import { createContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("dentshare_token") || "");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dentshare_user") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem("dentshare_token", token);
    } else {
      localStorage.removeItem("dentshare_token");
    }

    if (user) {
      localStorage.setItem("dentshare_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("dentshare_user");
    }
  }, [token, user]);

  const login = async (email, senha) => {
    const data = await api.login({ email, senha });
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await api.register(payload);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const refreshProfile = async () => {
    if (!user?._id) return null;
    const profile = await api.getProfile(user._id);
    if (profile?.usuario) {
      setUser((prev) => ({ ...prev, ...profile.usuario }));
    }
    return profile;
  };

  const logout = () => {
    setToken("");
    setUser(null);
  };

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, register, logout, refreshProfile, setUser }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
