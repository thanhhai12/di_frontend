import React, { useState, useCallback, useMemo, useEffect } from "react";
import MetricPanel from "../MetricPanel";
import AbTestGoalsForm from "../../../AbTestConfig/AbTestGoalsForm";
import { updateExperimentMetrics } from "../../../../api/abTestExperimentApi";
import { TabView, TabPanel } from "primereact/tabview";
import ConfigureTab from "../../ConfigureTab";
import TabHeaderTemplate from "../../shared/TabHeaderTemplate";

/**
 * @typedef {Object} Metric
 * @property {string|number} id - Metric ID
 * @property {string} [label] - Metric label
 * @property {string} [role] - Metric role
 */

/**
 * @typedef {Object} SelectedApp
 * @property {string} app_id - App ID
 */

/**
 * @typedef {Object} MetricsTabViewProps
 * @property {boolean} experimentLoaded - Whether experiment is loaded
 * @property {Metric[]} sortedExperimentMetrics - Sorted experiment metrics
 * @property {Function} getMetricActivityChartData - Function to get metric activity chart data
 * @property {Function} getMetricCohortChartData - Function to get metric cohort chart data
 * @property {Function} getPvalueDataForMetric - Function to get p-value data for metric
 * @property {boolean} [loading=false] - Loading state
 * @property {string|number} experimentId - Experiment ID
 * @property {Function} [onMetricsUpdated] - Metrics updated handler
 * @property {SelectedApp} [selectedApp] - Selected app data
 * @property {boolean} [compareMode=false] - Compare mode state
 */

/**
 * MetricsTabView component for displaying metrics in a tabbed interface
 * @param {MetricsTabViewProps} props - Component props
 * @returns {JSX.Element} MetricsTabView component
 */
