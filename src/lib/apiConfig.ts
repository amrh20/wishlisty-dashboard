/** Production API on Render — override with VITE_API_URL in .env or Vercel. */
const DEFAULT_API_URL = 'https://wish-listy-backend.onrender.com/api';

/** Axios base URL, no trailing slash (e.g. https://wishlisty-backend.onrender.com/api). */
export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL?.trim() || DEFAULT_API_URL;
  return raw.replace(/\/+$/, '');
}
