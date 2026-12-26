// Helpers shared by API consumers. The backend may return either a plain
// array (legacy) or a DRF paginated envelope ({ count, results }) — every
// list consumer goes through asList so both shapes keep working.
export function asList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

export function getStoredTokens() {
  try {
    const raw = localStorage.getItem("authTokens");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeTokens(tokens) {
  localStorage.setItem("authTokens", JSON.stringify(tokens));
}

export function clearTokens() {
  localStorage.removeItem("authTokens");
}
