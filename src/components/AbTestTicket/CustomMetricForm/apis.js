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
    const selectedGame = JSON.parse(localStorage.getItem("selectedGame") || "{}");

    // Format the data according to the backend requirements
    const formattedData = {
      metric_name: data.metric_name,
      metric_category: "custom",
      event_name: data.event_name,
      event_params_key: data.event_params_key,
      event_params_value: data.event_params_value,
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
