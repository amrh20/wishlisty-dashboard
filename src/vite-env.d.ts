/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Full API prefix, e.g. https://wish-listy-backend.onrender.com/api */
  readonly VITE_API_URL?: string;
  /** Vite base path for deploy (default `/`; use `/admin/` only if mounted on the API host). */
  readonly VITE_BASE_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
