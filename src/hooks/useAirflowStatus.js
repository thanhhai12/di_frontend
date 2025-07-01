/**
 * Custom React Hook for Airflow Status Polling
 * Provides real-time status updates for DAG runs
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { getDagRunStatus } from '../services/api/airflowApi';

export const useAirflowStatus = (dagId, dagRunId, options = {}) => {
  const {
    pollingInterval = 5000, // 5 seconds
    autoStart = true,
    onStatusChange,
  } = options;

  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);
  const mountedRef = useRef(true);

  const fetchStatus = useCallback(async () => {
    if (!dagId || !dagRunId) return;
    
    try {
      setError(null);
      const statusData = await getDagRunStatus(dagId, dagRunId);
      
      if (mountedRef.current) {
        setStatus(statusData);
        if (onStatusChange) {
          onStatusChange(statusData);
        }
        
        // Stop polling if DAG run is in final state
        if (['success', 'failed', 'skipped'].includes(statusData.state?.toLowerCase())) {
          stopPolling();
        }
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message);
      }
    }
  }, [dagId, dagRunId, onStatusChange]);

  const startPolling = useCallback(() => {
    if (intervalRef.current) return; // Already polling
    
    setLoading(true);
    fetchStatus(); // Initial fetch
    
    intervalRef.current = setInterval(fetchStatus, pollingInterval);
  }, [fetchStatus, pollingInterval]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setLoading(false);
  }, []);

  // Auto-start polling if enabled
  useEffect(() => {
    if (autoStart && dagId && dagRunId) {
      startPolling();
    }
    
    return () => {
      stopPolling();
    };
  }, [autoStart, dagId, dagRunId, startPolling, stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      stopPolling();
    };
  }, [stopPolling]);

  return {
    status,
    loading,
    error,
    startPolling,
    stopPolling,
    isPolling: !!intervalRef.current,
  };
};
