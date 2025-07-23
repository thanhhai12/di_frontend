// Base URL for API requests
const BASE_URL = window.env?.API_URL || "";

/**
 * Gets authentication headers for API requests
 * @returns {Object} Headers object with token
 * @throws {Error} If no token is found
 */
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

/**
 * Get all Firebase A/B Test experiments for a project
 * @param {string} appId - The app ID (formerly project ID)
 * @returns {Promise} - API response with experiments
 */
export const getExperiments = async (appId) => {
  try {
    // Build URL with app_id parameter if provided
    let url = `${BASE_URL}/api/ab-test/experiments`;
    if (appId) {
      url += `?app_id=${appId}`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.detail || "Failed to fetch experiments");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Error fetching experiments:", error);
    throw error;
  }
};

/**
 * Get a specific Firebase A/B Test experiment by ID
 * @param {string|number} experimentId - The experiment ID
 * @returns {Promise} - API response with experiment details
 */
export const getExperimentById = async (experimentId) => {
  try {
    const response = await fetch(`${BASE_URL}/api/ab-test/experiments/${experimentId}/`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.detail || "Failed to fetch experiment");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching experiment by ID:", error);
    throw error;
  }
};

/**
 * Get a specific Firebase A/B Test experiment by name (query parameter approach)
 * @param {string} experimentName - The experiment name
 * @returns {Promise} - API response with experiment details
 */
export const getExperimentByName = async (experimentName) => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/ab-test/experiments/?name=${encodeURIComponent(experimentName)}`,
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.detail || "Failed to fetch experiment");
    }

    const data = await response.json();

    // The API might return an array or object, handle both cases
    if (Array.isArray(data)) {
      if (data.length === 0) {
        throw new Error("Experiment not found");
      }
      // Find exact match by name instead of just returning first result
      const exactMatch = data.find(exp => exp.name === experimentName);
      if (exactMatch) {
        return exactMatch;
      }
      return data[0]; // Return the first matching experiment
    } else if (data.results && Array.isArray(data.results)) {
      if (data.results.length === 0) {
        throw new Error("Experiment not found");
      }
      // Find exact match by name instead of just returning first result
      const exactMatch = data.results.find(exp => exp.name === experimentName);
      if (exactMatch) {
        return exactMatch;
      }
      return data.results[0]; // Return the first matching experiment
    }

    return data; // Return as-is if it's already a single experiment object
  } catch (error) {
    console.error("Error fetching experiment by name:", error);
    throw error;
  }
};

/**
 * Update an existing Firebase A/B Test experiment
 * @param {string} experimentId - The experiment ID
 * @param {Object} experimentData - Updated experiment data
 * @returns {Promise} - API response
 */
export const updateExperiment = async (experimentId, experimentData) => {
  try {
    console.log("Sending PUT request to:", `${BASE_URL}/api/ab-test/experiments/${experimentId}/`);
    console.log("Request data:", experimentData);

    const response = await fetch(`${BASE_URL}/api/ab-test/experiments/${experimentId}/`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(experimentData),
    });

    console.log("Response status:", response.status);
    console.log("Response ok:", response.ok);

    if (!response.ok) {
      let errorMessage = "Failed to update experiment";

      try {
        const errorData = await response.json();
        console.log("Error response data:", errorData);

        // Extract detailed error information
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === "object") {
          // Handle field-specific errors
          const fieldErrors = Object.entries(errorData)
            .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(", ") : errors}`)
            .join("; ");
          if (fieldErrors) {
            errorMessage = `Validation errors - ${fieldErrors}`;
          }
        }
      } catch (parseError) {
        console.log("Could not parse error response as JSON");
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }

      throw new Error(errorMessage);
    }

    const result = await response.json();
    console.log("Update successful:", result);
    return result;
  } catch (error) {
    console.error("Error updating experiment:", error);
    throw error;
  }
};

/**
 * Validate experiment configuration before sending to Firebase
 * @param {Object} experimentData - The experiment data to validate
 * @returns {Promise} - API response with validation results
 */
export const validateExperiment = async (experimentData) => {
  try {
    const response = await fetch(`${BASE_URL}/api/ab-test/experiments/validate/`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(experimentData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.detail || "Validation failed");
    }

    return await response.json();
  } catch (error) {
    console.error("Error validating experiment:", error);
    throw error;
  }
};
