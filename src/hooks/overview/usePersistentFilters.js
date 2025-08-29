import { useCallback, useEffect, useMemo, useState } from 'react';
import useDebouncedEffect from './useDebouncedEffect';
import { getLocal, setLocal, migrateLocalKeys } from '../../utils/overview/storage';

// A reusable hook to persist filters in localStorage with namespacing and defaults
// API:
// const { filters, setFilter, resetFilters } = usePersistentFilters({ localKey, defaults, migrateFrom });
export default function usePersistentFilters({ localKey, defaults = {}, migrateFrom, debounceMs = 150 }) {
  // One-time migration support for renamed keys
  useEffect(() => {
    if (migrateFrom) {
      try {
        migrateLocalKeys({ fromLocalKey: migrateFrom, toLocalKey: localKey, keys: Object.keys(defaults) });
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initial = useMemo(() => {
    const obj = { ...defaults };
    Object.keys(defaults).forEach((k) => {
      const persisted = getLocal(k, { localKey, fallback: undefined });
      if (persisted !== undefined && persisted !== null) obj[k] = persisted;
    });
    return obj;
  }, [localKey, defaults]);

  const [filters, setFilters] = useState(initial);

  // Persist with debounce to avoid excessive writes
  useDebouncedEffect(() => {
    try {
      Object.entries(filters).forEach(([k, v]) => setLocal(k, v, { localKey }));
    } catch {}
  }, [filters, localKey], debounceMs);

  const setFilter = useCallback((key, valueOrUpdater) => {
    setFilters((prev) => {
      const nextValue = typeof valueOrUpdater === 'function' ? valueOrUpdater(prev[key], prev) : valueOrUpdater;
      if (Object.is(prev[key], nextValue)) return prev;
      return { ...prev, [key]: nextValue };
    });
  }, []);

  const resetFilters = useCallback(() => setFilters({ ...defaults }), [defaults]);

  return { filters, setFilter, resetFilters };
}
