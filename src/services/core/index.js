/**
 * Core API services for handling base URL and authentication headers
 */

import { initializeEnv } from '../../utils/environment';

initializeEnv();

/**
 * Get the base URL for the API
 * @returns {string} The base URL
 * @throws {Error} If API URL is not configured
 */
export const getBaseUrl = () => {
  const url = window.env?.API_URL;
  
  if (!url) {
    console.error("API base URL is not configured. Please set in environment variables.");
    throw new Error("API base URL is not configured");
  }
  return url;
};

/**
 * Get authentication headers for API requests
 * @param {Object} [customHeaders] - Additional headers to merge
 * @returns {Object} Headers object with authentication token
 * @throws {Error} If no authentication token is found
 */
export const getAuthHeaders = (customHeaders = {}) => {
  const token = localStorage.getItem("userToken");
  
  if (!token) {
    console.error("No authentication token found in localStorage");
    throw new Error("Authentication required. Please log in.");
  }
  
  return {
    Authorization: `Token ${token}`,
    "Content-Type": "application/json",
    ...customHeaders,
  };
};

/**
 * Get headers for unauthenticated API requests
 * @param {Object} [customHeaders] - Additional headers to merge
 * @returns {Object} Headers object without authentication
 */
export const getHeaders = (customHeaders = {}) => ({
  "Content-Type": "application/json",
  ...customHeaders,
});

/**
 * Create a complete API URL by combining base URL and endpoint
 * @param {string} endpoint - The API endpoint (with or without leading slash)
 * @returns {string} Complete API URL
 */
export const createApiUrl = (endpoint) => {
  const baseUrl = getBaseUrl();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${baseUrl}/${cleanEndpoint}`;
};

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has a valid token
 */
export const isAuthenticated = () => {
  const token = localStorage.getItem("userToken");
  return !!token;
}; 