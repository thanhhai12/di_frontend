import { useState, useCallback } from 'react';
import { triggerCustomEventDag } from '../api/customEventApi';

/**
 * Custom hook for handling DAG operations for custom events
 * Provides shared logic for triggering DAGs across components
 */
export const useCustomEventDag = (toast) => {
  const [triggeringStates, setTriggeringStates] = useState({});

  /**
   * Get the appropriate DAG ID based on environment
   */
  const getDagId = useCallback(() => {
    const environment = window.env?.ENVIRONMENT;
    return environment === "DEV" 
      ? "ingame_custom_events_analytics_pipeline_dev" 
      : "ingame_custom_events_analytics_pipeline";
  }, []);

  /**
   * Prepare DAG parameters from metric data
   */
  const prepareDagParams = useCallback((metricData) => {
    return {
      metric_id: metricData.metric_id,
      start_date: metricData.start_date,
      app: metricData.app || null,
    };
  }, []);

  /**
   * Validate DAG parameters
   */
  const validateDagParams = useCallback((dagParams) => {
    if (!dagParams.app) {
      throw new Error("No valid app ID available for DAG trigger");
    }
    if (!dagParams.metric_id) {
      throw new Error("No valid metric ID available for DAG trigger");
    }
    if (!dagParams.start_date) {
      throw new Error("No valid start date available for DAG trigger");
    }
  }, []);

  /**
   * Trigger DAG for a single metric
   * @param {Object} metricData - The metric data containing metric_id, start_date, app
   * @param {string|number} trackingId - Unique ID for tracking the operation state (optional)
   * @returns {Promise<void>}
   */
  const triggerDag = useCallback(async (metricData, trackingId = null) => {
    // Set loading state if tracking ID provided
    if (trackingId !== null) {
      setTriggeringStates(prev => ({ ...prev, [trackingId]: true }));
    }

    try {
      // Prepare and validate parameters
      const dagParams = prepareDagParams(metricData);
      validateDagParams(dagParams);

      // Get DAG ID and trigger
      const dagId = getDagId();
      await triggerCustomEventDag(dagId, dagParams);

      // Show success message
      toast?.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: 'DAG triggered successfully',
        life: 3000
      });

      return { success: true };
    } catch (error) {
      console.error('Error triggering DAG:', error);
      
      // Show error message
      toast?.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error.message || 'Failed to trigger DAG',
        life: 3000
      });

      return { success: false, error: error.message };
    } finally {
      // Clear loading state if tracking ID provided
      if (trackingId !== null) {
        setTriggeringStates(prev => ({ ...prev, [trackingId]: false }));
      }
    }
  }, [prepareDagParams, validateDagParams, getDagId, toast]);

  /**
   * Check if a specific operation is in progress
   */
  const isTriggering = useCallback((trackingId) => {
    return triggeringStates[trackingId] || false;
  }, [triggeringStates]);

  /**
   * Check if any DAG operation is in progress
   */
  const isAnyTriggering = useCallback(() => {
    return Object.values(triggeringStates).some(state => state === true);
  }, [triggeringStates]);

  /**
   * Clear all triggering states
   */
  const clearTriggeringStates = useCallback(() => {
    setTriggeringStates({});
  }, []);

  return {
    triggerDag,
    isTriggering,
    isAnyTriggering,
    clearTriggeringStates,
    getDagId,
    prepareDagParams,
    validateDagParams
  };
};

export default useCustomEventDag;
