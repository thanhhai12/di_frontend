import { useState, useEffect } from 'react';
import { getExperiments, getExperimentById, updateExperiment, deleteExperiment } from '../api';

/**
 * Custom hook for managing Firebase A/B Test experiments (Read-only, data comes from BigQuery)
 * @param {string} projectId - The Firebase project ID
 * @returns {Object} - Experiments data and methods
 */
export const useExperiments = (projectId) => {
  const [experiments, setExperiments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchExperiments = async () => {
    if (!projectId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await getExperiments(projectId);
      setExperiments(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch experiments');
      console.error('Error fetching experiments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiments();
  }, [projectId]);

  const updateExistingExperiment = async (experimentId, experimentData) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await updateExperiment(experimentId, experimentData);
      // Refresh experiments list
      await fetchExperiments();
      return result;
    } catch (err) {
      setError(err.message || 'Failed to update experiment');
      console.error('Error updating experiment:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    experiments,
    loading,
    error,
    fetchExperiments,
    updateExperiment: updateExistingExperiment
  };
};

/**
 * Custom hook for managing a single experiment
 * @param {string} experimentId - The experiment ID
 * @returns {Object} - Experiment data and methods
 */
export const useExperiment = (experimentId) => {
  const [experiment, setExperiment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchExperiment = async () => {
    if (!experimentId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await getExperimentById(experimentId);
      setExperiment(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch experiment');
      console.error('Error fetching experiment:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiment();
  }, [experimentId]);

  return {
    experiment,
    loading,
    error,
    fetchExperiment
  };
};
