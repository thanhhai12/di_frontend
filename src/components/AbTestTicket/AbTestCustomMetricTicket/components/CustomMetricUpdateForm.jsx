import React, { useState, useEffect, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { InputSwitch } from "primereact/inputswitch";
import { updateCustomMetric } from "../api/customMetricApi";
import { classNames } from "primereact/utils";

const CustomMetricUpdateForm = ({ visible, onClose, metric, onUpdate }) => {
  const [formData, setFormData] = useState({
    metric_name: "",
    event_name: "",
    agg: "",
    start_date: null,
    is_new_metric: false,
    is_active: true,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const toast = useRef(null);

  // Generate SQL based on aggregation method
  const generatedSQL = useMemo(() => {
    if (!formData.agg) {
      return "";
    }

    switch (formData.agg) {
      case "event_count":
        return `COUNT(*)`;
      case "user_count":
        return `COUNT(DISTINCT user_pseudo_id)`;
      default:
        return "";
    }
  }, [formData.agg]);

  const selectedGame = useSelector((state) => state.game.selectedGame);

  const aggregationOptions = [
    { label: "Event Count", value: "event_count" },
    { label: "User Count", value: "user_count" },
  ];

  // Initialize form data when metric changes
  useEffect(() => {
    if (metric) {
      setFormData({
        metric_name: metric.metric_name || "",
        event_name: metric.event_name || "",
        agg: metric.agg || "",
        start_date: metric.start_date ? new Date(metric.start_date) : null,
        is_new_metric: metric.is_new_metric || false,
        is_active: metric.is_active !== undefined ? metric.is_active : true,
      });
      setErrors({});
    }
  }, [metric]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.metric_name.trim()) {
      newErrors.metric_name = "Metric name is required";
    }

    if (!formData.event_name.trim()) {
      newErrors.event_name = "Event name is required";
    }

    if (!formData.agg) {
      newErrors.agg = "Aggregation method is required";
    }

    if (!formData.start_date) {
      newErrors.start_date = "Start date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleFieldChange = ({ name, value }) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const updateData = {
        metric_name: formData.metric_name,
        event_name: formData.event_name,
        agg: formData.agg,
        sql: generatedSQL, // Use auto-generated SQL
        start_date: formData.start_date ? formData.start_date.toISOString().split("T")[0] : null,
        is_new_metric: formData.is_new_metric,
        is_active: formData.is_active,
      };

      await updateCustomMetric(metric.id, updateData);
      
      toast.current?.show({
        severity: "success",
        summary: "Updated",
        detail: `Metric '${formData.metric_name}' updated successfully.`,
        life: 3000,
      });

      if (onUpdate) {
        onUpdate();
      }
      
      onClose();
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.message,
        life: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      metric_name: "",
      event_name: "",
      agg: "",
      start_date: null,
      is_new_metric: false,
      is_active: true,
    });
    setErrors({});
    onClose();
  };

  const renderHeader = () => (
    <div className="flex items-center">
      <i className="pi pi-pencil text-2xl mr-3 text-blue-600" />
      <span className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        Update Custom Metric
      </span>
    </div>
  );

  const renderFooter = () => (
    <div className="flex flex-row gap-2 justify-end">
      <Button
        label="Cancel"
        icon="pi pi-times"
        className="p-button-secondary"
        onClick={handleCancel}
        disabled={loading}
      />
      <Button
        label="Update Metric"
        icon="pi pi-check"
        className="p-button-primary"
        onClick={handleSubmit}
        disabled={loading}
      />
    </div>
  );

  if (!metric) {
    return null;
  }

  return (
    <Dialog
      header={renderHeader}
      visible={visible}
      onHide={handleCancel}
      footer={renderFooter}
      modal
      className="w-full max-w-2xl"
      breakpoints={{ "960px": "75vw", "641px": "100vw" }}
    >
      <Toast ref={toast} position="top-right" />
      <div className="p-4 space-y-4">
        {/* Basic Information */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <i className="pi pi-info-circle text-blue-500 dark:text-blue-300" />
            <span className="font-semibold text-base text-gray-800 dark:text-gray-200">Basic Information</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Metric Name */}
            <div className="field">
              <label htmlFor="metric_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Metric Name <span className="text-red-500">*</span>
              </label>
              <InputText
                id="metric_name"
                name="metric_name"
                value={formData.metric_name}
                onChange={handleInputChange}
                placeholder="e.g., users_reached_level_1"
                className={classNames("w-full", {
                  "p-invalid": errors.metric_name,
                })}
              />
              {errors.metric_name && <small className="text-red-500 mt-1 block">{errors.metric_name}</small>}
            </div>

            {/* Event Name */}
            <div className="field">
              <label htmlFor="event_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Event Name <span className="text-red-500">*</span>
              </label>
              <InputText
                id="event_name"
                name="event_name"
                value={formData.event_name}
                onChange={handleInputChange}
                placeholder="e.g., level_complete"
                className={classNames("w-full", {
                  "p-invalid": errors.event_name,
                })}
              />
              {errors.event_name && <small className="text-red-500 mt-1 block">{errors.event_name}</small>}
            </div>

            {/* Aggregation Method */}
            <div className="field">
              <label htmlFor="agg" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Aggregation Method <span className="text-red-500">*</span>
              </label>
              <Dropdown
                id="agg"
                name="agg"
                value={formData.agg}
                options={aggregationOptions}
                onChange={(e) => handleFieldChange({ name: "agg", value: e.value })}
                placeholder="Select aggregation method"
                className={classNames("w-full", {
                  "p-invalid": errors.agg,
                })}
              />
              {errors.agg && <small className="text-red-500 mt-1 block">{errors.agg}</small>}
            </div>

            {/* Start Date */}
            <div className="field">
              <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Start Date <span className="text-red-500">*</span>
              </label>
              <Calendar
                id="start_date"
                name="start_date"
                value={formData.start_date}
                onChange={(e) => handleFieldChange({ name: "start_date", value: e.value })}
                placeholder="Select start date"
                className={classNames("w-full", {
                  "p-invalid": errors.start_date,
                })}
                showIcon
                dateFormat="yy-mm-dd"
              />
              {errors.start_date && <small className="text-red-500 mt-1 block">{errors.start_date}</small>}
            </div>
          </div>
        </div>

        {/* Status Configuration */}
        <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="flex items-center gap-2 mb-2">
            <i className="pi pi-cog text-gray-500 dark:text-gray-300" />
            <span className="font-semibold text-base text-gray-800 dark:text-gray-200">Status Configuration</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Is Active */}
            <div className="field">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Active Status
              </label>
              <div className="flex items-center gap-3">
                <InputSwitch
                  checked={formData.is_active}
                  onChange={(e) => handleFieldChange({ name: "is_active", value: e.target.checked })}
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {formData.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <small className="text-gray-500 dark:text-gray-400 mt-1 block">
                Enable or disable this metric
              </small>
            </div>

            {/* Is New Metric */}
            <div className="field">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                New Metric Flag
              </label>
              <div className="flex items-center gap-3">
                <InputSwitch
                  checked={formData.is_new_metric}
                  onChange={(e) => handleFieldChange({ name: "is_new_metric", value: e.target.checked })}
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {formData.is_new_metric ? "True" : "False"}
                </span>
              </div>
              <small className="text-gray-500 dark:text-gray-400 mt-1 block">
                Mark as a new metric for tracking
              </small>
            </div>
          </div>
        </div>

        {/* Read-only Information */}
        <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="flex items-center gap-2 mb-2">
            <i className="pi pi-info-circle text-gray-500 dark:text-gray-300" />
            <span className="font-semibold text-base text-gray-800 dark:text-gray-200">System Information</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Metric ID */}
            <div className="field">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Metric ID
              </label>
              <InputText
                value={metric.metric_id || "N/A"}
                disabled
                className="w-full bg-gray-100 dark:bg-gray-800"
              />
            </div>

            {/* Created By */}
            <div className="field">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Created By
              </label>
              <InputText
                value={
                  metric.created_by
                    ? typeof metric.created_by === "object"
                      ? metric.created_by.email || metric.created_by.id || "Unknown"
                      : metric.created_by
                    : "Unknown"
                }
                disabled
                className="w-full bg-gray-100 dark:bg-gray-800"
              />
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default CustomMetricUpdateForm; 