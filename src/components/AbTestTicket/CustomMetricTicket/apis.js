/*
  APIs for Custom Metric Report
*/

export const fetchProjects = async () => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(`${base_url}/api/game-list/projects`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch projects");
    }

    const data = await response.json();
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

export const fetchCustomMetrics = async () => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(`${base_url}/api/ab-test/metrics/`, {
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
    return data.map((metric) => ({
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
    const selectedGame = JSON.parse(localStorage.getItem("selectedGame") || "{}");    // Format the data according to the backend requirements
    const formattedData = {
      metric_name: data.metric_name,
      metric_category: "custom",
      event_name: data.event_name,
      event_params: data.event_params || null, // Array of {event_params_key, event_params_value} objects
      sql: data.sql,
      start_date: data.start_date ? data.start_date.toISOString().split("T")[0] : null,
      app: selectedGame.id,
    };

    const response = await fetch(`${base_url}/api/ab-test/metrics/`, {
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

export const fetchAllEventData = async (firebaseAppId) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(
      `${base_url}/api/ab-test/event_params?firebase_app_id=${encodeURIComponent(firebaseAppId)}`,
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
      throw new Error(errorData.detail || "Failed to fetch event data");
    }

    return await response.json();
  } catch (error) {
    throw new Error(`Failed to fetch all event data: ${error.message}`);
  }
};

export const fetchEventNames = async (firebaseAppId) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(
      `${base_url}/api/ab-test/event_params?firebase_app_id=${encodeURIComponent(firebaseAppId)}`,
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
      throw new Error(errorData.detail || "Failed to fetch event data");
    }

    const data = await response.json();
    
    // Extract unique event names
    const uniqueEvents = [...new Set(data.map(item => item.event_name))];
    return uniqueEvents.map(eventName => ({
      label: eventName,
      value: eventName,
    }));
  } catch (error) {
    throw new Error(`Failed to fetch event names: ${error.message}`);
  }
};

export const fetchEventParameters = async (firebaseAppId, eventName) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(
      `${base_url}/api/ab-test/event_params?firebase_app_id=${encodeURIComponent(firebaseAppId)}`,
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
      throw new Error(errorData.detail || "Failed to fetch event data");
    }

    const data = await response.json();
    
    // Filter by event name and extract unique parameter keys
    const eventParams = data.filter(item => item.event_name === eventName);
    const uniqueParams = [...new Set(eventParams.map(item => item.event_params_key))];
    
    return uniqueParams.map(paramKey => ({
      label: paramKey,
      value: paramKey,
    }));
  } catch (error) {
    throw new Error(`Failed to fetch event parameters: ${error.message}`);
  }
};

export const fetchParameterValues = async (firebaseAppId, eventName, parameterKey) => {
  try {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem("userToken");

    const response = await fetch(
      `${base_url}/api/ab-test/event_params?firebase_app_id=${encodeURIComponent(firebaseAppId)}`,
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
      throw new Error(errorData.detail || "Failed to fetch event data");
    }

    const data = await response.json();
    
    // Filter by event name and parameter key, then extract unique values
    const paramValues = data.filter(item => 
      item.event_name === eventName && item.event_params_key === parameterKey
    );
    const uniqueValues = [...new Set(paramValues.map(item => item.event_params_value))];
    
    return uniqueValues.map(value => ({
      label: value,
      value: value,
    }));
  } catch (error) {
    throw new Error(`Failed to fetch parameter values: ${error.message}`);
  }
};
