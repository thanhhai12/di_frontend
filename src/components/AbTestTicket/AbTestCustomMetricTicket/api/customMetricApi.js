/*
  APIs for Custom Metric Report
*/
import { projectApi } from "../../../ProjectManagement/api";

// Reuse fetchProjects from ProjectManagement API module
export const fetchProjects = async () => {
  try {
    const data = await projectApi.getAll();
    return data.map((project) => ({
      label: project.app_project_id,
      value: project.id,
    }));
  } catch (error) {
    throw new Error(`Failed to fetch projects: ${error.message}`);
  }
};

export const fetchAirflowToken = async () => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(
      `${base_url}/api/dag-configs/get-airflow-token?username=${encodeURIComponent(
        "admin"
      )}&password=${encodeURIComponent("inwave2022")}`,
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
    throw new Error(`Failed to get Airflow token: ${error.message}`);
  }
};

export const triggerCustomMetricDag = async (dagId, formData, airflowToken) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(
      `${base_url}/api/dag-configs/trigger-dagrun/${dagId}/?token=${encodeURIComponent(airflowToken)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          logical_date: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
          conf: formData,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to trigger DAG");
    }

    return response.json();
  } catch (error) {
    throw new Error(`Failed to trigger DAG: ${error.message}`);
  }
};

// If appId is provided, fetch custom metrics for that app. If not, fetch all custom metrics for all apps.
export const fetchCustomMetrics = async (appId) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");
    let url = `${base_url}/api/ab-test/metrics?metric_category=custom`;
    if (appId) {
      url += `&app=${encodeURIComponent(appId)}`;
    }
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to fetch custom metrics");
    }

    const data = await response.json();
    // Support paginated response (with 'results') or direct array
    const metrics = Array.isArray(data) ? data : Array.isArray(data.results) ? data.results : [];
    return metrics.map((metric) => ({
      ...metric,
      label: metric.metric_name,
      value: metric.metric_id,
    }));
  } catch (error) {
    throw new Error(`Failed to fetch custom metrics: ${error.message}`);
  }
};

export const fetchMetricDetails = async (metricId) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(`${base_url}/api/ab-test/metrics/${metricId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to fetch metric details");
    }

    return response.json();
  } catch (error) {
    throw new Error(`Failed to fetch metric details: ${error.message}`);
  }
};

export const createCustomMetric = async (data) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    // Format the data according to the backend requirements
    const formattedData = {
      metric_name: data.metric_name,
      metric_category: "custom",
      event_name: data.event_name,
      event_params: data.event_params || null,
      sql: data.sql,
      start_date: data.start_date ? data.start_date.toISOString().split("T")[0] : null,
      app: data.selectedApp.id,
      agg: data.aggregation_method,
    };

    const response = await fetch(`${base_url}/api/ab-test/metrics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify(formattedData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to create custom metric");
    }

    return response.json();
  } catch (error) {
    throw new Error(`Failed to create custom metric: ${error.message}`);
  }
};

export const fetchEventNames = async (firebaseAppId) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");
    const url = `${base_url}/api/ab-test/event-names?firebase_app_id=${encodeURIComponent(firebaseAppId)}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to fetch event names");
    }
    const data = await response.json();

    // The new API returns {"event_names": [...]} format
    if (!data || typeof data !== "object") {
      throw new Error("Invalid response format: expected object");
    }

    if (!data.hasOwnProperty("event_names")) {
      throw new Error("Invalid response format: missing event_names property");
    }

    if (!Array.isArray(data.event_names)) {
      throw new Error("Invalid response format: event_names is not an array");
    }

    return data.event_names.map((eventName) => ({
      label: eventName,
      value: eventName,
    }));
  } catch (error) {
    throw new Error(`Failed to fetch event names: ${error.message}`);
  }
};

