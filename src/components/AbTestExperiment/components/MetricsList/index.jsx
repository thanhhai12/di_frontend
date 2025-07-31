import React, { useState, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import MetricPanel from "../MetricPanel";
import { AbTestGoalsForm } from "../";
import { updateExperimentMetrics } from "../../api/abTestExperimentApi";
import { Toast } from "primereact/toast";
import { useRef } from "react";
import { TabView, TabPanel } from "primereact/tabview";

const MetricsList = ({
  experimentLoaded,
  sortedExperimentMetrics,
  getMetricActivityChartData,
  getMetricCohortChartData,
  getPvalueDataForMetric,
  getMetricFilterValues,
  loading = false,
  compareMode = false,
  onCompareModeChange = () => { },
  onExportCSV = () => { },
  onRefresh = () => { },
  experimentId,
  onMetricsUpdated,
  selectedApp,
}) => {
  const toast = useRef(null);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [showAddMetricsDialog, setShowAddMetricsDialog] = useState(false);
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
      setActiveTabIndex(newIndex);

      // Check if the "Add Metrics" tab was clicked (it's always the last tab)
      const totalTabs = sortedExperimentMetrics.length + 1;
      const isAddMetricsTab = newIndex === totalTabs - 1;

      console.log('Tab clicked:', { newIndex, totalTabs, isAddMetricsTab, metricsCount: sortedExperimentMetrics.length });

      if (isAddMetricsTab) {
        console.log('Opening Add Metrics dialog...');
        // Initialize form data with current metrics
        setMetricsFormData({
          primary_metric: currentMetrics.primary || null,
          secondary_metrics: [...currentMetrics.secondary],
          app: selectedApp,
        });
        setMetricsFormErrors({});
        setShowAddMetricsDialog(true);

        // Reset to the first tab after opening dialog
        setTimeout(() => {
          setActiveTabIndex(0);
        }, 100);
      }
    },
    [currentMetrics, selectedApp, sortedExperimentMetrics.length]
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
      setShowAddMetricsDialog(true);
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

        // Close dialogs and reset state
        setShowAddMetricsDialog(false);
        setMetricsFormData({
          primary_metric: null,
          secondary_metrics: [],
        });
        setMetricsFormErrors({});

        // Show success toast
        if (toast.current) {
          toast.current.show({
            severity: "success",
            summary: "Success",
            detail: "Updated metrics successfully",
            life: 3000,
          });
        }

        // Reset active tab to first tab
        setActiveTabIndex(0);

        // Trigger reload of experiment data instead of page reload
        if (onMetricsUpdated) {
          onMetricsUpdated();
        }
      } catch (error) {
        console.error("Error saving metrics:", error);
        setMetricsFormErrors({
          general: error.message || "Failed to save metrics. Please try again.",
        });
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
    } catch (error) {
      console.error("Error in save metrics validation:", error);
      setMetricsFormErrors({
        general: error.message || "Failed to validate metrics. Please try again.",
      });
    } finally {
      setSavingMetrics(false);
    }
  }, [metricsFormData, validateFormData, performSaveMetrics]);

  // Handle close add metrics dialog
  const handleCloseAddMetricsDialog = useCallback(() => {
    setShowAddMetricsDialog(false);
    setMetricsFormData({
      primary_metric: null,
      secondary_metrics: [],
    });
    setMetricsFormErrors({});
  }, []);

  // Handle metrics loaded
  const handleMetricsLoaded = useCallback((metrics) => {
    setAvailableMetrics(metrics);
  }, []);

  // Always render the component structure, but conditionally show content
  return (
    <div className="w-full">
      <Toast ref={toast} />

      {!experimentLoaded ? (
        <div className="w-full p-8">
          <div className="text-center text-gray-400">
            <p className="text-lg mt-4">Loading experiment metrics...</p>
          </div>
        </div>
      ) : !hasExistingMetrics ? (
        <div className="w-full p-8">
          <div className="text-center text-gray-400">
            <i className="pi pi-chart-line text-4xl mb-4"></i>
            <p className="text-lg">No metrics configured for this experiment.</p>
            <Button
              icon="pi pi-plus"
              className="p-button-sm p-button-outlined mt-4 hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:outline-none"
              onClick={handleAddMetricsClick}
              label="Add Metrics"
              aria-label="Add metrics to experiment"
            />
          </div>
        </div>
      ) : (
        <>
          {/* PrimeReact TabView for Metrics */}
          <div className="bg-white dark:bg-gray-800">
            <TabView activeIndex={activeTabIndex} onTabChange={handleTabChange} scrollable className="metrics-tabview">
              {/* Metric Tabs */}
              {sortedExperimentMetrics.map((metric, idx) => {
                const isPrimaryMetric = metric.role === "primary" || idx === 0;

                // Custom header template for each tab
                const headerTemplate = (
                  <div className="flex items-center gap-2 hover:text-blue-400 dark:hover:text-blue-200">
                    <span className="font-medium">{metric.label || metric.id}</span>
                    {isPrimaryMetric && (
                      <span
                        className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full font-medium"
                        aria-label="Primary metric"
                      >
                        Primary
                      </span>
                    )}
                  </div>
                );

                const metricActivityChartData = getMetricActivityChartData(metric.id);
                const metricCohortChartData = getMetricCohortChartData(metric.id);
                const pValueData = getPvalueDataForMetric(metric.id);
                const metricFilterValues = getMetricFilterValues(metric.id);

                // Show loading state for all metrics when data is being fetched
                const isActivityChartLoading = loading;
                const isCohortChartLoading = loading;
                const isPValueDataLoading = loading;

                return (
                  <TabPanel
                    key={`tab-${String(metric.id)}-${idx}`}
                    header={headerTemplate}
                    headerClassName="font-medium transition-all rounded-t-lg hover:bg-gray-300 dark:hover:bg-gray-700 active:bg-gray-100 dark:active:bg-gray-600 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600"
                  >
                    <MetricPanel
                      metric={metric}
                      isPrimary={isPrimaryMetric}
                      metricActivityChartData={metricActivityChartData}
                      metricCohortChartData={metricCohortChartData}
                      pValueData={pValueData}
                      metricFilterValues={metricFilterValues}
                      collapsed={false}
                      activityChartLoading={isActivityChartLoading}
                      cohortChartLoading={isCohortChartLoading}
                      pValueDataLoading={isPValueDataLoading}
                      compareMode={compareMode}
                      onCompareModeChange={onCompareModeChange}
                      onExportCSV={onExportCSV}
                      onRefresh={onRefresh}
                    />
                  </TabPanel>
                );
              })}

              {/* Add Metrics Tab */}
              <TabPanel
                key="add-metrics-tab"
                data-tab-type="add-metrics"
                header={
                  <div
                    className="flex items-center gap-2 cursor-pointer text-blue-800 dark:text-blue-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Initialize form data with current metrics
                      setMetricsFormData({
                        primary_metric: currentMetrics.primary || null,
                        secondary_metrics: [...currentMetrics.secondary],
                        app: selectedApp,
                      });
                      setMetricsFormErrors({});
                      setShowAddMetricsDialog(true);
                    }}
                  >
                    <i className="pi pi-plus text-sm"></i>
                    <span className="font-medium">Add Metrics</span>
                  </div>
                }
                headerClassName="gap-2 py-0 text-sm font-medium transition-all rounded-t-lg hover:bg-gray-50 dark:hover:bg-gray-700 active:bg-gray-100 dark:active:bg-gray-600 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600"
              >
                <div className="p-8 text-center">
                  <div className="text-gray-400 mb-4">
                    <i className="pi pi-chart-line text-4xl mb-4 block"></i>
                    <p className="text-lg">Configure experiment metrics</p>
                    <p className="text-sm mt-2">Add primary and secondary metrics to track experiment performance</p>
                  </div>
                  <Button
                    icon="pi pi-plus"
                    label="Configure Metrics"
                    className="p-button-primary"
                    onClick={handleAddMetricsClick}
                    aria-label="Configure experiment metrics"
                  />
                </div>
              </TabPanel>
            </TabView>
          </div>
        </>
      )}

      {/* Add Metrics Dialog */}
      <Dialog
        visible={showAddMetricsDialog}
        onHide={handleCloseAddMetricsDialog}
        header="Configure Experiment Metrics"
        className="w-full max-w-4xl"
        modal
        closeOnEscape={!savingMetrics}
        closable={!savingMetrics}
        dismissableMask={true}
        breakpoints={{ "960px": "75vw", "641px": "95vw" }}
        draggable={false}
        resizable={false}
        blockScroll={true}
        onKeyDown={(e) => {
          // Prevent closing on Enter key during save operation
          if (e.key === "Enter" && savingMetrics) {
            e.preventDefault();
          }
        }}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-text"
              onClick={handleCloseAddMetricsDialog}
              disabled={savingMetrics}
              aria-label="Cancel metrics configuration"
            />
            <Button
              label="Save"
              icon="pi pi-check"
              className="p-button-primary"
              onClick={handleSaveMetrics}
              loading={savingMetrics}
              disabled={savingMetrics}
              aria-label="Save metrics configuration"
            />
          </div>
        }
      >
        <div className="p-4">
          {/* General Error Display */}
          {metricsFormErrors.general && (
            <div
              className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
              role="alert"
            >
              <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
                <i className="pi pi-exclamation-triangle" aria-hidden="true"></i>
                <span className="text-sm font-medium">{metricsFormErrors.general}</span>
              </div>
            </div>
          )}

          {/* Loading Overlay */}
          {savingMetrics && (
            <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 flex items-center justify-center z-10 rounded-lg">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <i className="pi pi-spin pi-spinner" aria-hidden="true"></i>
                <span className="text-sm">Saving metrics...</span>
              </div>
            </div>
          )}

          {/* Form Content */}
          <div className={savingMetrics ? "pointer-events-none opacity-60" : ""}>
            <AbTestGoalsForm
              formData={memoizedFormData}
              errors={metricsFormErrors}
              onInputChange={handleMetricsFormChange}
              loading={savingMetrics}
              onMetricsLoaded={handleMetricsLoaded}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

MetricsList.propTypes = {
  experimentLoaded: PropTypes.bool.isRequired,
  sortedExperimentMetrics: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      label: PropTypes.string,
      role: PropTypes.string,
    })
  ),
  getMetricActivityChartData: PropTypes.func.isRequired,
  getMetricCohortChartData: PropTypes.func.isRequired,
  getPvalueDataForMetric: PropTypes.func.isRequired,
  getMetricFilterValues: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  compareMode: PropTypes.bool,
  onCompareModeChange: PropTypes.func,
  onExportCSV: PropTypes.func,
  onRefresh: PropTypes.func,
  experimentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onMetricsUpdated: PropTypes.func,
  selectedApp: PropTypes.shape({
    app_id: PropTypes.string.isRequired,
  }),
};

MetricsList.defaultProps = {
  loading: false,
  compareMode: false,
  onCompareModeChange: () => { },
  onExportCSV: () => { },
  onRefresh: () => { },
  onMetricsUpdated: () => { },
};

export default MetricsList;
