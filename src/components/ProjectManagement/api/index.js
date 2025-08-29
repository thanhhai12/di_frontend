/**
 * Project Management API
 * Central export point for all Project Management API functions
 */

/**
 * Handles API errors and formats them consistently
 * @param {Response} response - The fetch response object
 * @param {string} defaultErrorMessage - Default message if no specific error is found
 * @returns {Promise<Object>} The parsed JSON response or throws formatted error
 */
const handleApiResponse = async (response, defaultErrorMessage) => {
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

// Export the helper function for use in API modules
export { handleApiResponse };

// Export the project API object and its methods
export { projectApi } from './projectApi';

// Export the platform API object and its methods
export { platformApi } from './platformApi';

