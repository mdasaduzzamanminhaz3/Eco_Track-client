import axios from "axios";
import { API_BASE_URL } from "./api-config";
import { clearTokens, getStoredTokens, storeTokens } from "./api-utils";

const authApiClient = axios.create({ baseURL: API_BASE_URL });

// Public auth endpoints must not carry a (possibly stale) access token.
const PUBLIC_PATHS = [
  "auth/jwt/create",
  "auth/jwt/refresh",
  "auth/users/activation",
  "auth/users/reset_password",
];

function isPublicAuthRequest(config) {
  const url = config?.url || "";
  if (PUBLIC_PATHS.some((p) => url.includes(p))) return true;
  // POST auth/users/ is registration; PATCH/PUT auth/users/me/ is not.
  return (
    (config?.method || "get").toLowerCase() === "post" &&
    /auth\/users\/?$/.test(url)
  );
}

authApiClient.interceptors.request.use(
  (config) => {
    if (!isPublicAuthRequest(config)) {
      const tokenObj = getStoredTokens();
      if (tokenObj?.access) {
        config.headers.Authorization = `Bearer ${tokenObj.access}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// --- Token refresh -------------------------------------------------------
// On a 401 we exchange the refresh token exactly once (concurrent requests
// share the same in-flight refresh), then retry the original request. Only
// a definitively failed refresh clears the session.
let refreshPromise = null;

function refreshAccessToken() {
  if (!refreshPromise) {
    const tokens = getStoredTokens();
    if (!tokens?.refresh) return Promise.reject(new Error("No refresh token"));
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/jwt/refresh/`, { refresh: tokens.refresh })
      .then((res) => {
        const merged = { ...getStoredTokens(), ...res.data };
        storeTokens(merged);
        return merged.access;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

const PUBLIC_PAGES = ["/login", "/register", "/forgot-password", "/activate", "/password-reset-confirm"];

authApiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    if (
      status !== 401 ||
      !original ||
      original._retriedAfterRefresh ||
      isPublicAuthRequest(original) ||
      !getStoredTokens()?.refresh
    ) {
      return Promise.reject(error);
    }
    original._retriedAfterRefresh = true;
    try {
      const access = await refreshAccessToken();
      original.headers = { ...original.headers, Authorization: `Bearer ${access}` };
      return authApiClient(original);
    } catch {
      clearTokens();
      if (!PUBLIC_PAGES.some((p) => window.location.pathname.startsWith(p))) {
        window.location.assign("/login");
      }
      return Promise.reject(error);
    }
  },
);

export default authApiClient;
