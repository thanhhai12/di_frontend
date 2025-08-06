import React from "react";
import CollapsiblePanel from "../CollapsiblePanel";
import MetricsTabView from "./MetricsTabView";
import MetricsToolBar from "./MetricsToolBar";
import InsetSpinner from "@/components/InsetSpinner";

/**
 * @typedef {Object} FilterData
 * @property {string} source_data - Source data type
 * @property {string} ab_test - A/B test identifier
 * @property {string} app_id - App identifier
 * @property {string} start_date - Start date
 * @property {string} end_date - End date
 * @property {string} date_diff - Date difference
 * @property {string} session - Session filter
 * @property {string} variant - Variant filter
 * @property {string} version - Version filter
 * @property {string} country - Country filter
 * @property {string} channel - Channel filter
 * @property {string} campaign - Campaign filter
 * @property {string} adgroup - Ad group filter
 * @property {string} creative - Creative filter
 * @property {string} include_segment - Include segment filter
 * @property {string} exclude_segment - Exclude segment filter
 * @property {string} segment_date_diff - Segment date difference
 * @property {Array} metric_options - Metric options
 * @property {number} significant_interval - Significance interval
 */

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
 * @typedef {Object} MetricsCollapsiblePanelProps
 * @property {string|number} experimentId - Experiment ID
 * @property {string} experimentKey - Experiment key
 * @property {FilterData} filterData - Filter data object
 * @property {string} [title="Experiment Results"] - Panel title
 * @property {boolean} [initiallyCollapsed=false] - Whether panel is initially collapsed
 * @property {boolean} experimentLoaded - Whether experiment is loaded
 * @property {Metric[]} sortedExperimentMetrics - Sorted experiment metrics
 * @property {Function} getMetricActivityChartData - Function to get metric activity chart data
 * @property {Function} getMetricCohortChartData - Function to get metric cohort chart data
 * @property {Function} getPvalueDataForMetric - Function to get p-value data for metric
 * @property {boolean} [loading=false] - Loading state
 * @property {boolean} [compareMode=false] - Compare mode state
 * @property {Function} [onCompareModeChange] - Compare mode change handler
 * @property {Function} [onExportCSV] - Export CSV handler
 * @property {Function} [onRefresh] - Refresh handler
 * @property {Function} [onMetricsUpdated] - Metrics updated handler
 * @property {SelectedApp} [selectedApp] - Selected app data
 */

/**
 * MetricsCollapsiblePanel component for collapsible metrics display
 * @param {MetricsCollapsiblePanelProps} props - Component props
 * @returns {JSX.Element} MetricsCollapsiblePanel component
 */
const MetricsCollapsiblePanel = ({
  experimentId,
  experimentKey,
  filterData,
  title = "Experiment Results",
  initiallyCollapsed = false,
  experimentLoaded,
  sortedExperimentMetrics,
  getMetricActivityChartData,
  getMetricCohortChartData,
  getPvalueDataForMetric,
  loading = false,
  compareMode = false,
  onCompareModeChange,
  onExportCSV,
  onRefresh,
  onMetricsUpdated,
  selectedApp,
}) => {
  return (
    <CollapsiblePanel title={title} initiallyCollapsed={initiallyCollapsed}>
      <div className="relative space-y-4">
        <InsetSpinner loading={loading} />
        
        {/* ToolBar with Compare, Export, Refresh buttons */}
        <MetricsToolBar
          compareMode={compareMode}
          onCompareModeChange={onCompareModeChange}
          onExportCSV={onExportCSV}
          onRefresh={onRefresh}
          loading={loading}
        />

        {/* MetricsTabView without buttons (moved to ToolBar) */}
        <MetricsTabView
          experimentLoaded={experimentLoaded}
          sortedExperimentMetrics={sortedExperimentMetrics}
          getMetricActivityChartData={getMetricActivityChartData}
          getMetricCohortChartData={getMetricCohortChartData}
          getPvalueDataForMetric={getPvalueDataForMetric}
          loading={loading}
          experimentId={experimentId}
          onMetricsUpdated={onMetricsUpdated}
          selectedApp={selectedApp}
          compareMode={compareMode}
        />
      </div>
    </CollapsiblePanel>
  );
};

export default MetricsCollapsiblePanel;
