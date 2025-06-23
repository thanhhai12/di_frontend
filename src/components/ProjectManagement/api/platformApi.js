/**
 * Platform API
 * Handles all API calls related to platforms
 */
import { API_BASE_URL, getAuthHeaders, handleApiResponse } from './apiUtils';

/**
 * Platform API methods
 */
export const platformApi = {
  /**
   * Get all platforms
   * @returns {Promise<Array>} List of platforms
   */
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, "Failed to fetch platforms");
  },

  /**
   * Get platforms by project ID
   * @param {string|number} projectId - Project ID
   * @returns {Promise<Array>} List of platforms for the specified project
   */
  getByProjectId: async (projectId) => {
    const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/?project=${projectId}`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to fetch platforms for project ID: ${projectId}`);
  },

  /**
   * Get a platform by ID
   * @param {string|number} id - Platform ID
   * @returns {Promise<Object>} Platform data
   */
  getById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/${id}/`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to fetch platform with ID: ${id}`);
  },

  /**
   * Create a new platform
   * @param {Object} data - Platform data
   * @returns {Promise<Object>} Created platform data
   */
  create: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, "Failed to create platform");
  },

  /**
   * Update a platform
   * @param {string|number} id - Platform ID
   * @param {Object} data - Platform data to update
   * @returns {Promise<Object>} Updated platform data
   */
  update: async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/${id}/`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, `Failed to update platform with ID: ${id}`);
  },

  /**
   * Partially update a platform
   * @param {string|number} id - Platform ID
   * @param {Object} data - Partial platform data to update
   * @returns {Promise<Object>} Updated platform data
   */
  patch: async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/${id}/`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, `Failed to patch platform with ID: ${id}`);
  },

  /**
   * Delete a platform
   * @param {string|number} id - Platform ID
   * @returns {Promise<boolean>} True if successful
   */
  delete: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/${id}/`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to delete platform with ID: ${id}`);
  },

  /**
   * Integration related APIs
   */
  
  /**
   * Get integration status for a platform
   * @param {string|number} id - Platform ID
   * @param {number} window - Time window in days
   * @returns {Promise<Object>} Integration status data
   */
  getIntegrationStatus: async (id, window = 1) => {
    const response = await fetch(
      `${API_BASE_URL}/api/game-list/project-platforms/${id}/integration-status/?window=${window}`, 
      { headers: getAuthHeaders() }
    );
    return handleApiResponse(response, `Failed to fetch integration status for platform ID: ${id}`);
  },

  /**
   * Run integration checks for a platform
   * @param {string|number} id - Platform ID
   * @param {number} window - Time window in days
   * @returns {Promise<Object>} Integration check results
   */
  runIntegrationChecks: async (id, window = 1) => {
    const response = await fetch(
      `${API_BASE_URL}/api/game-list/project-platforms/${id}/run-integration-checks/?window=${window}`, 
      { 
        method: "POST",
        headers: getAuthHeaders() 
      }
    );
    return handleApiResponse(response, `Failed to run integration checks for platform ID: ${id}`);
  },

  /**
   * Run batch integration checks for multiple platforms
   * @param {Array<string|number>} platformIds - Array of platform IDs
   * @param {number} window - Time window in days
   * @param {boolean} forceFresh - Force fresh check
   * @returns {Promise<Object>} Batch check results
   */
  runBatchIntegrationChecks: async (platformIds, window = 1, forceFresh = false) => {
    const response = await fetch(
      `${API_BASE_URL}/api/game-list/integration-status/batch-check/`, 
      { 
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          platform_ids: platformIds,
          window: window,
          force_fresh: forceFresh
        })
      }
    );
    return handleApiResponse(response, "Failed to run batch integration checks");
  },

  /**
   * Get status history for a platform
   * @param {string|number} id - Platform ID
   * @returns {Promise<Array>} Status history data
   */
  getStatusHistory: async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/api/game-list/project-platforms/${id}/status-history/`,
      { headers: getAuthHeaders() }
    );
    return handleApiResponse(response, `Failed to fetch status history for platform ID: ${id}`);
  },
};