const MetricsTabView = ({
  experimentLoaded,
  sortedExperimentMetrics,
  getMetricActivityChartData,
  getMetricCohortChartData,
  getPvalueDataForMetric,
  loading = false,
  experimentId,
  onMetricsUpdated,
  selectedApp,
  compareMode = false,
}) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [lastActiveTabIndex, setLastActiveTabIndex] = useState(0);
  const [metricsFormData, setMetricsFormData] = useState({
    primary_metric: null,
    secondary_metrics: [],
    app: selectedApp,
  });
  const [metricsFormErrors, setMetricsFormErrors] = useState({});
  const [savingMetrics, setSavingMetrics] = useState(false);
  const [availableMetrics, setAvailableMetrics] = useState([]);

  // Memoize form data to prevent unnecessary re-renders
  const memoizedFormData = useMemo(
    () => ({
      ...metricsFormData,
      app: selectedApp,
    }),
    [metricsFormData, selectedApp]
  );

  // Check if there are existing metrics
  const hasExistingMetrics = useMemo(
    () => sortedExperimentMetrics && sortedExperimentMetrics.length > 0,
    [sortedExperimentMetrics]
  );

  // Memoize current metrics for comparison
  const currentMetrics = useMemo(() => {
    if (!sortedExperimentMetrics) return { primary: null, secondary: [] };

    const primary = sortedExperimentMetrics.find((m) => m.role === "primary")?.id;
    const secondary = sortedExperimentMetrics.filter((m) => m.role !== "primary").map((m) => m.id);

    return { primary, secondary };
  }, [sortedExperimentMetrics]);

  // Handle tab change with proper event handling
  const handleTabChange = useCallback(
    (e) => {
      const newIndex = e.index;
      const totalTabs = sortedExperimentMetrics.length + 1;
      const isAddMetricsTab = newIndex === totalTabs - 1;

      if (isAddMetricsTab) {
        // Store the current active tab before switching to ConfigureTab
        setLastActiveTabIndex(activeTabIndex);
        setActiveTabIndex(newIndex);

        // Initialize form data with current metrics
        setMetricsFormData({
          primary_metric: currentMetrics.primary || null,
          secondary_metrics: [...currentMetrics.secondary],
          app: selectedApp,
        });
        setMetricsFormErrors({});
      } else {
        // Regular tab change - update active tab
        setActiveTabIndex(newIndex);
      }
    },
    [activeTabIndex, currentMetrics, selectedApp, sortedExperimentMetrics.length]
  );

  // Handle add metrics click with proper event handling
  const handleAddMetricsClick = useCallback(
    (event) => {
      // Prevent default behavior if it's a click event
      if (event && event.preventDefault) {
        event.preventDefault();
      }

      // Initialize form data with current metrics
      setMetricsFormData({
        primary_metric: currentMetrics.primary || null,
        secondary_metrics: [...currentMetrics.secondary],
        app: selectedApp,
      });
      setMetricsFormErrors({});
    },
    [currentMetrics, selectedApp]
  );

  // Handle metrics form change with proper validation
  const handleMetricsFormChange = useCallback(
    (field, value) => {
      setMetricsFormData((prev) => ({
        ...prev,
        [field]: value,
      }));

      // Clear error for this field
      if (metricsFormErrors[field]) {
        setMetricsFormErrors((prev) => ({
          ...prev,
          [field]: null,
        }));
      }
    },
    [metricsFormErrors]
  );

  // Validate form data
  const validateFormData = useCallback((formData) => {
    const errors = {};
    if (!formData.primary_metric) {
      errors.primary_metric = "Primary metric is required";
    }
    return errors;
  }, []);

  // Perform save metrics operation using simplified API approach
  // This aligns with our backend that uses AbExperimentCreateUpdateSerializer
  // for both full experiment updates and metric-only updates
  const performSaveMetrics = useCallback(
    async (saveData) => {
      try {
        setSavingMetrics(true);

        // Build metric configs array - only include what's in the form data
        // This allows the backend to properly handle additions and deletions
        const metricConfigs = [];

        // Add primary metric from form data
        if (saveData.primary_metric) {
          metricConfigs.push({
            metric_id: saveData.primary_metric,
            role: "primary",
          });
        }

        // Add secondary metrics from form data
        saveData.secondary_metrics.forEach((metricId) => {
          metricConfigs.push({
            metric_id: metricId,
            role: "secondary",
          });
        });

        // Prepare payload - only include metric_configs for the update-metrics endpoint
        // This aligns with our simplified backend that uses AbExperimentCreateUpdateSerializer
        const payload = {
          metric_configs: metricConfigs,
        };

        // Update experiment metrics using the simplified API
        await updateExperimentMetrics(experimentId, payload);

        // Reset form data
        setMetricsFormData({
          primary_metric: null,
          secondary_metrics: [],
        });
        setMetricsFormErrors({});

        // Trigger reload of experiment data instead of page reload
        if (onMetricsUpdated) {
          console.log("Calling onMetricsUpdated callback");
          await onMetricsUpdated();
        } else {
          console.warn("onMetricsUpdated callback is not provided");
        }
      } catch (error) {
        console.error("Error saving metrics:", error);
        throw error; // Re-throw to let ConfigureTab handle the error
      } finally {
        setSavingMetrics(false);
      }
    },
    [experimentId, onMetricsUpdated]
  );

  // Handle save metrics with validation and confirmation
  const handleSaveMetrics = useCallback(async () => {
    try {
      setSavingMetrics(true);
      setMetricsFormErrors({});

      // Validate form
      const errors = validateFormData(metricsFormData);
      if (Object.keys(errors).length > 0) {
        setMetricsFormErrors(errors);
        return;
      }

      // Always save immediately
      await performSaveMetrics(metricsFormData);

      // Navigate back to the last active tab after successful save
      setActiveTabIndex(lastActiveTabIndex);
    } catch (error) {
      console.error("Error in save metrics validation:", error);
      throw error; // Re-throw to let ConfigureTab handle the error
    } finally {
      setSavingMetrics(false);
    }
  }, [metricsFormData, validateFormData, performSaveMetrics, lastActiveTabIndex]);

  // Handle metrics dialog close
  const handleMetricsDialogClose = useCallback(() => {
    // Navigate back to the last active tab when dialog is closed
    setActiveTabIndex(lastActiveTabIndex);
  }, [lastActiveTabIndex]);

  // Handle metrics loaded
  const handleMetricsLoaded = useCallback((metrics) => {
    setAvailableMetrics(metrics);
  }, []);

  // Reset active tab index when metrics change to prevent invalid indices
  useEffect(() => {
    const totalTabs = sortedExperimentMetrics.length + 1;
    if (activeTabIndex >= totalTabs) {
      // If current active tab index is invalid, reset to first tab
      setActiveTabIndex(0);
      setLastActiveTabIndex(0);
    }
  }, [sortedExperimentMetrics.length, activeTabIndex]);

  // Always render the component structure, but conditionally show content
  return (
    <div className="w-full">
      {(() => {
        // Show loading state
        if (!experimentLoaded) {
          return (
            <div className="w-full p-8">
              <div className="text-center text-gray-400">
                <p className="text-lg mt-4">Loading experiment metrics...</p>
              </div>
            </div>
          );
        }

        // Always show ConfigureTab, but conditionally show its content
        const shouldShowTabContent = !sortedExperimentMetrics || sortedExperimentMetrics.length === 0;

        if (shouldShowTabContent) {
          return (
            <ConfigureTab
              title="Metrics"
              icon="pi pi-chart-line"
              description="Configure experiment metrics"
              buttonLabel="Add Metrics"
              dialogTitle="Configure Experiment Metrics"
              onConfigure={handleAddMetricsClick}
              formComponent={AbTestGoalsForm}
              formProps={{
                formData: memoizedFormData,
                errors: metricsFormErrors,
                onInputChange: handleMetricsFormChange,
                loading: savingMetrics,
                onMetricsLoaded: handleMetricsLoaded,
              }}
              onSave={handleSaveMetrics}
              onClose={handleMetricsDialogClose}
              loading={loading}
              showTabContent={true}
              renderAsTabPanel={false}
            />
          );
        }

        // Show metrics tabs when metrics exist
        return (
          <>
            {/* PrimeReact TabView for Metrics */}
            <div className="bg-white dark:bg-gray-800">
              <TabView activeIndex={activeTabIndex} onTabChange={handleTabChange} scrollable>
                {/* Metric Tabs */}
                {sortedExperimentMetrics.map((metric, idx) => {
                  const isPrimaryMetric = metric.role === "primary" || idx === 0;

                  // Use standardized TabHeaderTemplate for metric tabs
                  const headerTemplate = (
                    <TabHeaderTemplate
                      title={metric.label || metric.id}
                      badges={
                        isPrimaryMetric
                          ? [
                              {
                                text: "Primary",
                                color: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
                                ariaLabel: "Primary metric",
                              },
                            ]
                          : []
                      }
                    />
                  );

                  const metricActivityChartData = getMetricActivityChartData(metric.id);
                  const metricCohortChartData = getMetricCohortChartData(metric.id);
                  const pValueData = getPvalueDataForMetric(metric.id);

                  // Show loading state for all metrics when data is being fetched
                  const isActivityChartLoading = loading;
                  const isCohortChartLoading = loading;
                  const isPValueDataLoading = loading;

                  return (
                    <TabPanel
                      key={`tab-${String(metric.id)}-${idx}`}
                      header={headerTemplate}
                      headerClassName="p-0 border-none"
                    >
                      <MetricPanel
                        metric={metric}
                        metricActivityChartData={metricActivityChartData}
                        metricCohortChartData={metricCohortChartData}
                        pValueData={pValueData}
                        loading={isActivityChartLoading || isCohortChartLoading || isPValueDataLoading}
                        compareMode={compareMode}
                      />
                    </TabPanel>
                  );
                })}

                {/* Add Metrics Tab */}
                <TabPanel
                  key="add-metrics-tab"
                  data-tab-type="add-metrics"
                  header={
                    <TabHeaderTemplate
                      title="Add Metrics"
                      icon="pi pi-plus"
                      iconPosition="left"
                      showActions={false}
                      className="text-blue-800 dark:text-blue-400"
                    />
                  }
                  headerClassName="p-0 border-none"
                >
                  <ConfigureTab
                    title="Metrics"
                    icon="pi pi-chart-line"
                    description="Configure experiment metrics"
                    buttonLabel="Configure Metrics"
                    dialogTitle="Configure Experiment Metrics"
                    onConfigure={handleAddMetricsClick}
                    formComponent={AbTestGoalsForm}
                    formProps={{
                      formData: memoizedFormData,
                      errors: metricsFormErrors,
                      onInputChange: handleMetricsFormChange,
                      loading: savingMetrics,
                      onMetricsLoaded: handleMetricsLoaded,
                    }}
                    onSave={handleSaveMetrics}
                    loading={loading}
                    autoOpen={false}
                    isActiveTab={activeTabIndex === sortedExperimentMetrics.length}
                    showTabContent={false}
                    onClose={handleMetricsDialogClose}
                    renderAsTabPanel={false}
                  />
                </TabPanel>
              </TabView>
            </div>
          </>
        );
      })()}
    </div>
  );
};

export default MetricsTabView;
