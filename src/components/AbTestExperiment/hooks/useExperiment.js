import { useState, useEffect, useCallback, useRef } from "react";
import { getExperiments, getExperimentById, getExperimentByKey, updateExperiment } from "../api";

/**
 * Custom hook for managing Firebase A/B Test experiments (Read-only, data comes from BigQuery)
 * @param {string} appId - The app ID (formerly project ID)
 * @returns {Object} - Experiments data and methods
 */
export const useExperiments = (appId) => {
  const [experiments, setExperiments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const fetchExperiments = useCallback(async () => {
    if (!appId) return;

    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const data = await getExperiments(appId);
      setExperiments(data);
    } catch (err) {
      // Don't set error if request was aborted
      if (err.name !== "AbortError") {
        setError(err.message || "Failed to fetch experiments");
        console.error("Error fetching experiments:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [appId]);

  useEffect(() => {
    fetchExperiments();

    // Cleanup function to abort pending requests
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchExperiments]);

  const updateExistingExperiment = useCallback(
    async (experimentId, experimentData) => {
      setLoading(true);
      setError(null);

      try {
        const result = await updateExperiment(experimentId, experimentData);
        // Refresh experiments list
        await fetchExperiments();
        return result;
      } catch (err) {
        setError(err.message || "Failed to update experiment");
        console.error("Error updating experiment:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchExperiments]
  );

  const retryFetch = useCallback(() => {
    setError(null);
    fetchExperiments();
  }, [fetchExperiments]);

  return {
    experiments,
    loading,
    error,
    fetchExperiments,
    updateExperiment: updateExistingExperiment,
    retryFetch,
  };
};

/**
 * Custom hook for managing a single experiment by ID
 * @param {string|number} experimentId - The experiment ID
 * @returns {Object} - Experiment data and methods
 */
export const useExperiment = (experimentId) => {
  const [experiment, setExperiment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const fetchExperiment = useCallback(async () => {
    if (!experimentId) return;

    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const data = await getExperimentById(experimentId);
      setExperiment(data);
    } catch (err) {
      // Don't set error if request was aborted
      if (err.name !== "AbortError") {
        setError(err.message || "Failed to fetch experiment");
        console.error("Error fetching experiment:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [experimentId]);

  useEffect(() => {
    fetchExperiment();

    // Cleanup function to abort pending requests
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchExperiment]);

  const retryFetch = useCallback(() => {
    setError(null);
    fetchExperiment();
  }, [fetchExperiment]);

  return {
    experiment,
    loading,
    error,
    fetchExperiment,
    retryFetch,
  };
};

/**
 * Custom hook for managing a single experiment by experiment key
 * @param {string} experimentKey - The experiment key
 * @returns {Object} - Experiment data and methods
 */
export const useExperimentByKey = (experimentKey) => {
  const [experiment, setExperiment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const fetchExperiment = useCallback(async () => {
    if (!experimentKey) return;

    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const data = await getExperimentByKey(experimentKey);
      setExperiment(data);
    } catch (err) {
      // Don't set error if request was aborted
      if (err.name !== "AbortError") {
        setError(err.message || "Failed to fetch experiment");
        console.error("Error fetching experiment by key:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [experimentKey]);

  useEffect(() => {
    fetchExperiment();

    // Cleanup function to abort pending requests
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchExperiment]);

  const retryFetch = useCallback(() => {
    setError(null);
    fetchExperiment();
  }, [fetchExperiment]);

  return {
    experiment,
    loading,
    error,
    fetchExperiment,
    retryFetch,
  };
};
