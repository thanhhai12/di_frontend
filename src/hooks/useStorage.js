import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for localStorage with JSON serialization
 * @param {string} key - localStorage key
 * @param {*} initialValue - Initial value if key doesn't exist
 * @returns {Array} - [value, setValue, removeValue]
 */
export const useLocalStorage = (key, initialValue) => {
  // Get value from localStorage or use initial value
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Set value in localStorage and state
  const setValue = useCallback((value) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Remove value from localStorage and reset to initial value
  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
};

/**
 * Custom hook for sessionStorage with JSON serialization
 * @param {string} key - sessionStorage key
 * @param {*} initialValue - Initial value if key doesn't exist
 * @returns {Array} - [value, setValue, removeValue]
 */
export const useSessionStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading sessionStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.sessionStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting sessionStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  const removeValue = useCallback(() => {
    try {
      window.sessionStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.error(`Error removing sessionStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
};

/**
 * Custom hook for managing filter state in localStorage with URL sync
 * @param {string} key - localStorage key
 * @param {Object} initialFilters - Initial filter values
 * @returns {Object} - Filter state and management functions
 */
export const useFilterStorage = (key, initialFilters = {}) => {
  const [filters, setFilters] = useLocalStorage(key, initialFilters);

  // Sync filters to URL params
  const syncToUrl = useCallback((filterValues) => {
    const params = new URLSearchParams(window.location.search);
    params.set(key, JSON.stringify(filterValues));
    params.set(`${key}_id`, Date.now().toString());
    
    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    );
  }, [key]);

  // Update filters and sync to URL
  const updateFilters = useCallback((newFilters) => {
    const updatedFilters = typeof newFilters === 'function' 
      ? newFilters(filters) 
      : { ...filters, ...newFilters };
    
    setFilters(updatedFilters);
    syncToUrl(updatedFilters);
  }, [filters, setFilters, syncToUrl]);

  // Reset filters to initial values
  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
    syncToUrl(initialFilters);
  }, [setFilters, syncToUrl, initialFilters]);

  // Load filters from URL on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlFilters = params.get(key);
      if (urlFilters) {
        const parsedFilters = JSON.parse(urlFilters);
        setFilters(parsedFilters);
      }
    } catch (error) {
      console.error('Error loading filters from URL:', error);
    }
  }, [key, setFilters]);

  return {
    filters,
    setFilters: updateFilters,
    resetFilters,
    syncToUrl,
  };
};

/**
 * Custom hook for managing authentication token
 * @returns {Object} - Token state and management functions
 */
export const useAuthToken = () => {
  const [token, setToken] = useLocalStorage('userToken', null);

  const isAuthenticated = !!token;

  const setAuthToken = useCallback((newToken) => {
    setToken(newToken);
  }, [setToken]);

  const clearAuthToken = useCallback(() => {
    setToken(null);
  }, [setToken]);

  const getAuthHeaders = useCallback(() => {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Token ${token}`;
    }

    return headers;
  }, [token]);

  return {
    token,
    isAuthenticated,
    setAuthToken,
    clearAuthToken,
    getAuthHeaders,
  };
};

export default useLocalStorage;
