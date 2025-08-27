// src/lib/auth.tsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginApi, me as meApi } from "./api";
import { getToken, setToken, getRefresh, setRefresh, clearTokens } from "./authStore";

type User = {
  id: number;
  username: string;
  email: string;
  is_admin: boolean; // از /auth/me
};

type AuthCtx = {
  user: (User & { isAdmin: boolean }) | null;
  loading: boolean;
  error?: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthCtx["user"]>(null);
  const [loading, setLoading] = useState(true);
  const [error, setErr] = useState<string | null>(null);

  const logout = () => {
    clearTokens();
    setUser(null);
    setErr(null);
    setLoading(false);
  };

  const refreshUser = async () => {
    try {
      const u = await meApi();
      setUser({ ...u, isAdmin: !!u.is_admin });
      setErr(null);
    } catch (e: any) {
      // اگر 401 بود یا هر خطای دیگری، لاگ‌اوت نرم
      logout();
    }
  };

  const login = async (username: string, password: string) => {
    setLoading(true);
    setErr(null);
    try {
      const res = await loginApi(username, password);
      setToken(res.access);
      setRefresh(res.refresh);
      await refreshUser();
    } catch (e: any) {
      setErr("نام کاربری یا رمز عبور اشتباه است.");
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Bootstrap: اگر توکن داریم، تلاش برای me؛ در غیراینصورت سریع loading=false
  useEffect(() => {
    const hasAnyToken = !!getToken() || !!getRefresh();
    if (!hasAnyToken) {
      setLoading(false);
      return;
    }
    (async () => {
      await refreshUser();
      setLoading(false);
    })();
  }, []);

  // سینک بین تب‌های مختلف
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "access_token" || e.key === "refresh_token") {
        const has = !!getToken() || !!getRefresh();
        if (!has) {
          // توکن‌ها حذف شدند → خروج
          logout();
        } else {
          // توکن تازه → تلاش برای me
          refreshUser();
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo<AuthCtx>(() => ({
    user,
    loading,
    error,
    login,
    logout,
    refreshUser,
  }), [user, loading, error]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}