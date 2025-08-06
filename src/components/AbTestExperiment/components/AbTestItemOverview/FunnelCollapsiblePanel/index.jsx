import React from "react";
import CollapsiblePanel from "../CollapsiblePanel";
import FunnelsTabView from "./FunnelsTabView";
import FunnelToolBar from "./FunnelToolBar";
import InsetSpinner from "../../../../InsetSpinner";

/**
 * @typedef {Object} FilterData
 * @property {string} source_data - Source data type
 * @property {string} ab_test - A/B test identifier
 * @property {string} project - Project identifier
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
 * @typedef {Object} FunnelData
 * @property {string|number} id - Funnel ID
 * @property {string} [name] - Optional funnel name
 * @property {number} index - Funnel index
 * @property {'S'|'NS'} funnel_type - Type of funnel
 */

/**
 * @typedef {Object} FunnelChartResponse
 * @property {Array} funnel_charts - Array of funnel chart data
 */

/**
 * @typedef {Object} FunnelCollapsiblePanelProps
 * @property {string|number} experimentId - Experiment ID
 * @property {string} experimentKey - Experiment key
 * @property {FilterData} filterData - Filter data object
 * @property {string} [title="Conversion Funnels"] - Panel title
 * @property {boolean} [initiallyCollapsed=false] - Whether panel is initially collapsed
 * @property {FunnelData[]} [funnelData=[]] - Array of funnel data
 * @property {Record<string, FunnelChartResponse>} [funnelChartData={}] - Chart data for funnels
 * @property {boolean} [funnelLoading=false] - Loading state
 * @property {string|null} [funnelError=null] - Error message
 * @property {Function} [transformFunnelData] - Function to transform funnel data
 * @property {Function} [getFunnelTableData] - Function to get table data
 * @property {Object} [formData] - Form data for funnel configuration
 * @property {Function} [onFunnelsUpdated] - Callback when funnels are updated
 * @property {Function} [onSaveFunnels] - Function to save funnels
 * @property {boolean} [focusMode=false] - Focus mode state
 * @property {Function} [onFocusModeChange] - Focus mode change handler
 * @property {Function} [onExportCSV] - Export CSV handler
 * @property {Function} [onRefresh] - Refresh handler
 */

/**
 * FunnelCollapsiblePanel component for collapsible funnel display
 * @param {FunnelCollapsiblePanelProps} props - Component props
 * @returns {JSX.Element} FunnelCollapsiblePanel component
 */
const FunnelCollapsiblePanel = ({
  experimentId,
  experimentKey,
  filterData,
  title = "Conversion Funnels",
  initiallyCollapsed = false,
  funnelData = [],
  funnelChartData = {},
  funnelLoading = false,
  funnelError = null,
  transformFunnelData,
  getFunnelTableData,
  formData,
  onFunnelsUpdated,
  onSaveFunnels,
  focusMode = false,
  onFocusModeChange,
  onExportCSV,
  onRefresh,
}) => {
  return (
    <CollapsiblePanel title={title} initiallyCollapsed={initiallyCollapsed}>
      <div className="relative space-y-4">
        <InsetSpinner loading={funnelLoading} />
        
        {/* ToolBar with Focus, Export, Refresh buttons */}
        <FunnelToolBar
          focusMode={focusMode}
          onFocusModeChange={onFocusModeChange}
          onExportCSV={onExportCSV}
          onRefresh={onRefresh}
          loading={funnelLoading}
        />

        {/* FunnelsTabView without buttons (moved to ToolBar) */}
        <FunnelsTabView
          funnelData={funnelData}
          funnelChartData={funnelChartData}
          funnelLoading={funnelLoading}
          funnelError={funnelError}
          transformFunnelData={transformFunnelData}
          getFunnelTableData={getFunnelTableData}
          formData={formData}
          onFunnelsUpdated={onFunnelsUpdated}
          onSaveFunnels={onSaveFunnels}
          focusMode={focusMode}
        />
      </div>
    </CollapsiblePanel>
  );
};

export default FunnelCollapsiblePanel;
