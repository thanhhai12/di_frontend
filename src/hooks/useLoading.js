import { useState } from 'react';

/**
 * Custom hook for managing loading states
 * @param {boolean} initialLoading - Initial loading state
 * @returns {Object} - Loading state and control functions
 */
export const useLoading = (initialLoading = false) => {
  const [loading, setLoading] = useState(initialLoading);

  const startLoading = () => setLoading(true);
  const stopLoading = () => setLoading(false);
  
  const withLoading = async (asyncFunction) => {
    startLoading();
    try {
      const result = await asyncFunction();
      return result;
    } finally {
      stopLoading();
    }
  };

  return {
    loading,
    setLoading,
    startLoading,
    stopLoading,
    withLoading,
  };
};

export default useLoading;
