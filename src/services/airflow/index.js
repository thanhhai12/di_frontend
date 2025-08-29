/**
 * Airflow API Service
 * Centralized service for all Airflow-related API calls
 */

import { getBaseUrl } from "@/services/core";

class AirflowService {
  constructor(baseUrl = null) {
    this.baseUrl = baseUrl || getBaseUrl();
  }

  /**
   * Get Airflow authentication token
   * @param {string} username - Airflow username (optional, uses backend defaults if not provided)
   * @param {string} password - Airflow password (optional, uses backend defaults if not provided)
   * @returns {Promise<string>} Authentication token
   */
  async getToken(username = null, password = null) {
    try {
      const userToken = localStorage.getItem("userToken");
      let url = `${this.baseUrl}/api/dag-configs/get-airflow-token`;

      // Add credentials as query params if provided
      const params = new URLSearchParams();
      if (username) params.append("username", username);
      if (password) params.append("password", password);

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${userToken}`,
        },
      });

      if (!response.ok) {
        const responseText = await response.text();
        let errorMessage = "Failed to fetch Airflow token";
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.detail || errorMessage;
        } catch (jsonError) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          console.error("Non-JSON response received:", responseText.substring(0, 500));
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      // Validate that we have a token
      if (!data || !data.token) {
        throw new Error("Token not found in response");
      }

      // Ensure token is a string and not empty
      const airflowToken = String(data.token).trim();
      if (!airflowToken) {
        throw new Error("Token is empty");
      }

      if (import.meta.env.DEV) {
        console.log("✅ Airflow token retrieved successfully");
      }
      return airflowToken;
    } catch (error) {
      console.error("❌ Error getting Airflow token:", error);
      throw new Error(`Failed to get Airflow token: ${error.message}`);
    }
  }

  /**
   * Trigger an Airflow DAG run
   * @param {string} dagId - DAG identifier
   * @param {Object} config - Configuration object to pass to the DAG
   * @param {string} token - Airflow authentication token (optional, will fetch if not provided)
   * @returns {Promise<Object>} DAG run response
   */
  async triggerDagRun(dagId, config = {}, token = null) {
    try {
      // Get token if not provided
      const authToken = token || (await this.getToken());
      const userToken = localStorage.getItem("userToken");

      const url = `${this.baseUrl}/api/dag-configs/trigger-dagrun/${dagId}/?token=${encodeURIComponent(authToken)}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${userToken}`,
        },
        body: JSON.stringify({
          logical_date: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
          conf: config,
        }),
      });

      if (!response.ok) {
        const responseText = await response.text();
        let errorMessage = `Failed to trigger DAG run: ${response.statusText}`;
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.detail || errorMessage;
        } catch (jsonError) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          console.error("triggerDagRun - Non-JSON response received:", responseText.substring(0, 500));
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      if (import.meta.env.DEV) {
        console.log(`✅ DAG ${dagId} triggered successfully:`, data.dag_run_id);
      }
      return data;
    } catch (error) {
      throw new Error(`Failed to trigger DAG ${dagId}: ${error.message}`);
    }
  }

  // TODO: The following methods are placeholders for future backend implementation
  
  /**
   * Get DAG information
   * Note: This endpoint is not implemented in the backend yet
   * @param {string} dagId - DAG identifier
   * @param {string} token - Airflow authentication token
   * @returns {Promise<Object>} DAG information
   */
  /* 
  async getDag(dagId, token = null) {
    // TODO: Implement this endpoint in the backend
    throw new Error("getDag endpoint not implemented in backend yet");
  }
  */

  /**
   * Get DAG run status
   * Note: This endpoint is not implemented in the backend yet
   * @param {string} dagId - DAG identifier
   * @param {string} dagRunId - DAG run identifier
   * @param {string} token - Airflow authentication token
   * @returns {Promise<Object>} DAG run status
   */
  /*
  async getDagRunStatus(dagId, dagRunId, token = null) {
    // TODO: Implement this endpoint in the backend
    throw new Error("getDagRunStatus endpoint not implemented in backend yet");
  }
  */

  /**
   * Get all DAG runs for a specific DAG
   * Note: This endpoint is not implemented in the backend yet
   * @param {string} dagId - DAG identifier
   * @param {Object} params - Query parameters (limit, offset, etc.)
   * @param {string} token - Airflow authentication token
   * @returns {Promise<Object>} DAG runs list
   */
  /*
  async getDagRuns(dagId, params = {}, token = null) {
    // TODO: Implement this endpoint in the backend
    throw new Error("getDagRuns endpoint not implemented in backend yet");
  }
  */
}

// Create a default instance
const airflowService = new AirflowService();

// Export the class and default instance
export { AirflowService };
export default airflowService;

// Legacy function exports for backward compatibility
export const getAirflowToken = (username, password) => airflowService.getToken(username, password);
export const triggerDagRun = (dagId, config, token) => airflowService.triggerDagRun(dagId, config, token);
export const getDag = (dagId, token) => airflowService.getDag(dagId, token);
export const getDagRunStatus = (dagId, dagRunId, token) => airflowService.getDagRunStatus(dagId, dagRunId, token);
export const getDagRuns = (dagId, params, token) => airflowService.getDagRuns(dagId, params, token);
