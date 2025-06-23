/**
 * Project Hook
 * Custom hook for managing project state and operations
 */

import { useState, useCallback } from 'react';
import { projectApi } from '../api';
import { validateProjectForm, prepareProjectData } from '../utils';

export const useProject = (initialData = null) => {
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

  const createProject = useCallback(async (formData) => {
    const errors = validateProjectForm(formData);
    if (Object.keys(errors).length > 0) {
      throw new Error('Please fix validation errors');
    }

    const data = prepareProjectData(formData);
    return handleApiCall(
      () => projectApi.create(data),
      `Project "${formData.app_project_name}" created successfully`
    );
  }, [handleApiCall]);

  const updateProject = useCallback(async (projectId, formData) => {
    const errors = validateProjectForm(formData);
    if (Object.keys(errors).length > 0) {
      throw new Error('Please fix validation errors');
    }

    const data = prepareProjectData(formData);
    return handleApiCall(
      () => projectApi.update(projectId, data),
      `Project "${formData.app_project_name}" updated successfully`
    );
  }, [handleApiCall]);

  const deleteProject = useCallback(async (projectId, projectName) => {
    return handleApiCall(
      () => projectApi.delete(projectId),
      `Project "${projectName}" deleted successfully`
    );
  }, [handleApiCall]);

  const fetchProjects = useCallback(async () => {
    return handleApiCall(
      () => projectApi.getAll(),
      null // No success message for fetching
    );
  }, [handleApiCall]);

  const fetchProject = useCallback(async (projectId) => {
    return handleApiCall(
      () => projectApi.getById(projectId),
      null // No success message for fetching
    );
  }, [handleApiCall]);

  return {
    loading,
    error,
    success,
    clearMessages,
    createProject,
    updateProject,
    deleteProject,
    fetchProjects,
    fetchProject
  };
};
