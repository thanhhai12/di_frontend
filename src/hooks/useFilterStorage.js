import { useState, useEffect } from 'react';
import { useLocalStorage } from './useStorage';

/**
 * Custom hook for managing filters with persistence
 * @param {string} storageKey - Key for localStorage
 * @param {Object} defaultFilters - Default filter values
 * @returns {Object} Filter management methods
 */
export const useFilterStorage = (storageKey, defaultFilters = {}) => {
  const [filters, setFilters] = useLocalStorage(storageKey, defaultFilters);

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
