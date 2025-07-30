import { getBaseUrl, getAuthHeaders } from "../../../services/api";

/**
 * Get all Firebase A/B Test experiments for a project
 * @param {string} appId - The app ID (formerly project ID)
 * @returns {Promise} - API response with experiments
 */
export const getExperiments = async (appId) => {
  try {
    // Build URL with app_id parameter if provided
    const baseUrl = getBaseUrl();
    let url = `${baseUrl}/api/ab-test/experiments/`;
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
    const baseUrl = getBaseUrl();
    const response = await fetch(`${baseUrl}/api/ab-test/experiments/${experimentId}/`, {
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
 * Get a specific Firebase A/B Test experiment by experiment_key
 * @param {string} experimentKey - The experiment key
 * @returns {Promise} - API response with experiment details
 */
export const getExperimentByKey = async (experimentKey) => {
  try {
    const baseUrl = getBaseUrl();
    const response = await fetch(`${baseUrl}/api/ab-test/experiments/by-key/${encodeURIComponent(experimentKey)}/`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.detail || errorData.error || "Failed to fetch experiment");
    }

    const data = await response.json();
    return data;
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
    metric_configs = formData.metric_configs
      .map((cfg) => ({
        metric_id: cfg.metric_id || cfg.metric || cfg.id,
        role: cfg.role,
        note: cfg.note || "",
      }))
      .filter((cfg) => cfg.metric_id && cfg.role);
  } else {
    // Fallback: build from primary/secondary fields if present
    if (formData.primary_metric) {
      metric_configs.push({
        metric_id: formData.primary_metric,
        role: "primary",
        note: "",
      });
    }
    if (Array.isArray(formData.secondary_metrics)) {
      formData.secondary_metrics.forEach((mid) => {
        metric_configs.push({
          metric_id: mid,
          role: "secondary",
          note: "",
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
 * Update experiment metrics only
 * @param {string} experimentId - The experiment ID
 * @param {Object} payload - Payload containing metric_configs array
 * @returns {Promise} - API response
 */
export const updateExperimentMetrics = async (experimentId, payload) => {
  try {
    const baseUrl = getBaseUrl();
    const response = await fetch(`${baseUrl}/api/ab-test/experiments/${experimentId}/update-metrics/`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      let errorMessage = "Failed to update experiment metrics";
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
    console.error("Error updating experiment metrics:", error);
    throw error;
  }
};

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
    const baseUrl = getBaseUrl();
    const response = await fetch(`${baseUrl}/api/ab-test/experiments/${experimentId}/`, {
      method: "PATCH", // <-- Use PATCH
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
 * Get all available goal metrics for A/B test experiments
 * @param {string|number} appId - App ID to include custom events
 * @returns {Promise} - API response with goal metrics
 */
export const getGoalMetrics = async (appId = null) => {
  try {
    const baseUrl = getBaseUrl();
    let url = `${baseUrl}/api/ab-test/goal-metrics/`;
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

/**
 * Get all metrics configured for a given experiment
 * @param {string|number} experimentId - The experiment ID
 * @returns {Promise} - API response with metric configs
 */
export const getMetricsByExperimentId = async (experimentId) => {
  try {
    const baseUrl = getBaseUrl();
    const response = await fetch(`${baseUrl}/api/ab-test/experiment-metrics/?experiment_id=${experimentId}`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || errorData.detail || "Failed to fetch experiment metrics");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching experiment metrics:", error);
    throw error;
  }
};
