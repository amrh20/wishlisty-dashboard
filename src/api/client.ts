import axios, { AxiosError, AxiosInstance } from 'axios';
import { getApiBaseUrl } from '@/lib/apiConfig';

const ACCESS_KEY = 'wlAdmin.accessToken';
const REFRESH_KEY = 'wlAdmin.refreshToken';

export const tokenStore = {
  get access(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  },
  get refresh(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  },
  setTokens(access: string, refresh: string) {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

export const api: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const t = tokenStore.access;
  if (t) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});

// On a 401 from any endpoint, try a single refresh and replay the request.
// Stays simple: in-flight requests during refresh aren't coalesced — admin
// traffic is too low to bother with a refresh queue.
let refreshing: Promise<string | null> | null = null;

async function tryRefresh(): Promise<string | null> {
  const refresh = tokenStore.refresh;
  if (!refresh) return null;
  if (!refreshing) {
    refreshing = axios
      .post(`${getApiBaseUrl()}/auth/refresh`, { refreshToken: refresh })
      .then((res) => {
        const newAccess = res.data?.token as string | undefined;
        const newRefresh = (res.data?.refreshToken as string | undefined) ?? refresh;
        if (newAccess) {
          tokenStore.setTokens(newAccess, newRefresh);
          return newAccess;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as (typeof error.config & { _retry?: boolean }) | undefined;
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      const newAccess = await tryRefresh();
      if (newAccess) {
        original.headers = original.headers ?? {};
        (original.headers as Record<string, string>).Authorization = `Bearer ${newAccess}`;
        return api.request(original);
      }
      tokenStore.clear();
      // Force a hard reload so any route guards re-evaluate. Honor the
      // dashboard's deployed base path (set by Vite's BASE_URL).
      const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
      const loginPath = `${base}/login`;
      if (window.location.pathname !== loginPath) {
        window.location.assign(loginPath);
      }
    }
    return Promise.reject(error);
  },
);

export function apiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(err)) {
    // 429 typically includes a Retry-After header in seconds. Surface it so
    // the operator knows when to try again instead of clicking blindly.
    if (err.response?.status === 429) {
      const retry = err.response.headers?.['retry-after'];
      const data = err.response.data as { message?: string } | undefined;
      const base = data?.message || 'Too many requests';
      return retry ? `${base} (retry in ${retry}s)` : base;
    }
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
