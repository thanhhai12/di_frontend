/**
 * Platform Hook
 * Custom hook for managing platform state and operations
 */

import { useState, useCallback } from 'react';
import { platformApi } from '../api';
import { validatePlatformForm, preparePlatformData } from '../utils';

export const usePlatform = (initialData = null) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccess(null);
  }, []);

  const handleApiCall = useCallback(async (apiCall, successMessage) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await apiCall();
      if (successMessage) {
        setSuccess(successMessage);
      }
      return result;
    } catch (err) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createPlatform = useCallback(async (formData, projectId) => {
    const errors = validatePlatformForm(formData);
    if (Object.keys(errors).length > 0) {
      throw new Error('Please fix validation errors');
    }

    const data = preparePlatformData(formData, projectId);
    return handleApiCall(
      () => platformApi.create(data),
      `Platform "${formData.app_name}" created successfully`
    );
  }, [handleApiCall]);

  const updatePlatform = useCallback(async (platformId, formData) => {
    const errors = validatePlatformForm(formData);
    if (Object.keys(errors).length > 0) {
      throw new Error('Please fix validation errors');
    }

    return handleApiCall(
      () => platformApi.update(platformId, formData),
      `Platform "${formData.app_name}" updated successfully`
    );
  }, [handleApiCall]);

  const deletePlatform = useCallback(async (platformId, platformName) => {
    return handleApiCall(
      () => platformApi.delete(platformId),
      `Platform "${platformName}" deleted successfully`
    );
  }, [handleApiCall]);

  const fetchPlatforms = useCallback(async (projectId = null) => {
    return handleApiCall(
      () => projectId ? platformApi.getByProjectId(projectId) : platformApi.getAll(),
      null // No success message for fetching
    );
  }, [handleApiCall]);

  const fetchPlatform = useCallback(async (platformId) => {
    return handleApiCall(
      () => platformApi.getById(platformId),
      null // No success message for fetching
    );
  }, [handleApiCall]);

  const getIntegrationStatus = useCallback(async (platformId, window = 1) => {
    return handleApiCall(
      () => platformApi.getIntegrationStatus(platformId, window),
      null
    );
  }, [handleApiCall]);

  const runIntegrationChecks = useCallback(async (platformId, window = 1) => {
    return handleApiCall(
      () => platformApi.runIntegrationChecks(platformId, window),
      'Integration checks started successfully'
    );
  }, [handleApiCall]);

  return {
    loading,
    error,
    success,
    clearMessages,
    createPlatform,
    updatePlatform,
    deletePlatform,
    fetchPlatforms,
    fetchPlatform,
    getIntegrationStatus,
    runIntegrationChecks
  };
};
