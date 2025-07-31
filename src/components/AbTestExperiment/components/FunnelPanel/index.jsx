import React from "react";
import FunnelCharts from "../FunnelCharts";

const FunnelPanel = ({
  experimentId,
  filterData,
  chartId = "funnel-panel",
}) => {
  return (
    <div className="space-y-4">
      {/* Funnel Charts Section */}
      <div className="bg-white dark:bg-gray-800">
        <FunnelCharts
          chartId={chartId}
          experimentId={experimentId}
          filterData={filterData}
        />
      </div>
    </div>
  );
};

export default FunnelPanel; 