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

  // If metric_configs already exists in formData, use it
  if (formData.metric_configs && Array.isArray(formData.metric_configs)) {
    metric_configs = formData.metric_configs
      .map((cfg) => ({
        metric_id: cfg.metric_id || cfg.metric || cfg.id,
        role: cfg.role,
      }))
      .filter((cfg) => cfg.metric_id && cfg.role);
  } else {
    // Fallback: build from primary/secondary fields if present
    if (formData.primary_metric) {
      metric_configs.push({
        metric_id: formData.primary_metric,
        role: "primary",
      });
    }
    if (Array.isArray(formData.secondary_metrics)) {
      formData.secondary_metrics.forEach((mid) => {
        metric_configs.push({
          metric_id: mid,
          role: "secondary",
        });
      });
    }
  }

  // Create clean payload without redundant fields
  const cleanPayload = {
    experiment_key: formData.experiment_key,
    name: formData.name,
    description: formData.description,
    source: formData.source,
    targeting: formData.targeting,
    status: formData.status,
    type: formData.type,
    start_date: formData.start_date,
    end_date: formData.end_date,
    metric_configs,
  };

  // Remove undefined/null values
  Object.keys(cleanPayload).forEach((key) => {
    if (cleanPayload[key] === undefined || cleanPayload[key] === null) {
      delete cleanPayload[key];
    }
  });

  return cleanPayload;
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
    // Try the new dedicated endpoint first
    const response = await fetch(`${baseUrl}/api/ab-test/experiment-metrics/by-experiment/${experimentId}/`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      let errorMessage = "Failed to fetch experiment metrics";
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.detail || errorData.error || errorMessage;
      } catch (parseError) {
        // If JSON parsing fails, use status text
        errorMessage = response.statusText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching experiment metrics:", error);
    throw error;
  }
};

/**
 * Update experiment metrics with comprehensive validation and error handling
 *
 * @param {string|number} experimentId - The experiment ID
 * @param {Object} payload - Payload containing metric_configs array
 * @param {Array} payload.metric_configs - Array of metric configurations
 * @param {Object} options - Additional options
 * @param {boolean} options.validatePayload - Whether to validate payload before sending (default: true)
 * @param {boolean} options.throwOnValidationError - Whether to throw on validation errors (default: true)
 * @returns {Promise<Object>} - API response with updated metrics
 *
 * @example
 * // Basic usage
 * await updateExperimentMetrics(123, {
 *   metric_configs: [
 *     { metric_id: 1, role: 'primary' },
 *     { metric_id: 2, role: 'secondary' }
 *   ]
 * });
 *
 * // With validation disabled
 * await updateExperimentMetrics(123, payload, { validatePayload: false });
 *
 * @throws {Error} When experimentId is invalid
 * @throws {Error} When payload validation fails
 * @throws {Error} When API request fails
 */
export const updateExperimentMetrics = async (experimentId, payload, options = {}) => {
  const { validatePayload = true, throwOnValidationError = true } = options;

  // Input validation
  if (!experimentId) {
    throw new Error("Experiment ID is required");
  }

  if (!payload || typeof payload !== "object") {
    throw new Error("Payload must be a valid object");
  }

  // Validate payload structure if enabled
  if (validatePayload) {
    const validationResult = validateExperimentMetricsPayload(payload);
    if (!validationResult.isValid) {
      const errorMessage = `Invalid payload: ${validationResult.errors.join(", ")}`;
      console.error("Payload validation failed:", validationResult.errors);

      if (throwOnValidationError) {
        throw new Error(errorMessage);
      } else {
        console.warn("Payload validation failed, but continuing with request:", errorMessage);
      }
    }
  }

  try {
    const baseUrl = getBaseUrl();
    // Use the new bulk update endpoint
    const response = await fetch(`${baseUrl}/api/ab-test/experiment-metrics/bulk-update/${experimentId}/`, {
      method: "PUT",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      let errorMessage = "Failed to update experiment metrics";
      let errorDetails = null;

      try {
        const errorData = await response.json();
        errorDetails = errorData;

        // Prioritize error messages
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.non_field_errors) {
          errorMessage = Array.isArray(errorData.non_field_errors)
            ? errorData.non_field_errors.join(", ")
            : errorData.non_field_errors;
        }
      } catch (parseError) {
        // If JSON parsing fails, use status text
        errorMessage = response.statusText || errorMessage;
      }

      const error = new Error(errorMessage);
      error.status = response.status;
      error.details = errorDetails;
      throw error;
    }

    const result = await response.json();

    // Log success for debugging
    console.log(`Successfully updated metrics for experiment ${experimentId}:`, {
      updatedCount: payload.metric_configs?.length || 0,
      response: result,
    });

    return result;
  } catch (error) {
    // Don't log if it's a validation error we already handled
    if (!error.message.includes("Invalid payload:")) {
      console.error("Error updating experiment metrics:", {
        experimentId,
        payload,
        error: error.message,
        status: error.status,
        details: error.details,
      });
    }
    throw error;
  }
};

/**
 * Helper function to validate metric config data
 * @param {Object} config - Metric config object
 * @returns {Object} - Validation result { isValid: boolean, errors: Array }
 */
export const validateMetricConfig = (config) => {
  const errors = [];

  if (!config.metric_id && !config.metric) {
    errors.push("Metric is required");
  }

  if (!config.role) {
    errors.push("Role is required");
  } else if (!["primary", "secondary"].includes(config.role)) {
    errors.push("Role must be 'primary' or 'secondary'");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate experiment metrics payload structure
 * @param {Object} payload - The payload to validate
 * @returns {Object} - Validation result { isValid: boolean, errors: Array }
 */
export const validateExperimentMetricsPayload = (payload) => {
  const errors = [];

  // Check if payload has metric_configs
  if (!payload.metric_configs) {
    errors.push("metric_configs array is required");
    return { isValid: false, errors };
  }

  // Check if metric_configs is an array
  if (!Array.isArray(payload.metric_configs)) {
    errors.push("metric_configs must be an array");
    return { isValid: false, errors };
  }

  // Validate each metric config
  const seenRoles = new Set();
  const seenMetricIds = new Set();

  payload.metric_configs.forEach((config, index) => {
    const configValidation = validateMetricConfig(config);

    if (!configValidation.isValid) {
      configValidation.errors.forEach((error) => {
        errors.push(`Config ${index + 1}: ${error}`);
      });
    }

    // Check for duplicate roles (only one primary allowed)
    if (config.role === "primary") {
      if (seenRoles.has("primary")) {
        errors.push(`Config ${index + 1}: Only one primary metric is allowed`);
      }
      seenRoles.add("primary");
    }

    // Check for duplicate metric IDs
    const metricId = config.metric_id || config.metric;
    if (metricId && seenMetricIds.has(metricId)) {
      errors.push(`Config ${index + 1}: Duplicate metric ID ${metricId}`);
    }
    seenMetricIds.add(metricId);
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};
