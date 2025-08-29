import { useState, useEffect } from "react";
import { getGoalMetrics } from "../../../api/abTestExperimentApi";
import MetricBadge from "../../MetricBadge";
import ChipDropdown from "../../../../Common/ChipDropdown";
import { METRIC_TYPE_STYLES } from "../../../constants";

/**
 * AbTestGoalsForm component allows users to select primary and secondary goal metrics for an A/B test experiment
 *
 * @component
 * @param {Object} props
 * @param {Object} props.formData - Current form data, including selected metrics and app info.
 * @param {string|number} [props.formData.primary_metric] - The selected primary metric ID.
 * @param {Array} [props.formData.secondary_metrics] - Array of selected secondary metric IDs.
 * @param {Object} [props.formData.app] - The app object containing the app ID.
 * @param {string|number} [props.formData.app.id] - The ID of the app for which to fetch metrics.
 * @param {Object} props.errors - Validation errors for the form fields.
 * @param {Function} props.onInputChange - Callback to handle changes to metric selections.
 * @param {boolean} [props.loading=false] - Whether the form is in a loading state.
 * @param {Function} [props.onMetricsLoaded] - Optional callback invoked when metrics are loaded.
 *
 * @returns {JSX.Element} The rendered AbTestGoalsForm component.
 */
const AbTestGoalsForm = ({ formData, errors, onInputChange, loading, onMetricsLoaded }) => {
  const [showBestPractices, setShowBestPractices] = useState(true);
  const [metrics, setMetrics] = useState([]);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [metricsError, setMetricsError] = useState(null);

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

  // Get available metrics for selection (not already selected)
  const availablePrimaryMetrics = metrics.filter(
    (metric) => metric.value !== primaryMetric && !secondaryMetrics.includes(metric.value)
  );

  const availableSecondaryMetrics = metrics.filter(
    (metric) => metric.value !== primaryMetric && !secondaryMetrics.includes(metric.value)
  );

  const handlePrimaryMetricChange = (value) => {
    onInputChange("primary_metric", value);
  };

  const handleSecondaryMetricsChange = (values) => {
    onInputChange("secondary_metrics", values);
  };

  const handleSecondaryMetricAdd = (value) => {
    if (value && !secondaryMetrics.includes(value)) {
      handleSecondaryMetricsChange([...secondaryMetrics, value]);
    }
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

  // Common item template for metric options
  const metricItemTemplate = (option) => {
    const style = METRIC_TYPE_STYLES[option.type] || METRIC_TYPE_STYLES.default;
    return (
      <div className="flex items-center gap-2">
        <div className={`flex items-center justify-center w-6 h-6 rounded ${style.colorClass}`}>
          <i className={`text-xs ${style.iconClass}`}></i>
        </div>
        <div className="flex-1">
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{option.label}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{style.label}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Error Messages */}
      {errors.primary_metric && (
        <small className="text-red-600 flex items-center gap-1">
          <i className="pi pi-exclamation-triangle text-xs"></i>
          {errors.primary_metric}
        </small>
      )}
      {errors.secondary_metrics && (
        <small className="text-red-600 flex items-center gap-1">
          <i className="pi pi-exclamation-triangle text-xs"></i>
          {errors.secondary_metrics}
        </small>
      )}

      {/* Metric Summary */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 md:p-4 border border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
          <i className="pi pi-chart-line text-blue-600"></i>
          Metrics Summary
        </h4>

        {/* Primary Metric Section */}
        <div className="mb-4">
          <span className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2 block">Primary Metric: </span>
          <div className="flex flex-wrap items-center gap-2">
            {primaryMetric ? (
              <MetricBadge
                label={primaryMetricOptions.find((m) => m.value === primaryMetric)?.label}
                value={primaryMetric}
                type={primaryMetricOptions.find((m) => m.value === primaryMetric)?.type}
                onRemove={() => handlePrimaryMetricChange(null)}
                disabled={loading || metricsLoading}
              />
            ) : (
              <ChipDropdown
                value={null}
                options={availablePrimaryMetrics}
                onChange={(e) => handlePrimaryMetricChange(e.value)}
                placeholder="Add Metric"
                filterPlaceholder="Search metrics..."
                itemTemplate={metricItemTemplate}
                disabled={loading || metricsLoading}
              />
            )}
          </div>
        </div>

        {/* Secondary Metrics Section */}
        <div>
          <span className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2 block">Secondary Metrics:</span>
          <div className="flex flex-wrap items-center gap-2">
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
            <ChipDropdown
              value={null}
              options={availableSecondaryMetrics}
              onChange={(e) => handleSecondaryMetricAdd(e.value)}
              placeholder="Add Metric"
              filterPlaceholder="Search metrics..."
              itemTemplate={metricItemTemplate}
              disabled={loading || metricsLoading}
            />
          </div>
        </div>
      </div>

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
          <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-100 mb-2 flex items-center gap-2 pr-8">
            <i className="pi pi-lightbulb text-blue-600"></i>
            Goal Setting Best Practices
          </h4>
          <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
            <li>• Choose a primary metric that directly impacts your business goals (Maximum 1 per experiment)</li>
            <li>• Select secondary metrics to monitor for side effects</li>
            <li>• Use the search function to quickly find specific metrics</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default AbTestGoalsForm;
