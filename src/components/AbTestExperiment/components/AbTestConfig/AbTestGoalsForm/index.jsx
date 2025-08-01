import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Dropdown } from "primereact/dropdown";
import { getGoalMetrics } from "../../../api/abTestExperimentApi";
import MetricBadge from "../../MetricBadge";
import { METRIC_TYPE_STYLES } from "../../../constants";

const AbTestGoalsForm = ({ formData, errors, onInputChange, loading, onMetricsLoaded }) => {
  const [showBestPractices, setShowBestPractices] = useState(true);
  const [metrics, setMetrics] = useState([]);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [metricsError, setMetricsError] = useState(null);
  const [secondaryDropdownValue, setSecondaryDropdownValue] = useState(null);

  // Fetch goal metrics on component mount
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setMetricsLoading(true);
        setMetricsError(null);

        // Get app_id from formData if available
        const appId = formData?.app?.id || null;
        const response = await getGoalMetrics(appId);

        // Convert API response to the format expected by dropdowns
        const allMetricsData = response.metrics || [];
        const formattedMetrics = allMetricsData.map((metric) => ({
          label: metric.name,
          value: metric.id,
          category: metric.category,
          type: metric.type,
        }));
        setMetrics(formattedMetrics);
        if (typeof onMetricsLoaded === "function") {
          onMetricsLoaded(formattedMetrics);
        }
      } catch (error) {
        console.error("Error fetching goal metrics:", error);
        setMetricsError(error.message);

        // Fallback to empty array or could fallback to hardcoded metrics
        setMetrics([]);
      } finally {
        setMetricsLoading(false);
      }
    };

    fetchMetrics();
  }, [formData?.app?.id]);

  // Use fetched metrics for both primary and secondary options
  const primaryMetricOptions = metrics;

  // Split current goals into primary and secondary
  // Ensure these are always IDs (string/number)
  const primaryMetric = formData.primary_metric || null;
  const secondaryMetrics = Array.isArray(formData.secondary_metrics) ? formData.secondary_metrics : [];

  // Filter secondary metrics to show as disabled instead of excluding
  const availableSecondaryMetrics = metrics.map((metric) => ({
    ...metric,
    disabled: metric.value === primaryMetric || secondaryMetrics.includes(metric.value),
  }));

  // Filter primary metrics to show secondary metrics as disabled
  const availablePrimaryMetrics = metrics.map((metric) => ({
    ...metric,
    disabled: secondaryMetrics.includes(metric.value),
  }));

  const handlePrimaryMetricChange = (value) => {
    // Check if the selected value is disabled
    const selectedOption = availablePrimaryMetrics.find((opt) => opt.value === value);
    if (selectedOption && selectedOption.disabled) {
      return; // Don't allow selection of disabled options
    }
    onInputChange("primary_metric", value);
  };

  const handleSecondaryMetricsChange = (values) => {
    onInputChange("secondary_metrics", values);
  };

  // Show loading state while fetching metrics
  if (metricsLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center p-8">
          <div className="flex items-center gap-3">
            <i className="pi pi-spin pi-spinner text-blue-600"></i>
            <span className="text-gray-600 dark:text-gray-400">Loading goal metrics...</span>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if metrics failed to load
  if (metricsError) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full mb-3 mx-auto">
              <i className="pi pi-exclamation-triangle text-red-600"></i>
            </div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">Failed to Load Metrics</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{metricsError}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Try refreshing the page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Primary and Secondary Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Primary Metric */}
        <div className="space-y-2">
          <label htmlFor="primaryMetric" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Primary Metric
            <span className="text-red-500 ml-1">*</span>
          </label>

          <Dropdown
            id="primaryMetric"
            value={primaryMetric} // Use metric ID
            options={Array.isArray(availablePrimaryMetrics) ? availablePrimaryMetrics : []}
            onChange={(e) => handlePrimaryMetricChange(e.value)} // e.value is metric ID
            placeholder="Add primary metric"
            className="w-full"
            disabled={loading || metricsLoading}
            showClear={false}
            filter
            filterBy="label"
            filterPlaceholder="Search metrics..."
            itemTemplate={(option) => {
              const style = METRIC_TYPE_STYLES[option.type] || METRIC_TYPE_STYLES.default;
              return (
                <div className={`flex items-center gap-2 ${option.disabled ? "opacity-80 cursor-not-allowed" : ""}`}>
                  <div className="flex items-center justify-center w-6 h-6">
                    {primaryMetric === option.value ? (
                      <i className="pi pi-check text-blue-600 text-sm"></i>
                    ) : (
                      <div className="w-4 h-4 border border-gray-300 dark:border-gray-600 rounded"></div>
                    )}
                  </div>
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                      option.disabled ? "opacity-80" : ""
                    } ${style.colorClass}`}
                  >
                    <i className={`text-sm ${style.iconClass}`}></i>
                  </div>
                  <div className="flex-1">
                    <div
                      className={`text-sm font-medium ${
                        option.disabled ? "text-gray-400" : "text-gray-900 dark:text-gray-100"
                      }`}
                    >
                      {option.label}
                    </div>
                    <div
                      className={`text-xs ${option.disabled ? "text-gray-400" : "text-gray-500 dark:text-gray-400"}`}
                    >
                      {style.label}
                    </div>
                    {option.disabled && (
                      <div className="text-xs text-gray-400 dark:text-gray-500 italic mt-1">
                        {secondaryMetrics.includes(option.value)
                          ? "Already selected as secondary"
                          : "Already selected as primary"}
                      </div>
                    )}
                  </div>
                </div>
              );
            }}
            valueTemplate={() => <span className="text-gray-500 dark:text-gray-400 text-sm">Add primary metric</span>}
          />
          {errors.primary_metric && (
            <small className="text-red-600 flex items-center gap-1">
              <i className="pi pi-exclamation-triangle text-xs"></i>
              {errors.primary_metric}
            </small>
          )}
          <small className="text-gray-500 dark:text-gray-400 text-xs">
            The main metric that determines experiment success
          </small>
        </div>

        {/* Secondary Metrics */}
        <div className="space-y-2">
          <label htmlFor="secondaryMetrics" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Secondary Metrics
          </label>
          <Dropdown
            id="secondaryMetrics"
            value={secondaryDropdownValue}
            options={Array.isArray(availableSecondaryMetrics) ? availableSecondaryMetrics : []}
            onChange={(e) => {
              if (e.value) {
                const selectedOption = availableSecondaryMetrics.find((opt) => opt.value === e.value);
                // Only allow selection if not disabled and not already selected
                if (!selectedOption?.disabled && !secondaryMetrics.includes(e.value)) {
                  handleSecondaryMetricsChange([...secondaryMetrics, e.value]);
                }
              }
              setSecondaryDropdownValue(null); // Reset after selection
            }}
            placeholder="Add secondary metric"
            className={`w-full ${errors.secondary_metrics ? "p-invalid" : ""}`}
            disabled={loading || metricsLoading}
            showClear={false}
            filter
            filterBy="label"
            filterPlaceholder="Search metrics..."
            itemTemplate={(option) => {
              const style = METRIC_TYPE_STYLES[option.type] || METRIC_TYPE_STYLES.default;
              return (
                <div className={`flex items-center gap-2 ${option.disabled ? "opacity-80 cursor-not-allowed" : ""}`}>
                  <div className="flex items-center justify-center w-6 h-6">
                    {secondaryMetrics.includes(option.value) ? (
                      <i className="pi pi-check text-green-600 text-sm"></i>
                    ) : (
                      <div className="w-4 h-4 border border-gray-300 dark:border-gray-600 rounded"></div>
                    )}
                  </div>
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                      option.disabled ? "opacity-80" : ""
                    } ${style.colorClass}`}
                  >
                    <i className={`text-sm ${style.iconClass}`}></i>
                  </div>
                  <div className="flex-1">
                    <div
                      className={`text-sm font-medium ${
                        option.disabled ? "text-gray-400" : "text-gray-900 dark:text-gray-100"
                      }`}
                    >
                      {option.label}
                    </div>
                    <div
                      className={`text-xs ${option.disabled ? "text-gray-400" : "text-gray-500 dark:text-gray-400"}`}
                    >
                      {style.label}
                    </div>
                    {option.disabled && (
                      <div className="text-xs text-gray-400 dark:text-gray-500 italic mt-1">
                        {option.value === primaryMetric
                          ? "Already selected as primary"
                          : "Already selected as secondary"}
                      </div>
                    )}
                  </div>
                </div>
              );
            }}
            valueTemplate={() => <span className="text-gray-500 dark:text-gray-400 text-sm">Add secondary metric</span>}
          />
          {errors.secondary_metrics && (
            <small className="text-red-600 flex items-center gap-1">
              <i className="pi pi-exclamation-triangle text-xs"></i>
              {errors.secondary_metrics}
            </small>
          )}
          <small className="text-gray-500 dark:text-gray-400 text-xs">
            Additional metrics to monitor for side effects
          </small>
        </div>
      </div>

      {/* Metric Summary */}
      {(primaryMetric || secondaryMetrics.length > 0) && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 md:p-4 border border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            <i className="pi pi-chart-line text-blue-600"></i>
            Metrics Summary
          </h4>

          {primaryMetric && (
            <div className="mb-3">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Primary Metric: </span>
              {(() => {
                const selectedOption = primaryMetricOptions.find((m) => m.value === primaryMetric);
                return (
                  <MetricBadge
                    label={selectedOption?.label}
                    value={primaryMetric}
                    type={selectedOption?.type}
                    onRemove={() => handlePrimaryMetricChange(null)}
                    disabled={loading || metricsLoading}
                  />
                );
              })()}
            </div>
          )}

          {secondaryMetrics.length > 0 && (
            <div>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Secondary Metrics:</span>
              <div className="flex flex-wrap gap-2">
                {secondaryMetrics.map((metric, index) => {
                  const metricOption = metrics.find((m) => m.value === metric);
                  return (
                    <MetricBadge
                      key={index}
                      label={metricOption?.label}
                      value={metric}
                      type={metricOption?.type}
                      onRemove={(metricValue) => {
                        const newMetrics = secondaryMetrics.filter((m) => m !== metricValue);
                        handleSecondaryMetricsChange(newMetrics);
                      }}
                      disabled={loading || metricsLoading}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Goal Setting Tips */}
      {showBestPractices && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 md:p-4 border border-blue-200 dark:border-blue-800 relative">
          <button
            type="button"
            onClick={() => setShowBestPractices(false)}
            className="absolute top-2 right-2 p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-800/20 rounded transition-colors"
            title="Close tips"
          >
            <i className="pi pi-times text-sm"></i>
          </button>
          <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2 pr-8">
            <i className="pi pi-lightbulb text-blue-600"></i>
            Goal Setting Best Practices
          </h4>
          <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
            <li>• Choose a primary metric that directly impacts your business goals</li>
            <li>• Select secondary metrics to monitor for side effects</li>
            <li>• Use the search function to quickly find specific metrics</li>
          </ul>
        </div>
      )}
    </div>
  );
};

AbTestGoalsForm.propTypes = {
  formData: PropTypes.shape({
    primary_metric: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    secondary_metrics: PropTypes.array,
    app: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }),
  }),
  errors: PropTypes.object,
  onInputChange: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  onMetricsLoaded: PropTypes.func,
};

AbTestGoalsForm.defaultProps = {
  formData: {},
  errors: {},
  loading: false,
  onMetricsLoaded: null,
};

export default AbTestGoalsForm;
