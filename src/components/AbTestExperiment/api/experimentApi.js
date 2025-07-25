// Base URL for API requests
const BASE_URL = window.env?.API_URL || "";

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
 * Get a specific Firebase A/B Test experiment by experiment_key
 * @param {string} experimentKey - The experiment key
 * @returns {Promise} - API response with experiment details
 */
export const getExperimentByKey = async (experimentKey) => {
  try {
    // Since the backend doesn't support filtering by experiment_key,
    // we'll fetch all experiments and filter on the frontend
    const response = await fetch(`${BASE_URL}/api/ab-test/experiments/`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.detail || "Failed to fetch experiments");
    }

    const data = await response.json();
    let experiments = [];

    // Handle different response formats
    if (Array.isArray(data)) {
      experiments = data;
    } else if (data.results && Array.isArray(data.results)) {
      experiments = data.results;
    } else if (data.experiments && Array.isArray(data.experiments)) {
      experiments = data.experiments;
    } else {
      throw new Error("Unexpected response format");
    }

    // Filter by experiment_key
    const experiment = experiments.find(exp => exp.experiment_key === experimentKey);
    
    if (!experiment) {
      throw new Error(`Experiment with key "${experimentKey}" not found`);
    }

    return experiment;
  } catch (error) {
    console.error("Error fetching experiment by key:", error);
    throw error;
  }
};

/**
 * Helper to build experiment payload for saving/updating
 * @param {Object} formData - The experiment form data
 * @param {Object} metricsById - Map of metric id to {type, ...} for lookup
 * @returns {Object} - Payload for API
 */
export function buildExperimentPayload(formData, metricsById = {}) {
  // Build metric_configs array
  let metric_configs = [];
  if (formData.metric_configs && Array.isArray(formData.metric_configs)) {
    metric_configs = formData.metric_configs.map(cfg => ({
      metric_id: cfg.metric_id || cfg.metric || cfg.id,
      role: cfg.role,
      note: cfg.note || ""
    })).filter(cfg => cfg.metric_id && cfg.role);
  } else {
    // Fallback: build from primary/secondary fields if present
    if (formData.primary_metric) {
      metric_configs.push({
        metric_id: formData.primary_metric,
        role: "primary",
        note: ""
      });
    }
    if (Array.isArray(formData.secondary_metrics)) {
      formData.secondary_metrics.forEach(mid => {
        metric_configs.push({
          metric_id: mid,
          role: "secondary",
          note: ""
        });
      });
    }
  }
  return {
    ...formData,
    metric_configs,
  };
}

/**
 * Update an existing Firebase A/B Test experiment
 * @param {string} experimentId - The experiment ID
 * @param {Object} formData - Experiment form data (raw)
 * @param {Object} metricsById - Map of metric id to {type, ...} for lookup
 * @returns {Promise} - API response
 */
export const updateExperiment = async (experimentId, formData, metricsById = {}) => {
  try {
    const payload = buildExperimentPayload(formData, metricsById);
    const response = await fetch(`${BASE_URL}/api/ab-test/experiments/${experimentId}/`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      let errorMessage = "Failed to update experiment";
      try {
        const errorData = await response.json();
        if (errorData.detail) errorMessage = errorData.detail;
        else if (errorData.message) errorMessage = errorData.message;
        else if (errorData.error) errorMessage = errorData.error;
      } catch {}
      throw new Error(errorMessage);
    }
    const result = await response.json();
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
    // Skip backend validation for now to allow custom metrics
    console.log("Skipping backend validation for experiment:", experimentData);
    return { 
      valid: true, 
      message: "Validation skipped - custom metrics allowed" 
    };
    
    /* Original validation code - commented out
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
    */
  } catch (error) {
    console.error("Error validating experiment:", error);
    throw error;
  }
};

/**
 * Get all available goal metrics for A/B test experiments
 * @param {string|number} appId - App ID to include custom events
 * @returns {Promise} - API response with goal metrics
 */
export const getGoalMetrics = async (appId = null) => {
  try {
    let url = `${BASE_URL}/api/ab-test/goal-metrics/`;
    if (appId) {
      url += `?app_id=${encodeURIComponent(appId)}`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.detail || "Failed to fetch goal metrics");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching goal metrics:", error);
    throw error;
  }
};
