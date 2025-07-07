/**
 * Airflow API Service
 * Centralized service for all Airflow-related API calls
 */

const BASE_URL = window.env?.API_URL || '';

/**
 * Get Airflow authentication token
 * Uses the same logic as customEventApi for consistency
 * @param {string} username - Airflow username (defaults to "admin")
 * @param {string} password - Airflow password (defaults to "inwave2022")
 * @returns {Promise<string>} Authentication token
 */
export const getAirflowToken = async (username = "admin", password = "inwave2022") => {
  try {
    const token = localStorage.getItem("userToken");
    
    const response = await fetch(
      `${BASE_URL}/api/dag-configs/get-airflow-token?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
      }
    );
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to fetch Airflow token");
    }
    
    const data = await response.json();
    return data.token;
  } catch (error) {
    console.error('Error getting Airflow token:', error);
    throw new Error(`Failed to get Airflow token: ${error.message}`);
  }
};

/**
 * Alias for getAirflowToken to match naming convention in customEventApi
 * @param {string} username - Airflow username (defaults to "admin")
 * @param {string} password - Airflow password (defaults to "inwave2022")
 * @returns {Promise<string>} Authentication token
 */
export const fetchAirflowToken = getAirflowToken;

/**
 * Trigger an Airflow DAG run
 * @param {string} dagId - DAG identifier
 * @param {Object} config - Configuration object to pass to the DAG
 * @param {string} token - Airflow authentication token
 * @returns {Promise<Object>} DAG run response
 */
export const triggerDagRun = async (dagId, config = {}, token = null) => {
  try {
    // Get token if not provided
    const authToken = token || await getAirflowToken();
    const userToken = localStorage.getItem("userToken");
    
    const response = await fetch(
      `${BASE_URL}/api/dag-configs/trigger-dagrun/${dagId}/?token=${encodeURIComponent(authToken)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${userToken}`,
        },
        body: JSON.stringify({
          logical_date: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
          conf: config,
        }),
      }
    );
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: response.statusText }));
      throw new Error(errorData.detail || `Failed to trigger DAG run: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Error triggering DAG ${dagId}:`, error);
    throw new Error(`Failed to trigger DAG ${dagId}: ${error.message}`);
  }
};

/**
 * Get DAG information
 * Note: This endpoint is not implemented in the backend yet
 * @param {string} dagId - DAG identifier
 * @param {string} token - Airflow authentication token
 * @returns {Promise<Object>} DAG information
 */
export const getDag = async (dagId, token = null) => {
  // TODO: Implement this endpoint in the backend
  throw new Error('getDag endpoint not implemented in backend yet');
  
  // try {
  //   const authToken = token || await getAirflowToken();
  //   
  //   const response = await fetch(
  //     `${BASE_URL}/api/dag-management/airflow-get-dag/${dagId}/?token=${encodeURIComponent(authToken)}`
  //   );
  //   
  //   if (!response.ok) {
  //     throw new Error(`Failed to get DAG info: ${response.statusText}`);
  //   }
  //   
  //   return await response.json();
  // } catch (error) {
  //   console.error(`Error getting DAG ${dagId}:`, error);
  //   throw error;
  // }
};

/**
 * Get DAG run status
 * Note: This endpoint is not implemented in the backend yet
 * @param {string} dagId - DAG identifier
 * @param {string} dagRunId - DAG run identifier
 * @param {string} token - Airflow authentication token
 * @returns {Promise<Object>} DAG run status
 */
export const getDagRunStatus = async (dagId, dagRunId, token = null) => {
  // TODO: Implement this endpoint in the backend
  throw new Error('getDagRunStatus endpoint not implemented in backend yet');
  
  // try {
  //   const authToken = token || await getAirflowToken();
  //   
  //   const response = await fetch(
  //     `${BASE_URL}/api/dag-management/airflow-get-dag-run/${dagId}/${dagRunId}/?token=${encodeURIComponent(authToken)}`
  //   );
  //   
  //   if (!response.ok) {
  //     throw new Error(`Failed to get DAG run status: ${response.statusText}`);
  //   }
  //   
  //   return await response.json();
  // } catch (error) {
  //   console.error(`Error getting DAG run status ${dagId}/${dagRunId}:`, error);
  //   throw error;
  // }
};

/**
 * Get all DAG runs for a specific DAG
 * Note: This endpoint is not implemented in the backend yet
 * @param {string} dagId - DAG identifier
 * @param {Object} params - Query parameters (limit, offset, etc.)
 * @param {string} token - Airflow authentication token
 * @returns {Promise<Object>} DAG runs list
 */
export const getDagRuns = async (dagId, params = {}, token = null) => {
  // TODO: Implement this endpoint in the backend
  throw new Error('getDagRuns endpoint not implemented in backend yet');
  
  // try {
  //   const authToken = token || await getAirflowToken();
  //   const queryString = new URLSearchParams(params).toString();
  //   
  //   const response = await fetch(
  //     `${BASE_URL}/api/dag-management/airflow-get-dag-runs/${dagId}/?token=${encodeURIComponent(authToken)}&${queryString}`
  //   );
  //   
  //   if (!response.ok) {
  //     throw new Error(`Failed to get DAG runs: ${response.statusText}`);
  //   }
  //   
  //   return await response.json();
  // } catch (error) {
  //   console.error(`Error getting DAG runs for ${dagId}:`, error);
  //   throw error;
  // }
};

// Pre-configured DAG triggers for common use cases
export const airflowTriggers = {
  /**
   * Trigger dim_app_info DAG for project creation
   */
  triggerDimAppInfo: async (projectData) => {
    return await triggerDagRun('dim_app_info_pipeline', {
      project_id: projectData.id,
      app_project_id: projectData.app_project_id,
      timestamp: new Date().toISOString(),
    });
  },

  /**
   * Trigger custom event DAG
   */
  triggerCustomEvent: async (eventData) => {
    return await triggerDagRun('ingame_custom_events_analytics_pipeline', {
      metric_id: eventData.metric_id,
      metric_name: eventData.metric_name,
      event_name: eventData.event_name,
      app: eventData.app,
      start_date: eventData.start_date,
    });
  },

  /**
   * @deprecated Use triggerCustomEvent instead
   * Trigger custom metric DAG (kept for backward compatibility)
   */
  triggerCustomMetric: async (metricData) => {
    return await triggerDagRun('ingame_custom_events_analytics_pipeline', {
      metric_id: metricData.metric_id,
      metric_name: metricData.metric_name,
      event_name: metricData.event_name,
      app: metricData.app,
      start_date: metricData.start_date,
    });
  },
};
