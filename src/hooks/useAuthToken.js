import { useState, useEffect } from 'react';
import { useStorage } from './useStorage';

/**
 * Custom hook for managing authentication token
 * @returns {Object} Auth token management methods
 */
export const useAuthToken = () => {
  const { getValue, setValue, removeValue } = useStorage();
  const [token, setToken] = useState(() => getValue('authToken'));
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!getValue('authToken'));

  // Update authentication state when token changes
  useEffect(() => {
    setIsAuthenticated(!!token);
  }, [token]);

  const saveToken = (newToken) => {
    setValue('authToken', newToken);
    setToken(newToken);
  };

  const removeToken = () => {
    removeValue('authToken');
    setToken(null);
  };

  const getAuthHeaders = () => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  return {
    token,
    isAuthenticated,
    saveToken,
    removeToken,
    getAuthHeaders
  };
};

export default useAuthToken;
