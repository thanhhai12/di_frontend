import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Divider } from "primereact/divider";
import { Message } from "primereact/message";
import { InputNumber } from "primereact/inputnumber";

const CustomMetricForm = ({ onClose }) => {
  const [formData, setFormData] = useState({
    project_id: "",
    event_name: "",
    event_params_key: "",
    event_params_value: "",
    agg: "COUNT",
    metric_id: "",
    sql: "",
    start_date: null,
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const aggOptions = [
    { label: "COUNT", value: "COUNT" },
    { label: "SUM", value: "SUM" },
    { label: "AVG", value: "AVG" },
  ];

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoadingProjects(true);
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
      const projectOptions = data.map((project) => ({
        label: project.app_project_id,
        value: project.id,
      }));
      setProjects(projectOptions);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoadingProjects(false);
    }
  };

  const fetchAirflowToken = async () => {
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
      throw new Error("Failed to get Airflow token: " + error.message);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      start_date: e.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const airflowToken = await fetchAirflowToken();
      const base_url = window.env.API_URL;
      const token = localStorage.getItem("userToken");
      const formattedData = {
        ...formData,
        metric_id: parseInt(formData.metric_id, 10),
        start_date: formData.start_date ? formData.start_date.toISOString().split("T")[0] : null,
      };

      const airflowDagId = "ab_test_custom_metric_pipeline";
      const response = await fetch(
        `${base_url}/api/dag-configs/trigger-dagrun/${airflowDagId}/?token=${encodeURIComponent(airflowToken)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            logical_date: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
            conf: formattedData,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.log(errorData);
        throw new Error(errorData.detail || "Failed to trigger DAG");
      }

      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const header = (
    <div className="flex items-center justify-between">
      <h2 className="text-2xl font-bold text-gray-800">Create Custom Metric</h2>
      <Button icon="pi pi-times" className="p-button-rounded p-button-text" onClick={onClose} />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <div className="fixed inset-0" onClick={onClose}></div>
      <Card className="w-full max-w-4xl mx-4 relative z-[10000] p-6 rounded-2xl shadow-2xl" header={header}>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <Message severity="error" text={error} className="w-full" />}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="field">
              <label htmlFor="project_id" className="block text-sm font-medium text-gray-700 mb-1">
                Project
              </label>
              <InputText
                id="project_id"
                name="project_id"
                value={formData.project_id}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter project ID"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="event_name" className="block text-sm font-medium text-gray-700 mb-1">
                Event Name
              </label>
              <InputText
                id="event_name"
                name="event_name"
                value={formData.event_name}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter event name"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="event_params_key" className="block text-sm font-medium text-gray-700 mb-1">
                Event Params Key
              </label>
              <InputText
                id="event_params_key"
                name="event_params_key"
                value={formData.event_params_key}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter event parameter key"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="event_params_value" className="block text-sm font-medium text-gray-700 mb-1">
                Event Params Value
              </label>
              <InputText
                id="event_params_value"
                name="event_params_value"
                value={formData.event_params_value}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter event parameter value"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="agg" className="block text-sm font-medium text-gray-700 mb-1">
                Aggregation
              </label>
              <InputText
                id="agg"
                name="agg"
                value={formData.agg}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter aggregation type (COUNT, SUM, AVG)"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="metric_id" className="block text-sm font-medium text-gray-700 mb-1">
                Metric ID
              </label>
              <InputText
                id="metric_id"
                name="metric_id"
                type="number"
                value={formData.metric_id}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter metric ID"
                required
              />
            </div>

            <div className="field md:col-span-2">
              <label htmlFor="sql" className="block text-sm font-medium text-gray-700 mb-1">
                SQL Query
              </label>
              <InputText
                id="sql"
                name="sql"
                value={formData.sql}
                onChange={handleInputChange}
                className="w-full"
                placeholder="Enter SQL query"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <Calendar
                id="start_date"
                name="start_date"
                value={formData.start_date}
                onChange={handleDateChange}
                className="w-full"
                dateFormat="yy-mm-dd"
                showIcon
                required
                showButtonBar
                todayButtonClassName="p-button-secondary"
                clearButtonClassName="p-button-secondary"
                appendTo="self"
                panelClassName="z-[10001]"
                inputClassName="w-full"
                showOnFocus={false}
                autoZIndex={true}
                baseZIndex={10000}
              />
            </div>
          </div>

          <Divider />

          <div className="flex justify-end gap-4">
            <Button type="button" label="Cancel" icon="pi pi-times" onClick={onClose} className="p-button-outlined" />
            <Button type="submit" label="Submit" icon="pi pi-check" loading={loading} className="p-button-primary" />
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CustomMetricForm;
