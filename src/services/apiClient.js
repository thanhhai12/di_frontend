/**
 * Centralized API client with authentication and common functionality
 */
class ApiClient {
  constructor(baseURL = null) {
    this.baseURL = baseURL || window.env?.API_URL;
    if (!this.baseURL) {
      console.error("API base URL is not configured. Please set in environment variables.");
    }
  }

  /**
   * Get authentication headers
   * @returns {Object} Headers with authorization token
   */
  getAuthHeaders() {
    const token = localStorage.getItem("userToken");
    const headers = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Token ${token}`;
    } else {
      console.error("No authentication token found in localStorage");
    }

    return headers;
  }

  /**
   * Make authenticated API request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Fetch options
   * @returns {Promise} Response promise
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || 
          errorData.message || 
          errorData.error || 
          `HTTP ${response.status}: ${response.statusText}`
        );
      }

      return response;
    } catch (error) {
      console.error(`API Request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Fetch options
   * @returns {Promise} JSON response
   */
  async get(endpoint, options = {}) {
    const response = await this.request(endpoint, {
      method: "GET",
      ...options,
    });
    return response.json();
  }

  /**
   * POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Fetch options
   * @returns {Promise} JSON response
   */
  async post(endpoint, data, options = {}) {
    const response = await this.request(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
      ...options,
    });
    return response.json();
  }

  /**
   * PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Fetch options
   * @returns {Promise} JSON response
   */
  async put(endpoint, data, options = {}) {
    const response = await this.request(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
      ...options,
    });
    return response.json();
  }

  /**
   * PATCH request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Fetch options
   * @returns {Promise} JSON response
   */
  async patch(endpoint, data, options = {}) {
    const response = await this.request(endpoint, {
      method: "PATCH",
      body: JSON.stringify(data),
      ...options,
    });
    return response.json();
  }

  /**
   * DELETE request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Fetch options
   * @returns {Promise} Response
   */
  async delete(endpoint, options = {}) {
    return this.request(endpoint, {
      method: "DELETE",
      ...options,
    });
  }
}

// Create default instance
const apiClient = new ApiClient();

export { ApiClient };
export default apiClient;
