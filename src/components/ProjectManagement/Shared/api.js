/* 
  API Service for Game List Project Management
  This service provides methods to interact with the backend API for managing projects and platforms.
  It includes methods for creating, updating, deleting, and fetching projects and platforms.
*/
const getApiBaseUrl = () => {
  // Check if window.env exists
  if (typeof window !== 'undefined' && window.env && window.env.API_URL) {
    return window.env.API_URL;
  }
  
  // Check if process.env exists (for development)
  if (process.env && process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // Default fallback
  return "http://localhost:8000";
};

const API_BASE_URL = getApiBaseUrl();

const getAuthHeaders = () => {
  const token = localStorage.getItem("userToken");
  if (!token) {
    throw new Error("No authentication token found");
  }
  return {
    Authorization: `Token ${token}`,
    "Content-Type": "application/json",
  };
};

export const projectListApi = {
  // Project APIs
  projects: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/projects/`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to fetch projects");
      }
      return response.json();
    },

    getById: async (id) => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/projects/${id}/`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to fetch project");
      }
      return response.json();
    },

    create: async (data) => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/projects/`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to create project");
      }
      return response.json();
    },

    update: async (id, data) => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/projects/${id}/`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update project");
      }
      return response.json();
    },

    delete: async (id) => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/projects/${id}/`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to delete project");
      }
      return true;
    },
  },

  // Platform APIs
  platforms: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to fetch platforms");
      }
      return response.json();
    },

    getById: async (id) => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/${id}/`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to fetch platform");
      }
      return response.json();
    },

    create: async (data) => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        let errorMessage = errorData.detail || "Failed to create platform";

        // If the error data is a dictionary, format it nicely
        if (typeof errorData === 'object' && !Array.isArray(errorData)) {
          const fieldErrors = [];
          for (const key in errorData) {
            if (Object.hasOwnProperty.call(errorData, key)) {
              const messages = Array.isArray(errorData[key]) ? errorData[key].join("; ") : errorData[key];
              fieldErrors.push(`${key}: ${messages}`);
            }
          }
          if (fieldErrors.length > 0) {
            errorMessage = fieldErrors.join("\n");
          }
        }
        throw new Error(errorMessage);
      }
      return response.json();
    },

    update: async (id, data) => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/${id}/`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update platform");
      }
      return response.json();
    },    delete: async (id) => {
      const response = await fetch(`${API_BASE_URL}/api/game-list/project-platforms/${id}/`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to delete platform");
      }
      return true;
    },    // Integration status APIs
    getIntegrationStatus: async (id, window = 1) => {
      const response = await fetch(
        `${API_BASE_URL}/api/game-list/project-platforms/${id}/integration-status/?window=${window}`, 
        { headers: getAuthHeaders() }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to fetch integration status");
      }
      return response.json();
    },

    runIntegrationChecks: async (id, window = 1) => {
      const response = await fetch(
        `${API_BASE_URL}/api/game-list/project-platforms/${id}/run-integration-checks/?window=${window}`, 
        { 
          method: "POST",
          headers: getAuthHeaders() 
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to run integration checks");
      }
      return response.json();
    },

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
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to run batch integration checks");
      }
      return response.json();
    },

    getStatusHistory: async (id) => {
      const response = await fetch(
        `${API_BASE_URL}/api/game-list/project-platforms/${id}/status-history/`,
        { headers: getAuthHeaders() }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to fetch status history");
      }
      return response.json();
    },
  },
};
