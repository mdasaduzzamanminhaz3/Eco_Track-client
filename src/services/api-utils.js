// Helpers shared by API consumers. The backend may return either a plain
// array (legacy) or a DRF paginated envelope ({ count, results }) — every
// list consumer goes through asList so both shapes keep working.
export function asList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

// The database currently holds near-duplicate categories with conflicting
// rates (e.g. "E-waste" 50 pts/kg and "E-Waste" 20 pts/kg, "Metal" and
// "Metal / Aluminum"). Until those rows are cleaned up in Django admin, the
// UI shows one entry per material — the highest-rate one, per the owner's
// decision (E-waste 50 pts/kg, Metal/Aluminum 40 pts/kg). Once the DB is
// clean this becomes a no-op.
function categoryKey(name) {
  const key = String(name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (key.includes("ewaste")) return "ewaste";
  if (key.startsWith("metal")) return "metal";
  return key;
}

export function dedupeCategories(categories) {
  const byKey = new Map();
  for (const cat of categories || []) {
    const key = categoryKey(cat.name);
    const existing = byKey.get(key);
    if (!existing || Number(cat.points_multiplier) > Number(existing.points_multiplier)) {
      byKey.set(key, cat);
    }
  }
  return [...byKey.values()].sort(
    (a, b) => Number(b.points_multiplier) - Number(a.points_multiplier),
  );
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
