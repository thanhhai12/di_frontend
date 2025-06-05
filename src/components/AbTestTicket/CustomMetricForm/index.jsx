import React, { useEffect, useRef } from "react";
import Form from "../../../components/Common/Form";
import FormField from "../../../components/Common/FormField";
import { useCustomMetricForm } from "./useCustomMetricForm";
import { Toast } from "primereact/toast";
import { Portal } from "primereact/portal";

const CustomMetricForm = ({ onClose }) => {
  const toast = useRef(null);
  const {
    formData,
    loading,
    error,
    isMetricCreated,
    isReportRunning,
    handleInputChange,
    handleDropdownChange,
    handleDateChange,
    handleSubmit,
  } = useCustomMetricForm(onClose, toast);

  // const aggregationOptions = [
  //   { label: "Count", value: "COUNT" },
  //   { label: "Distinct Count", value: "COUNT_DISTINCT" },
  //   { label: "Sum", value: "SUM" },
  //   { label: "Average", value: "AVG" },
  // ];

  // Get selected game from localStorage
  const selectedGame = JSON.parse(localStorage.getItem("selectedGame") || "{}");
  const appName = selectedGame?.app_full_name || "";
  const appId = selectedGame?.id || "";

  // Set initial app when component mounts
  useEffect(() => {
    if (appId) {
      handleInputChange({
        target: {
          name: "app",
          value: appId,
        },
      });
    }
  }, [appId]);

  return (
    <>
      <Form
        title="Create Custom Metric"
        onSubmit={handleSubmit}
        onClose={onClose}
        loading={loading}
        error={error}
        className="gap-4"
        submitLabel="Save Metric"
        childrenClassName="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4"
        style={{ position: 'relative', zIndex: 1 }}
      >
        <Toast ref={toast} style={{ zIndex: 99999, opacity: 0.8 }} position="top-right" />
        
        {/* Status Message */}
        {isMetricCreated && (
          <div className="col-span-2 bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <p className="text-blue-700 text-sm font-medium">
              {isReportRunning ? (
                <>Report generation started successfully for metric: <span className="font-semibold">{formData.metric_name || 'New Metric'}</span></>
              ) : (
                <>Running new metric report: <span className="font-semibold">{formData.metric_name || 'New Metric'}</span></>
              )}
            </p>
          </div>
        )}

        {/* Left: Metric Details */}
        <div className="space-y-4">
          <FormField
            label="App Name"
            name="app_name"
            type="text"
            value={appName}
            disabled={true}
            placeholder="App name"
            required
          />
          <FormField
            label="Metric Name"
            name="metric_name"
            value={formData.metric_name}
            onChange={handleInputChange}
            placeholder="Enter metric name"
            required
          />
          <FormField
            label="Metric Category"
            name="metric_category"
            value={formData.metric_category}
            onChange={handleInputChange}
            placeholder="Always custom"
            required
            disabled={true}
          />
          <FormField
            label="Start Date"
            name="start_date"
            type="date"
            value={formData.start_date}
            onChange={handleDateChange}
            required
            showIcon
            showButtonBar
            className="w-full"
            dateFormat="yy-mm-dd"
            placeholder="Select start date"
            appendTo="self"
            style={{ zIndex: 1000 }}
          />
        </div>

        {/* Right: Event Parameters Section */}
        <div className="relative bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Event Parameters</h3>

          <div className="grid grid-cols-1 gap-4">
            <FormField
              label="Event Name"
              name="event_name"
              value={formData.event_name}
              onChange={handleInputChange}
              placeholder="Event name"
              required
              className="col-span-1"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Event Params Key"
                name="event_params_key"
                value={formData.event_params_key}
                onChange={handleInputChange}
                placeholder="Parameter key"
                required
              />
              <FormField
                label="Event Params Value"
                name="event_params_value"
                value={formData.event_params_value}
                onChange={handleInputChange}
                placeholder="Parameter value"
                required
              />
            </div>
            <FormField
              label="SQL Query"
              name="sql"
              value={formData.sql}
              onChange={handleInputChange}
              placeholder="Enter SQL query"
              required
              className="col-span-1"
            />
          </div>
        </div>
      </Form>
    </>
  );
};

export default CustomMetricForm;
