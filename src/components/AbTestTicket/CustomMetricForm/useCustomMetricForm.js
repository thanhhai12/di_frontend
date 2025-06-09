/*
  Custom Metric Form Hook
*/

import { useState } from "react";
import { createCustomMetric, fetchAirflowToken, triggerCustomMetricDag } from "./apis";

export const useCustomMetricForm = (onClose) => {
  const [formData, setFormData] = useState({
    metric_name: "",
    metric_category: "custom",
    event_name: "",
    event_params_key: "",
    event_params_value: "",
    sql: "",
    start_date: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMetricCreated, setIsMetricCreated] = useState(false);
  const [isReportRunning, setIsReportRunning] = useState(false);
  const [createdMetricName, setCreatedMetricName] = useState("");
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDropdownChange = (e) => {
    const { name, value } = e;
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

  const validateForm = () => {
    const requiredFields = [
      "metric_name",
      "metric_category",
      "event_name",
      "event_params_key",
      "event_params_value",
      "sql",
      "start_date",
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        setError(`Please fill in all required fields`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      // First create the metric
      const response = await createCustomMetric(formData);

      if (response.error) {
        throw new Error(response.detail || "Failed to create custom metric");
      }

      // Store the created metric name
      setCreatedMetricName(response.metric_name);
      setIsMetricCreated(true);
      setProgress(50); // First step completed
      setCurrentStep(0); // Set to first step

      // Get Airflow token and trigger DAG
      try {
        const airflowToken = await fetchAirflowToken();

        // Format data for DAG trigger
        const dagData = {
          metric_id: response.metric_id,
          metric_name: response.metric_name,
          metric_category: response.metric_category,
          event_name: response.event_name,
          event_params_key: response.event_params_key,
          event_params_value: response.event_params_value,
          sql: response.sql,
          start_date: response.start_date,
          app: response.app,
        };

        const dagResponse = await triggerCustomMetricDag("ab_test_custom_metric_pipeline", dagData, airflowToken);

        if (dagResponse.error) {
          console.error("DAG Trigger Error:", dagResponse);
          throw new Error(dagResponse.detail || "Failed to start report generation");
        }

        setIsReportRunning(true);
        setProgress(100); // Second step completed
        setCurrentStep(1); // Set to second step
      } catch (dagError) {
        console.error("DAG Error:", dagError);
        setError("Metric created but report generation failed. You can try running the report later.");
      }

      // Reset form data for next entry
      setFormData({
        metric_name: "",
        metric_category: "custom",
        event_name: "",
        event_params_key: "",
        event_params_value: "",
        sql: "",
        start_date: null,
      });
    } catch (err) {
      setError(err.message || "An error occurred while creating the custom metric");
    } finally {
      setLoading(false);
    }
  };

  return {
    formData,
    loading,
    error,
    isMetricCreated,
    isReportRunning,
    createdMetricName,
    progress,
    currentStep,
    handleInputChange,
    handleDropdownChange,
    handleDateChange,
    handleSubmit,
  };
};
