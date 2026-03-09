import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authApi } from '../services/api/authApi';

const AuthContext = createContext(null);

const tokenKey = 'access_token';
const refreshKey = 'refresh_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const setTokens = useCallback((token, refreshToken) => {
    if (token) localStorage.setItem(tokenKey, token);
    if (refreshToken) localStorage.setItem(refreshKey, refreshToken);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(refreshKey);
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password });
    if (!res?.success || !res?.data) throw new Error(res?.message || 'Login failed');
    const { token, refresh_token } = res.data;
    setTokens(token, refresh_token);
    const meRes = await authApi.me();
    if (meRes?.success && meRes?.data) setUser(meRes.data);
    return res.data;
  }, [setTokens]);

  const logout = useCallback(async () => {
    try {
      const refresh = localStorage.getItem(refreshKey);
      if (refresh) await authApi.logout({ refresh_token: refresh });
    } catch (_) {}
    clearAuth();
  }, [clearAuth]);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem(tokenKey);
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await authApi.me();
      if (res?.success && res?.data) setUser(res.data);
    } catch (_) {
      clearAuth();
    } finally {
      setLoading(false);
    }
  }, [clearAuth]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    setTokens,
    clearAuth,
    refreshUser: fetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
