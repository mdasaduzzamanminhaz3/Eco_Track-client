// Single source of truth for backend URLs.
// Override per-environment with VITE_API_BASE_URL (see .env.example).
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://ecotrack-production-6bb8.up.railway.app/api/v1";

// WebSocket base derived from the API URL unless explicitly configured.
export const WS_BASE_URL =
  import.meta.env.VITE_WS_BASE_URL ||
  API_BASE_URL.replace(/^http/, "ws").replace(/\/api\/v1\/?$/, "");
