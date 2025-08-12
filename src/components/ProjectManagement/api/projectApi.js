/**
 * Project API
 * Handles all API calls related to projects
 */
import { getAuthHeaders, getBaseUrl } from "@/services/core";
import { handleApiResponse } from './index';

/**
 * Project API methods
 */
export const projectApi = {
  /**
   * Get all projects
   * @returns {Promise<Array>} List of projects
   */
  getAll: async () => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/projects/`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, "Failed to fetch projects");
  },

  /**
   * Get a project by ID
   * @param {string|number} id - Project ID
   * @returns {Promise<Object>} Project data
   */
  getById: async (id) => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/projects/${id}/`, {
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to fetch project with ID: ${id}`);
  },

  /**
   * Create a new project
   * @param {Object} data - Project data
   * @returns {Promise<Object>} Created project data
   */
  create: async (data) => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/projects/`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, "Failed to create project");
  },

  /**
   * Update a project
   * @param {string|number} id - Project ID
   * @param {Object} data - Project data to update
   * @returns {Promise<Object>} Updated project data
   */
  update: async (id, data) => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/projects/${id}/`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, `Failed to update project with ID: ${id}`);
  },

  /**
   * Partially update a project
   * @param {string|number} id - Project ID
   * @param {Object} data - Partial project data to update
   * @returns {Promise<Object>} Updated project data
   */
  patch: async (id, data) => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/projects/${id}/`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse(response, `Failed to patch project with ID: ${id}`);
  },

  /**
   * Delete a project
   * @param {string|number} id - Project ID
   * @returns {Promise<boolean>} True if successful
   */
  delete: async (id) => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/projects/${id}/`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return handleApiResponse(response, `Failed to delete project with ID: ${id}`);
  },

  /**
   * Trigger Cloud Run job to sync Airflow config
   * @returns {Promise<Object>} Result of the sync trigger
   */
  syncAirflowConfig: async () => {
    const response = await fetch(`${getBaseUrl()}/api/game-list/projects/sync-airflow-config`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || "Failed to trigger Airflow config sync");
    }
    return data;
  },
};
