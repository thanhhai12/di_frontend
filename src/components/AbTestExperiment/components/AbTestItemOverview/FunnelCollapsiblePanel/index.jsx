import React from "react";
import PropTypes from "prop-types";
import CollapsiblePanel from "../CollapsiblePanel";
import FunnelPanel from "../FunnelPanel";

const FunnelCollapsiblePanel = ({ 
  experimentId, 
  filterData, 
  chartId = "ab-test-funnel",
  title = "Conversion Funnel",
  initiallyCollapsed = false,
  funnelData = [],
  funnelChartData = {},
  funnelLoading = false,
  funnelError = null,
  transformFunnelData,
  getFunnelTableData
}) => {
  return (
    <CollapsiblePanel
      title={title}
      initiallyCollapsed={initiallyCollapsed}
    >
      <FunnelPanel 
        experimentId={experimentId} 
        filterData={filterData} 
        chartId={chartId}
        funnelData={funnelData}
        funnelChartData={funnelChartData}
        funnelLoading={funnelLoading}
        funnelError={funnelError}
        transformFunnelData={transformFunnelData}
        getFunnelTableData={getFunnelTableData}
      />
    </CollapsiblePanel>
  );
};

FunnelCollapsiblePanel.propTypes = {
  experimentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  filterData: PropTypes.shape({
    // Add specific filter data properties as needed
    // This is a generic shape since filterData structure may vary
  }),
  chartId: PropTypes.string,
  title: PropTypes.string,
  initiallyCollapsed: PropTypes.bool,
  funnelData: PropTypes.array,
  funnelChartData: PropTypes.object,
  funnelLoading: PropTypes.bool,
  funnelError: PropTypes.string,
  transformFunnelData: PropTypes.func,
  getFunnelTableData: PropTypes.func,
};

FunnelCollapsiblePanel.defaultProps = {
  chartId: "ab-test-funnel",
  title: "Conversion Funnel",
  initiallyCollapsed: false,
  funnelData: [],
  funnelChartData: {},
  funnelLoading: false,
  funnelError: null,
};

export default FunnelCollapsiblePanel;
