/**
 * DAG Config API
 * Handles all API calls related to DAG configurations
 */
import { API_BASE_URL, getAuthHeaders, handleApiResponse } from '../../ProjectManagement/api/apiUtils';

/**
 * DAG Config API methods
 */
export const dagMngmtApi = {
  /**
   * Get all DAG configs
   * @returns {Promise<Array>} List of DAG configs
   */
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/api/dag-configs/`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, "Failed to fetch DAG configs");
  },

  /**
   * Get DAG configs by project ID
   * @param {string|number} projectId - Project ID
   * @returns {Promise<Array>} List of DAG configs for the specified project
   */
  getByProjectId: async (projectId) => {
    const response = await fetch(`${API_BASE_URL}/api/dag-configs/?project=${projectId}`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to fetch DAG configs for project ID: ${projectId}`);
  },

  /**
   * Get a DAG config by ID
   * @param {string|number} id - DAG config ID
   * @returns {Promise<Object>} DAG config data
   */
  getById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/dag-configs/${id}/`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to fetch DAG config with ID: ${id}`);
  },

  /**
   * Get DAG config types
   * @returns {Promise<Array>} List of available DAG config types
   */
  getTypes: async () => {
    const response = await fetch(`${API_BASE_URL}/api/dag-configs/types/`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, "Failed to fetch DAG config types");
  },

  /**
   * Create a new DAG config
   * @param {Object} data - DAG config data
   * @returns {Promise<Object>} Created DAG config data
   */
  create: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/dag-configs/`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, "Failed to create DAG config");
  },

  /**
   * Update a DAG config
   * @param {string|number} id - DAG config ID
   * @param {Object} data - DAG config data to update
   * @returns {Promise<Object>} Updated DAG config data
   */
  update: async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/api/dag-configs/${id}/`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, `Failed to update DAG config with ID: ${id}`);
  },

  /**
   * Partially update a DAG config
   * @param {string|number} id - DAG config ID
   * @param {Object} data - Partial DAG config data to update
   * @returns {Promise<Object>} Updated DAG config data
   */
  patch: async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/api/dag-configs/${id}/`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, `Failed to patch DAG config with ID: ${id}`);
  },

  /**
   * Delete a DAG config
   * @param {string|number} id - DAG config ID
   * @returns {Promise<boolean>} True if successful
   */
  delete: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/dag-configs/${id}/`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to delete DAG config with ID: ${id}`);
  },
};
