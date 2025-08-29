import { useState, useCallback } from 'react';

/**
 * Hook for data fetching operations only
 * Follows ISP: Clients shouldn't depend on interfaces they don't use
 */
export const useDataFetching = (service) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const result = await service.getAll(params);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [service]);

  const fetchById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const result = await service.getById(id);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [service]);

  return {
    data,
    loading,
    error,
    fetchData,
    fetchById,
    refetch: fetchData
  };
};

/**
 * Hook for data mutation operations only
 */
export const useDataMutation = (service, onSuccess, onError) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const create = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const result = await service.create(data);
      onSuccess?.(result, 'create');
      return result;
    } catch (err) {
      setError(err.message);
      onError?.(err, 'create');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [service, onSuccess, onError]);

  const update = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    try {
      const result = await service.update(id, data);
      onSuccess?.(result, 'update');
      return result;
    } catch (err) {
      setError(err.message);
      onError?.(err, 'update');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [service, onSuccess, onError]);

  const remove = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const result = await service.delete(id);
      onSuccess?.(result, 'delete');
      return result;
    } catch (err) {
      setError(err.message);
      onError?.(err, 'delete');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [service, onSuccess, onError]);

  return {
    create,
    update,
    remove,
    loading,
    error
  };
};

/**
 * Hook for search operations only
 */
export const useDataSearch = (service) => {
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  const search = useCallback(async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return [];
    }

    setSearching(true);
    setSearchError(null);
    try {
      const results = await service.search(query);
      setSearchResults(results);
      return results;
    } catch (err) {
      setSearchError(err.message);
      throw err;
    } finally {
      setSearching(false);
    }
  }, [service]);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setSearchError(null);
  }, []);

  return {
    searchResults,
    searching,
    searchError,
    search,
    clearSearch
  };
};
