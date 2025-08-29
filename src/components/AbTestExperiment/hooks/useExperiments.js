import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { getExperiments, getExperimentById, getExperimentByKey, updateExperiment } from "../api/abTestExperimentApi";

/**
 * Base hook for managing experiment data with common functionality
 * @param {Function} fetchFunction - The API function to call
 * @param {any} fetchParams - Parameters for the fetch function
 * @param {Object} options - Additional options
 * @returns {Object} - Common experiment data and methods
 */
const useExperimentBase = (fetchFunction, fetchParams, options = {}) => {
  const [data, setData] = useState(options.initialData || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!fetchParams) return;

    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const result = await fetchFunction(fetchParams);
      setData(result);
    } catch (err) {
      // Don't set error if request was aborted
      if (err.name !== "AbortError") {
        const errorMessage =
          err.message?.includes("authentication") || err.message?.includes("token")
            ? "Please log in to view experiments. Your session may have expired."
            : err.message || "Failed to fetch experiment data";

        setError({
          detail: errorMessage,
          type: err.message?.includes("authentication") ? "authentication" : "api",
        });
        console.error("Error fetching experiment data:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [fetchFunction, fetchParams]);

  const retryFetch = useCallback(() => {
    setError(null);
    fetchData();
  }, [fetchData]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    fetchData();

    // Cleanup function to abort pending requests
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    fetchData,
    retryFetch,
    clearError,
  };
};

/**
 * Custom hook for managing Firebase A/B Test experiments (Read-only, data comes from BigQuery)
 * @param {string} appId - The app ID (formerly project ID)
 * @returns {Object} - Experiments data and methods
 */
export const useExperiments = (appId) => {
  const {
    data: responseData,
    loading,
    error,
    fetchData: fetchExperiments,
    retryFetch,
    clearError,
  } = useExperimentBase(getExperiments, appId, { initialData: { results: [] } });

  // Extract experiments from paginated response
  const experiments = responseData?.results || [];

  /**
   * Update an existing experiment
   */
  const updateExistingExperiment = useCallback(
    async (experimentId, experimentData) => {
      if (!experimentId) return;

      setLoading(true);
      setError(null);

      try {
        const result = await updateExperiment(experimentId, experimentData);
        // Refresh experiments list
        await fetchExperiments();
        return result;
      } catch (err) {
        const errorMessage =
          err.message?.includes("authentication") || err.message?.includes("token")
            ? "Please log in to update experiments. Your session may have expired."
            : err.message || "Failed to update experiment";

        setError({
          detail: errorMessage,
          type: err.message?.includes("authentication") ? "authentication" : "api",
        });
        console.error("Error updating experiment:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchExperiments]
  );

  /**
   * Memoized experiment counts by status
   */
  const experimentCounts = useMemo(() => {
    if (!Array.isArray(experiments))
      return {
        running: 0,
        completed: 0,
        draft: 0,
        paused: 0,
        archived: 0,
        total: 0,
      };

    const counts = {
      running: 0,
      completed: 0,
      draft: 0,
      paused: 0,
      archived: 0,
      total: experiments.length,
    };

    experiments.forEach((exp) => {
      const status = (exp.status || "").toLowerCase();
      if (counts.hasOwnProperty(status)) {
        counts[status]++;
      }
    });

    return counts;
  }, [experiments]);

  return {
    experiments,
    loading,
    error,
    fetchExperiments,
    updateExperiment: updateExistingExperiment,
    retryFetch,
    clearError,
    experimentCounts,
  };
};

/**
 * Custom hook for managing a single experiment by ID
 * @param {string|number} experimentId - The experiment ID
 * @returns {Object} - Experiment data and methods
 */
export const useExperiment = (experimentId) => {
  const {
    data: experiment,
    loading,
    error,
    fetchData: fetchExperiment,
    retryFetch,
    clearError,
  } = useExperimentBase(getExperimentById, experimentId);

  return {
    experiment,
    loading,
    error,
    fetchExperiment,
    retryFetch,
    clearError,
  };
};

/**
 * Custom hook for managing a single experiment by experiment key
 * @param {string} experimentKey - The experiment key
 * @returns {Object} - Experiment data and methods
 */
export const useExperimentByKey = (experimentKey) => {
  const {
    data: experiment,
    loading,
    error,
    fetchData: fetchExperiment,
    retryFetch,
    clearError,
  } = useExperimentBase(getExperimentByKey, experimentKey);

  return {
    experiment,
    loading,
    error,
    fetchExperiment,
    retryFetch,
    clearError,
  };
};
