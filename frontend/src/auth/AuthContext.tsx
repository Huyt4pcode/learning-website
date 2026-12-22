import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, onSessionChange, refreshSession } from '../api/client';
import type { User } from '../api/types';

type Status = 'loading' | 'authenticated' | 'anonymous';
type AuthValue = {
  status: Status;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    const off = onSessionChange((s) => {
      setUser(s?.user ?? null);
      setStatus(s ? 'authenticated' : 'anonymous');
    });
    // Khôi phục phiên từ cookie refresh token (đa thiết bị: mỗi thiết bị có phiên riêng).
    refreshSession().catch(() => setStatus('anonymous'));
    return off;
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await api.login({ email, password });
  }, []);
  const register = useCallback(async (email: string, password: string, displayName: string) => {
    await api.register({ email, password, displayName });
  }, []);
  const logout = useCallback(async () => {
    await api.logout();
  }, []);

  const value = useMemo(() => ({ status, user, login, register, logout }), [status, user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong <AuthProvider>');
  return ctx;
}
