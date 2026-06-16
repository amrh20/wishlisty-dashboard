import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { tokenStore } from '@/api/client';
import { getMe, login as apiLogin, logout as apiLogout } from '@/api/admin';
import type { AuthUser } from '@/api/types';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthState | undefined>(undefined);

/**
 * Boots the session: if an access token is in localStorage, calls /auth/me
 * to verify it's still valid and fetch the current user. Anyone without
 * role === 'admin' is rejected.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      if (!tokenStore.access) {
        setLoading(false);
        return;
      }
      try {
        const me = await getMe();
        if (cancelled) return;
        if (me.role !== 'admin') {
          tokenStore.clear();
          setError('This account does not have admin access.');
        } else {
          setUser(me);
        }
      } catch {
        if (!cancelled) tokenStore.clear();
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    setError(null);
    const res = await apiLogin(username, password);
    tokenStore.setTokens(res.token, res.refreshToken);
    const me = await getMe();
    if (me.role !== 'admin') {
      tokenStore.clear();
      setUser(null);
      throw new Error('This account does not have admin access.');
    }
    setUser(me);
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, error, login, logout }),
    [user, loading, error, login, logout],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
