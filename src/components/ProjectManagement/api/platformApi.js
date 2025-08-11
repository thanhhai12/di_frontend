/* Platform API
 * Handles all API calls related to platforms
 */
import { getAuthHeaders, getBaseUrl } from "@/services/core";
import { handleApiResponse } from './index';

/**
 * Platform API methods
 */
export const platformApi = {
  /**
   * Get all platforms
   * @returns {Promise<Array>} List of platforms
   */
  getAll: async () => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/project-platforms/`, {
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
    const response = await fetch(`${getBaseUrl()}/api/game-list/project-platforms/?project=${projectId}`, {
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
    const response = await fetch(`${getBaseUrl()}/api/game-list/project-platforms/${id}/`, {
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
    const response = await fetch(`${getBaseUrl()}/api/game-list/project-platforms/`, {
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
    const response = await fetch(`${getBaseUrl()}/api/game-list/project-platforms/${id}/`, {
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
    const response = await fetch(`${getBaseUrl()}/api/game-list/project-platforms/${id}/`, {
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
    const response = await fetch(`${getBaseUrl()}/api/game-list/project-platforms/${id}/`, {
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
      `${getBaseUrl()}/api/game-list/project-platforms/${id}/integration-status/?window=${window}`,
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
      `${getBaseUrl()}/api/game-list/project-platforms/${id}/run-integration-checks/?window=${window}`,
      {
        method: "POST",
        headers: getAuthHeaders(),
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
    const response = await fetch(`${getBaseUrl()}/api/game-list/integration-status/batch-check/`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        platform_ids: platformIds,
        window: window,
        force_fresh: forceFresh,
      }),
    });
    return handleApiResponse(response, "Failed to run batch integration checks");
  },

  /**
   * Get status history for a platform
   * @param {string|number} id - Platform ID
   * @returns {Promise<Array>} Status history data
   */
  getStatusHistory: async (id) => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/project-platforms/${id}/status-history/`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to fetch status history for platform ID: ${id}`);
  },

  /**
   * Fetch event names for a given app ID
   * @param {string|number} appId - App ID
   * @returns {Promise<Array<{label: string, value: string}>>} List of event names
   */
  fetchEventNames: async (appId) => {
    const url = `${getBaseUrl()}/api/game-list/event-names/?app_id=${encodeURIComponent(appId)}`;
    const response = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(),
    });
    const data = await handleApiResponse(response, "Failed to fetch event names");
    if (!data || typeof data !== "object" || !Array.isArray(data.event_names)) {
      throw new Error("Invalid response format for event names");
    }
    return data.event_names.map((eventName) => ({ label: eventName, value: eventName }));
  },

  /**
   * Fetch event parameters for a given app ID and event name
   * @param {string|number} appId - App ID
   * @param {string} eventName - Event name
   * @returns {Promise<Array<{label: string, value: string}>>} List of parameter keys
   */
  fetchEventParameters: async (appId, eventName) => {
    if (!appId || !eventName) {
      throw new Error("Both appId and eventName are required");
    }
    const url = `${getBaseUrl()}/api/game-list/event-params/?app_id=${encodeURIComponent(
      appId
    )}&event_name=${encodeURIComponent(eventName)}`;
    const response = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(),
    });
    const data = await handleApiResponse(response, "Failed to fetch event parameters");
    if (!Array.isArray(data)) {
      throw new Error("Invalid response format for event parameters");
    }
    // Extract unique parameter keys
    const uniqueParams = [...new Set(data.map((item) => item.event_params_key))];
    return uniqueParams.map((paramKey) => ({ label: paramKey, value: paramKey }));
  },

  /**
   * Fetch parameter values for a given app ID, event name, and parameter key
   * @param {string|number} appId - App ID
   * @param {string} eventName - Event name
   * @param {string} parameterKey - Parameter key
   * @returns {Promise<Array<{label: string, value: string}>>} List of unique parameter values
   */
  fetchParameterValues: async (appId, eventName, parameterKey) => {
    if (!appId || !eventName || !parameterKey) {
      throw new Error("appId, eventName, and parameterKey are all required and cannot be empty");
    }
    const url = `${getBaseUrl()}/api/game-list/event-params/?app_id=${encodeURIComponent(
      appId
    )}&event_name=${encodeURIComponent(eventName)}`;
    const response = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(),
    });
    const data = await handleApiResponse(response, "Failed to fetch parameter values");
    // Filter by parameter key and extract unique values
    const paramValues = data.filter((item) => item.event_params_key === parameterKey);
    const uniqueValues = [...new Set(paramValues.map((item) => item.event_params_value))];
    return uniqueValues.map((value) => ({ label: value, value: value }));
  },
};
