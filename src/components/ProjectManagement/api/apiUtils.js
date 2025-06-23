/**
 * API utilities for Project Management
 * Contains common functions used across API modules
 */
import { initializeEnv } from '../../../utils/environment';

// Initialize environment variables
initializeEnv(); // temporary solution
export const API_BASE_URL = window.env.API_URL;

/**
 * Gets authentication headers for API requests
 * @returns {Object} Headers object with token
 * @throws {Error} If no token is found
 */
export const getAuthHeaders = () => {
  const token = localStorage.getItem("userToken");
  if (!token) {
    throw new Error("No authentication token found");
  }
  return {
    Authorization: `Token ${token}`,
    "Content-Type": "application/json",
  };
};

/**
 * Handles API errors and formats them consistently
 * @param {Response} response - The fetch response object
 * @param {string} defaultErrorMessage - Default message if no specific error is found
 * @returns {Promise<Object>} The parsed JSON response or throws formatted error
 */
export const handleApiResponse = async (response, defaultErrorMessage) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    
    // Handle field-specific errors
    if (typeof errorData === 'object' && !Array.isArray(errorData)) {
      const fieldErrors = [];
      for (const key in errorData) {
        if (Object.hasOwnProperty.call(errorData, key)) {
          const messages = Array.isArray(errorData[key]) ? errorData[key].join("; ") : errorData[key];
          fieldErrors.push(`${key}: ${messages}`);
        }
      }
      
      if (fieldErrors.length > 0) {
        throw new Error(fieldErrors.join("\n"));
      }
    }
    
    throw new Error(errorData.detail || defaultErrorMessage);
  }
  
  // Handle 204 No Content responses
  if (response.status === 204) {
    return true;
  }
  
  return response.json();
};
