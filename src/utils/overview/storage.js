// Local storage helpers with namespacing for Overview components

const NAMESPACE = 'overview';

const buildKey = (key, localKey) => {
  const parts = [NAMESPACE, localKey, key].filter(Boolean);
  return parts.join('.');
};

export const getLocal = (key, { localKey, fallback = null } = {}) => {
  try {
    const raw = window.localStorage.getItem(buildKey(key, localKey));
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

export const setLocal = (key, value, { localKey } = {}) => {
  try {
    window.localStorage.setItem(buildKey(key, localKey), JSON.stringify(value));
  } catch {
    // ignore quota or serialization errors
  }
};

export const removeLocal = (key, { localKey } = {}) => {
  try {
    window.localStorage.removeItem(buildKey(key, localKey));
  } catch {}
};

export const migrateLocalKeys = ({ fromLocalKey, toLocalKey, keys }) => {
  if (!fromLocalKey || !toLocalKey || fromLocalKey === toLocalKey) return;
  keys.forEach((k) => {
    const val = getLocal(k, { localKey: fromLocalKey });
    if (val != null) setLocal(k, val, { localKey: toLocalKey });
  });
};

export default {
  getLocal,
  setLocal,
  removeLocal,
  migrateLocalKeys,
};