export const fetchEventParameters = async (firebaseAppId, eventName) => {
  try {
    // Validate required parameters
    if (
      !firebaseAppId ||
      !eventName ||
      firebaseAppId === null ||
      firebaseAppId === undefined ||
      firebaseAppId === "" ||
      eventName === null ||
      eventName === undefined ||
      eventName === "" ||
      (typeof eventName === "string" && eventName.trim() === "")
    ) {
      throw new Error("Both firebaseAppId and eventName are required and cannot be empty");
    }

    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(
      `${base_url}/api/ab-test/event-params?firebase_app_id=${encodeURIComponent(
        firebaseAppId
      )}&event_name=${encodeURIComponent(eventName)}`,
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
      throw new Error(errorData.detail || "Failed to fetch event parameters");
    }

    const data = await response.json();

    // Extract unique parameter keys from the event parameters
    const uniqueParams = [...new Set(data.map((item) => item.event_params_key))];

    return uniqueParams.map((paramKey) => ({
      label: paramKey,
      value: paramKey,
    }));
  } catch (error) {
    throw new Error(`Failed to fetch event parameters: ${error.message}`);
  }
};

export const fetchParameterValues = async (firebaseAppId, eventName, parameterKey) => {
  try {
    // Validate required parameters
    if (
      !firebaseAppId ||
      !eventName ||
      !parameterKey ||
      firebaseAppId === null ||
      firebaseAppId === undefined ||
      firebaseAppId === "" ||
      eventName === null ||
      eventName === undefined ||
      eventName === "" ||
      parameterKey === null ||
      parameterKey === undefined ||
      parameterKey === "" ||
      (typeof eventName === "string" && eventName.trim() === "") ||
      (typeof parameterKey === "string" && parameterKey.trim() === "")
    ) {
      throw new Error("firebaseAppId, eventName, and parameterKey are all required and cannot be empty");
    }

    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(
      `${base_url}/api/ab-test/event-params?firebase_app_id=${encodeURIComponent(
        firebaseAppId
      )}&event_name=${encodeURIComponent(eventName)}`,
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
      throw new Error(errorData.detail || "Failed to fetch parameter values");
    }

    const data = await response.json();

    // Filter by parameter key and extract unique values
    const paramValues = data.filter((item) => item.event_params_key === parameterKey);
    const uniqueValues = [...new Set(paramValues.map((item) => item.event_params_value))];

    return uniqueValues.map((value) => ({
      label: value,
      value: value,
    }));
  } catch (error) {
    throw new Error(`Failed to fetch parameter values: ${error.message}`);
  }
};

export const validateSqlQuery = async (sqlQuery, projectId, firebaseAppId, eventName, startDate) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(`${base_url}/api/ab-test/validate-sql`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({
        sql: sqlQuery,
        project_id: projectId,
        firebase_app_id: firebaseAppId,
        event_name: eventName,
        start_date: startDate,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to validate SQL query");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(`Failed to validate SQL query: ${error.message}`);
  }
};

// Updated API Functions for separate event endpoints
//
// API Endpoints:
// GET /api/ab-test/event-names/?firebase_app_id=xxx - Returns {"event_names": ["event1", "event2", ...]} for the app
// GET /api/ab-test/event-params/?firebase_app_id=xxx&event_name=yyy - Returns event parameters for specific event
// POST /api/ab-test/validate-sql/ - Validates SQL queries using BigQuery dry run
//
// All endpoints require IsAuthenticated permission

// Add update and delete API functions for custom metrics
// Note: updateCustomMetric and deleteCustomMetric expect the Django PK 'id' as the first argument, not 'metric_id'.
export const updateCustomMetric = async (metricId, data) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");
    const response = await fetch(`${base_url}/api/ab-test/metrics/${metricId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to update custom metric");
    }
    return response.json();
  } catch (error) {
    throw new Error(`Failed to update custom metric: ${error.message}`);
  }
};

export const deleteCustomMetric = async (metricId) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");
    const response = await fetch(`${base_url}/api/ab-test/metrics/${metricId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to delete custom metric");
    }
    return true;
  } catch (error) {
    throw new Error(`Failed to delete custom metric: ${error.message}`);
  }
};
