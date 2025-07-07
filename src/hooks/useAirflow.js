/**
 * Custom React Hook for Airflow Operations
 * Provides reusable logic for DAG operations with loading states and error handling
 */

import { useState, useCallback } from 'react';
import { 
  getAirflowToken, 
  triggerDagRun, 
  getDag, 
  getDagRunStatus, 
  getDagRuns,
  airflowTriggers 
} from '../services/api/airflowApi';

export const useAirflow = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const executeAirflowOperation = useCallback(async (operation) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await operation();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const triggerDag = useCallback(async (dagId, config = {}) => {
    return executeAirflowOperation(() => triggerDagRun(dagId, config));
  }, [executeAirflowOperation]);

  const getDagInfo = useCallback(async (dagId) => {
    return executeAirflowOperation(() => getDag(dagId));
  }, [executeAirflowOperation]);

  const getDagRunInfo = useCallback(async (dagId, dagRunId) => {
    return executeAirflowOperation(() => getDagRunStatus(dagId, dagRunId));
  }, [executeAirflowOperation]);

  const getAllDagRuns = useCallback(async (dagId, params = {}) => {
    return executeAirflowOperation(() => getDagRuns(dagId, params));
  }, [executeAirflowOperation]);

  // Pre-configured triggers
  const triggerDimAppInfo = useCallback(async (projectData) => {
    return executeAirflowOperation(() => airflowTriggers.triggerDimAppInfo(projectData));
  }, [executeAirflowOperation]);

  const triggerCustomEvent = useCallback(async (eventData) => {
    return executeAirflowOperation(() => airflowTriggers.triggerCustomEvent(eventData));
  }, [executeAirflowOperation]);

  const triggerCustomMetric = useCallback(async (metricData) => {
    return executeAirflowOperation(() => airflowTriggers.triggerCustomMetric(metricData));
  }, [executeAirflowOperation]);

  return {
    loading,
    error,
    triggerDag,
    getDagInfo,
    getDagRunInfo,
    getAllDagRuns,
    triggerDimAppInfo,
    triggerCustomEvent,
    triggerCustomMetric, // kept for backward compatibility
    clearError: () => setError(null),
  };
};
