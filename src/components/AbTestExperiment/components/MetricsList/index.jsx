import React, { useState, useCallback, useMemo } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import MetricPanel from "../MetricPanel";
import GoalsStep from "../ExperimentConfig/steps/GoalsStep";
import { updateExperiment } from "../../api/experimentApi";
import ConfirmDeletion from "../../../ConfirmDeletion";

const MetricsList = ({
  experimentLoaded,
  sortedExperimentMetrics,
  getMetricActivityChartData,
  getMetricCohortChartData,
  getPvalueDataForMetric,
  getMetricFilterValues,
  loading = false,
  compareMode = false,
  experimentId,
  experimentKey,
  onMetricsUpdated,
  selectedApp,
}) => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [showAddMetricsDialog, setShowAddMetricsDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [metricsFormData, setMetricsFormData] = useState({
    primary_metric: null,
    secondary_metrics: [],
    app: selectedApp,
  });
  const [metricsFormErrors, setMetricsFormErrors] = useState({});
  const [savingMetrics, setSavingMetrics] = useState(false);
  const [availableMetrics, setAvailableMetrics] = useState([]);
  const [pendingSaveData, setPendingSaveData] = useState(null);

  // Memoize form data to prevent unnecessary re-renders
  const memoizedFormData = useMemo(() => ({
    ...metricsFormData,
    app: selectedApp,
  }), [metricsFormData, selectedApp]);

  // Check if there are existing metrics
  const hasExistingMetrics = useMemo(() =>
    sortedExperimentMetrics && sortedExperimentMetrics.length > 0,
    [sortedExperimentMetrics]
  );

  // Memoize current metrics for comparison
  const currentMetrics = useMemo(() => {
    if (!sortedExperimentMetrics) return { primary: null, secondary: [] };

    const primary = sortedExperimentMetrics.find(m => m.role === "primary")?.id;
    const secondary = sortedExperimentMetrics
      .filter(m => m.role !== "primary")
      .map(m => m.id);

    return { primary, secondary };
  }, [sortedExperimentMetrics]);

  // Check if metrics have changed
  const hasMetricsChanged = useCallback((newFormData) => {
    const { primary, secondary } = currentMetrics;
    return primary !== newFormData.primary_metric ||
      JSON.stringify(secondary.sort()) !== JSON.stringify(newFormData.secondary_metrics.sort());
  }, [currentMetrics]);

  // Handle tab change with proper event handling
  const handleTabChange = useCallback((e) => {
    setActiveTabIndex(e.index);
  }, []);

  // Handle add metrics click with proper event handling
  const handleAddMetricsClick = useCallback((event) => {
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
  }, [currentMetrics, selectedApp]);

  // Handle metrics form change with proper validation
  const handleMetricsFormChange = useCallback((field, value) => {
    setMetricsFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error for this field
    if (metricsFormErrors[field]) {
      setMetricsFormErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  }, [metricsFormErrors]);

  // Validate form data
  const validateFormData = useCallback((formData) => {
    const errors = {};
    if (!formData.primary_metric) {
      errors.primary_metric = "Primary metric is required";
    }
    return errors;
  }, []);

  // Perform save metrics operation
  const performSaveMetrics = useCallback(async (saveData) => {
    try {
      setSavingMetrics(true);

      // Build metric configs array
      const metricConfigs = [];

      // Add primary metric
      if (saveData.primary_metric) {
        metricConfigs.push({
          metric_id: saveData.primary_metric,
          role: "primary"
        });
      }

      // Add secondary metrics
      saveData.secondary_metrics.forEach(metricId => {
        metricConfigs.push({
          metric_id: metricId,
          role: "secondary"
        });
      });

      // Prepare payload for API
      const payload = {
        metric_configs: metricConfigs
      };

      // Update experiment metrics
      await updateExperiment(experimentId, payload);

      // Close dialogs and reset state
      setShowAddMetricsDialog(false);
      setShowConfirmDialog(false);
      setPendingSaveData(null);

      // Show success message
      console.log("Metrics updated successfully");

      // Trigger reload of experiment data
      if (onMetricsUpdated) {
        onMetricsUpdated();
      }

    } catch (error) {
      console.error("Error saving metrics:", error);
      setMetricsFormErrors({
        general: error.message || "Failed to save metrics. Please try again."
      });
    } finally {
      setSavingMetrics(false);
    }
  }, [experimentId, onMetricsUpdated]);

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

      // Check if confirmation is needed
      if (hasExistingMetrics && hasMetricsChanged(metricsFormData)) {
        setPendingSaveData({
          primary_metric: metricsFormData.primary_metric,
          secondary_metrics: metricsFormData.secondary_metrics
        });
        setShowConfirmDialog(true);
        return;
      }

      // If no confirmation needed, proceed with save
      await performSaveMetrics(metricsFormData);

    } catch (error) {
      console.error("Error in save metrics validation:", error);
      setMetricsFormErrors({
        general: error.message || "Failed to validate metrics. Please try again."
      });
    } finally {
      setSavingMetrics(false);
    }
  }, [metricsFormData, hasExistingMetrics, hasMetricsChanged, validateFormData, performSaveMetrics]);

  // Handle confirm save
  const handleConfirmSave = useCallback(async () => {
    if (pendingSaveData) {
      await performSaveMetrics(pendingSaveData);
    }
  }, [pendingSaveData, performSaveMetrics]);

  // Handle cancel confirm
  const handleCancelConfirm = useCallback(() => {
    setShowConfirmDialog(false);
    setPendingSaveData(null);
  }, []);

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

  // Early return for loading state
  if (!experimentLoaded) {
    return (
      <div className="w-full p-8">
        <div className="text-center text-gray-400">
          <i className="pi pi-spin pi-spinner text-4xl mb-4"></i>
          <p className="text-lg">Loading experiment metrics...</p>
        </div>
      </div>
    );
  }

  // Early return for no metrics
  if (!sortedExperimentMetrics || sortedExperimentMetrics.length === 0) {
    return (
      <div className="w-full p-8">
        <div className="text-center text-gray-400">
          <i className="pi pi-chart-line text-4xl mb-4"></i>
          <p className="text-lg">No metrics configured for this experiment.</p>
          <Button
            icon="pi pi-plus"
            className="p-button-sm p-button-outlined mt-4"
            onClick={handleAddMetricsClick}
            label="Add Metrics"
            aria-label="Add metrics to experiment"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Custom Tab Header with Add Button */}
      <div className="bg-white dark:bg-gray-800 flex items-end border-b border-gray-200 dark:border-gray-700">
        <div className="flex-1 flex">
          {sortedExperimentMetrics.map((metric, idx) => {
            const isActive = activeTabIndex === idx;
            const isPrimary = metric.role === "primary" || idx === 0;
            
            return (
              <button
                key={`tab-${metric.id}-${idx}`}
                onClick={() => setActiveTabIndex(idx)}
                className={`flex-1 min-w-0 px-3 py-2 text-sm font-medium transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-t-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-600 text-center ${
                  isActive 
                    ? 'bg-white dark:bg-gray-800 border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' 
                    : 'text-gray-600 dark:text-gray-400'
                }`}
                style={{ minWidth: "140px" }}
              >
                <div className="flex items-center gap-2 min-w-0 justify-center">
                  <span className="font-medium truncate">{metric.label || metric.id}</span>
                  {isPrimary && (
                    <span 
                      className="px-1.5 py-0.5 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full flex-shrink-0"
                      aria-label="Primary metric"
                    >
                      Primary
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        
        {/* Add Metrics Button - positioned inline with tabs */}
        <div className="flex items-center ml-2 mb-1">
          <Button
            icon="pi pi-plus"
            className="p-button-sm p-button-outlined p-button-primary"
            onClick={handleAddMetricsClick}
            tooltip="Add Metrics"
            tooltipOptions={{ position: 'top' }}
            aria-label="Add metrics to experiment"
          />
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-gray-800">
        {sortedExperimentMetrics.map((metric, idx) => {
          if (activeTabIndex !== idx) return null;
          
          const metricActivityChartData = getMetricActivityChartData(metric.id);
          const metricCohortChartData = getMetricCohortChartData(metric.id);
          const pValueData = getPvalueDataForMetric(metric.id);
          const metricFilterValues = getMetricFilterValues(metric.id);

          // Determine if this is the primary metric
          const isPrimary = metric.role === "primary" || idx === 0;

          // Check if chart data is loading or empty for this specific metric
          const hasActivityData =
            metricActivityChartData?.data &&
            Array.isArray(metricActivityChartData.data) &&
            metricActivityChartData.data.length > 0;
          const hasCohortData =
            metricCohortChartData?.data &&
            Array.isArray(metricCohortChartData.data) &&
            metricCohortChartData.data.length > 0;
          const hasPValueData = pValueData && Array.isArray(pValueData) && pValueData.length > 0;

          const isActivityChartLoading = loading && !hasActivityData;
          const isCohortChartLoading = loading && !hasCohortData;
          const isPValueDataLoading = loading && !hasPValueData;

          return (
            <div key={`content-${metric.id}-${idx}`} className="p-4">
              <MetricPanel
                metric={metric}
                isPrimary={isPrimary}
                metricActivityChartData={metricActivityChartData}
                metricCohortChartData={metricCohortChartData}
                pValueData={pValueData}
                metricFilterValues={metricFilterValues}
                collapsed={false}
                activityChartLoading={isActivityChartLoading}
                cohortChartLoading={isCohortChartLoading}
                pValueDataLoading={isPValueDataLoading}
                compareMode={compareMode}
              />
            </div>
          );
        })}
      </div>

      {/* Add Metrics Dialog */}
      <Dialog
        visible={showAddMetricsDialog}
        onHide={handleCloseAddMetricsDialog}
        header="Configure Experiment Metrics"
        className="w-full max-w-4xl"
        modal
        closeOnEscape={!savingMetrics}
        closable={!savingMetrics}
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
          {metricsFormErrors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg" role="alert">
              <div className="flex items-center gap-2 text-red-700">
                <i className="pi pi-exclamation-triangle" aria-hidden="true"></i>
                <span className="text-sm">{metricsFormErrors.general}</span>
              </div>
            </div>
          )}

          <GoalsStep
            formData={memoizedFormData}
            errors={metricsFormErrors}
            onInputChange={handleMetricsFormChange}
            loading={savingMetrics}
            onMetricsLoaded={handleMetricsLoaded}
          />
        </div>
      </Dialog>

      {/* Confirm Save Dialog */}
      <ConfirmDeletion
        visible={showConfirmDialog}
        onHide={handleCancelConfirm}
        onConfirm={handleConfirmSave}
        title="Confirm Metric Changes"
        message="Changing experiment metrics may affect existing data analysis. Are you sure you want to continue?"
        type="warning"
        confirmLabel="Save Changes"
        cancelLabel="Cancel"
        confirmIcon="pi pi-check"
        cancelIcon="pi pi-times"
        confirmButtonClass="p-button-warning"
        showWarning={true}
        warningMessage="This action will update the experiment metrics and may affect existing data analysis. Please review your changes carefully."
      />
    </div>
  );
};

export default MetricsList;
