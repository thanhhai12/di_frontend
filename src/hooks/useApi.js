import { useState, useCallback, useEffect } from 'react';
import apiClient from '../services/apiClient';

/**
 * Custom hook for API calls with loading and error handling
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Configuration options
 * @returns {Object} - API state and functions
 */
export const useApi = (endpoint, options = {}) => {
  const [data, setData] = useState(options.initialData || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (method = 'GET', payload = null, customEndpoint = null) => {
    setLoading(true);
    setError(null);

    try {
      const targetEndpoint = customEndpoint || endpoint;
      let result;

      switch (method.toUpperCase()) {
        case 'GET':
          result = await apiClient.get(targetEndpoint);
          break;
        case 'POST':
          result = await apiClient.post(targetEndpoint, payload);
          break;
        case 'PUT':
          result = await apiClient.put(targetEndpoint, payload);
          break;
        case 'PATCH':
          result = await apiClient.patch(targetEndpoint, payload);
          break;
        case 'DELETE':
          await apiClient.delete(targetEndpoint);
          result = { success: true };
          break;
        default:
          throw new Error(`Unsupported HTTP method: ${method}`);
      }

      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  const get = useCallback((customEndpoint) => execute('GET', null, customEndpoint), [execute]);
  const post = useCallback((payload, customEndpoint) => execute('POST', payload, customEndpoint), [execute]);
  const put = useCallback((payload, customEndpoint) => execute('PUT', payload, customEndpoint), [execute]);
  const patch = useCallback((payload, customEndpoint) => execute('PATCH', payload, customEndpoint), [execute]);
  const del = useCallback((customEndpoint) => execute('DELETE', null, customEndpoint), [execute]);

  const reset = useCallback(() => {
    setData(options.initialData || null);
    setError(null);
    setLoading(false);
  }, [options.initialData]);

  return {
    data,
    loading,
    error,
    execute,
    get,
    post,
    put,
    patch,
    delete: del,
    reset,
    setData,
    setError,
  };
};

/**
 * Custom hook for fetching data on component mount
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Configuration options
 * @returns {Object} - API state and refetch function
 */
export const useFetch = (endpoint, options = {}) => {
  const { executeOnMount = true, dependencies = [], ...apiOptions } = options;
  const api = useApi(endpoint, apiOptions);

  const refetch = useCallback(() => {
    return api.get();
  }, [api]);

  // Auto-execute on mount if enabled
  useEffect(() => {
    if (executeOnMount && endpoint) {
      refetch();
    }
  }, [executeOnMount, endpoint, refetch, ...dependencies]);

  return {
    ...api,
    refetch,
  };
};

/**
 * Custom hook for paginated API calls
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Configuration options
 * @returns {Object} - Paginated API state and functions
 */
export const usePaginatedApi = (endpoint, options = {}) => {
  const { pageSize = 10, initialPage = 1 } = options;
  const [page, setPage] = useState(initialPage);
  const [totalRecords, setTotalRecords] = useState(0);
  
  const api = useApi(endpoint);

  const fetchPage = useCallback(async (pageNumber = page, size = pageSize) => {
    const params = new URLSearchParams({
      page: pageNumber,
      page_size: size,
    });

    const result = await api.get(`${endpoint}?${params.toString()}`);
    
    if (result.results) {
      setTotalRecords(result.count || 0);
      return result.results;
    }
    
    return result;
  }, [api, endpoint, page, pageSize]);

  const nextPage = useCallback(() => {
    const newPage = page + 1;
    setPage(newPage);
    return fetchPage(newPage);
  }, [page, fetchPage]);

  const prevPage = useCallback(() => {
    const newPage = Math.max(1, page - 1);
    setPage(newPage);
    return fetchPage(newPage);
  }, [page, fetchPage]);

  const goToPage = useCallback((pageNumber) => {
    setPage(pageNumber);
    return fetchPage(pageNumber);
  }, [fetchPage]);

  return {
    ...api,
    page,
    totalRecords,
    pageSize,
    fetchPage,
    nextPage,
    prevPage,
    goToPage,
    setPage,
  };
};

export default useApi;
