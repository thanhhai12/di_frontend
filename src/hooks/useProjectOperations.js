import { useCallback } from 'react';
import { useService } from '../services/ServiceFactory';
import { useDataFetching, useDataMutation, useDataSearch } from './useDataOperations';

/**
 * Project-specific hook following SOLID principles
 * SRP: Single responsibility for project operations
 * ISP: Combines only related project interfaces
 * DIP: Depends on service abstraction
 */
export const useProjectOperations = () => {
  const projectService = useService('project');

  // Data fetching operations
  const {
    data: projects,
    loading: fetchLoading,
    error: fetchError,
    fetchData: fetchProjects,
    fetchById: fetchProject,
    refetch
  } = useDataFetching(projectService);

  // Data mutation operations
  const {
    create: createProject,
    update: updateProject,
    remove: deleteProject,
    loading: mutationLoading,
    error: mutationError
  } = useDataMutation(
    projectService,
    () => refetch(), // Auto-refresh on success
    (error) => console.error('Project operation failed:', error)
  );

  // Search operations
  const {
    searchResults,
    searching,
    searchError,
    search: searchProjects,
    clearSearch
  } = useDataSearch(projectService);

  // Project-specific operations
  const getProjectsByStatus = useCallback(async (status) => {
    return await projectService.getProjectsByStatus(status);
  }, [projectService]);

  const getProjectMetrics = useCallback(async (id) => {
    return await projectService.getProjectMetrics(id);
  }, [projectService]);

  const duplicateProject = useCallback(async (id, newName) => {
    const result = await projectService.duplicateProject(id, newName);
    refetch(); // Refresh list after duplication
    return result;
  }, [projectService, refetch]);

  // Computed values
  const loading = fetchLoading || mutationLoading || searching;
  const error = fetchError || mutationError || searchError;
  const hasProjects = projects && projects.length > 0;

  return {
    // Data
    projects,
    searchResults,
    hasProjects,

    // State
    loading,
    error,
    fetchLoading,
    mutationLoading,
    searching,

    // Operations
    fetchProjects,
    fetchProject,
    refetch,
    createProject,
    updateProject,
    deleteProject,
    searchProjects,
    clearSearch,

    // Project-specific
    getProjectsByStatus,
    getProjectMetrics,
    duplicateProject
  };
};

export default useProjectOperations;
