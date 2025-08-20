import { useState, useEffect } from 'react';
import { useStorage } from './useStorage';

/**
 * Custom hook for managing filters with persistence
 * @param {string} storageKey - Key for localStorage
 * @param {Object} defaultFilters - Default filter values
 * @returns {Object} Filter management methods
 */
export const useFilterStorage = (storageKey, defaultFilters = {}) => {
  const { getValue, setValue } = useStorage();
  const [filters, setFilters] = useState(() => {
    const stored = getValue(storageKey);
    return stored ? JSON.parse(stored) : defaultFilters;
  });

  // Save filters to localStorage whenever they change
  useEffect(() => {
    setValue(storageKey, JSON.stringify(filters));
  }, [filters, storageKey, setValue]);

  const updateFilter = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const updateFilters = (newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  const clearFilters = () => {
    setFilters({});
  };

  return {
    filters,
    setFilters,
    updateFilter,
    updateFilters,
    resetFilters,
    clearFilters
  };
};

export default useFilterStorage;
