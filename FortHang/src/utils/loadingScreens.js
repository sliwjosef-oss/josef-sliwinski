const STORAGE_KEY = 'fort-hang-owned-loading-screens';
const ECONOMY_KEY = 'fort-hang-economy-v1';

function readStoredIds() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored == null) return null;
  const parsed = JSON.parse(stored);
  return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
}

function legacyEconomyIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ECONOMY_KEY) || 'null');
    const ids = parsed?.ownedLoadingScreenIds;
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function loadOwnedLoadingScreenIds() {
  try {
    const stored = readStoredIds();
    if (stored != null) return stored;
  } catch {
    return [];
  }
  const legacy = legacyEconomyIds();
  if (legacy.length) saveOwnedLoadingScreenIds(legacy);
  return legacy;
}

export function saveOwnedLoadingScreenIds(ids) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function clearOwnedLoadingScreenIds() {
  localStorage.removeItem(STORAGE_KEY);
  saveOwnedLoadingScreenIds([]);
  return [];
}

export function grantRandomLoadingScreen(screens) {
  const ids = loadOwnedLoadingScreenIds();
  const owned = new Set(ids);
  const pool = (screens || []).filter((screen) => screen?.id && !owned.has(screen.id));
  if (!pool.length) return { screen: null, ids };
  const screen = pool[Math.floor(Math.random() * pool.length)];
  const next = [...ids, screen.id];
  saveOwnedLoadingScreenIds(next);
  return { screen, ids: next };
}

export function revokeOwnedLoadingScreen(id) {
  const ids = loadOwnedLoadingScreenIds();
  if (!id || !ids.includes(id)) return ids;
  const next = ids.filter((ownedId) => ownedId !== id);
  saveOwnedLoadingScreenIds(next);
  return next;
}
