import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  useEffect(() => {
    if (!tokenStore.get()) return;
    api('/auth/me').then(d => setUser(d.user)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const expired = () => setUser(null);
    window.addEventListener('hh-auth-expired', expired);
    return () => window.removeEventListener('hh-auth-expired', expired);
  }, []);

  const start = useCallback(({ token, user: u }) => { tokenStore.set(token); setUser(u); return u; }, []);
  const login = useCallback(async (email, password) => start(await api('/auth/login', { method: 'POST', body: { email, password } })), [start]);
  const register = useCallback(async (name, email, password) => start(await api('/auth/register', { method: 'POST', body: { name, email, password } })), [start]);
  const logout = useCallback(() => { tokenStore.set(null); setUser(null); }, []);

  const value = useMemo(() => ({ user, loading, isAdmin: user?.role === 'admin', login, register, logout, setUser }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong <AuthProvider>');
  return ctx;
};
