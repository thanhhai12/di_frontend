/**
 * Get the base URL for the API
 * @returns {string} The base URL
 */
export const getBaseUrl = () => {
  return window.env?.API_URL || "";
};

/**
 * Get authentication headers for API requests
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