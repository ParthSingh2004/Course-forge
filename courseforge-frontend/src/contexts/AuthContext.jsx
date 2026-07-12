import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://course-forge-tpxk.onrender.com').replace(/\/+$/, '');

const AuthContext = createContext(null);

const TOKEN_COOKIE = 'courseforge_token';
const COOKIE_OPTIONS = { expires: 7, sameSite: 'Lax' };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(() => Cookies.get(TOKEN_COOKIE) || null);

  // Verify token on mount
  useEffect(() => {
    let cancelled = false;
    async function verify() {
      const saved = Cookies.get(TOKEN_COOKIE);
      if (!saved) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${saved}` },
        });
        if (!res.ok) throw new Error('Invalid token');
        const data = await res.json();
        if (!cancelled) {
          setUser(data.user || data);
          setToken(saved);
        }
      } catch {
        Cookies.remove(TOKEN_COOKIE);
        if (!cancelled) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    verify();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (username, password) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || err.message || 'Login failed');
    }

    const data = await res.json();
    const accessToken = data.access_token;
    Cookies.set(TOKEN_COOKIE, accessToken, COOKIE_OPTIONS);
    setToken(accessToken);
    setUser(data.user || data);
    return data;
  }, []);

  const logout = useCallback(() => {
    Cookies.remove(TOKEN_COOKIE);
    setToken(null);
    setUser(null);
  }, []);

  const value = { user, token, loading, login, logout, isAuthenticated: !!token && !!user };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
