import React from "react";
import FunnelChartTemplate from "@/components/Common/Charts/FunnelChartTemplate";

/**
 * @typedef {Object} EventParam
 * @property {string} id
 * @property {string} param
 * @property {string} operator
 * @property {string|number|Array} value
 */

/**
 * @typedef {Object} FunnelDataItem
 * @property {string} name
 * @property {number} value
 * @property {number} [rate]
 * @property {number} [userCount]
 * @property {EventParam[]} [eventParams]
 * @property {string} [color]
 */

/**
 * @typedef {Object} FunnelChartProps
 * @property {FunnelDataItem[]} [data=[]]
 * @property {string} [title="Funnel Chart"]
 * @property {string} [subtitle=""]
 * @property {string|number} [height=400]
 * @property {string|number} [width="100%"]
 * @property {boolean} [showLegend=true]
 * @property {boolean} [showTooltip=true]
 * @property {boolean} [showTitle=true]
 * @property {string[]} [colorPalette]
 * @property {Function} [onItemClick]
 * @property {boolean} [loading=false]
 * @property {string} [emptyMessage="No data available"]
 */

const FunnelChart = ({
  data = [],
  title = "Funnel Chart",
  height = 400,
  width = "100%",
  showTitle = false,
  colorPalette = [
    "#0d47a1",
    "#1565c0",
    "#1976d2",
    "#1e88e5",
    "#2196f3",
    "#42a5f5",
    "#64b5f6",
    "#90caf9",
    "#bbdefb",
    "#e3f2fd",
  ],
  onItemClick = null,
  loading = false,
  emptyMessage = "No data available",
}) => {
  // Transform data to match FunnelChartTemplate format
  // The data coming from FunnelsTabView already has the correct structure
  const transformedData = data.map((item, index) => ({
    user_count: item.userCount || item.value || 0,
    event_name: item.name || `Step ${index + 1}`,
    user_rate: item.rate || 0,
  }));
  console.log(transformedData);

  // Create ticketFilters object for the template
  // Extract event parameters from the data
  const ticketFilters = {
    event: data.map(item => item.name).filter(Boolean).join(","),
    event_param: data
      .map((item, index) => {
        const params = item.eventParams || [];
        if (params.length === 0) return "";
        
        return params
          .map((param) => {
            const paramName = param.param || param.key;
            const operator = param.operator || "=";
            const value = param.value;
            
            if (!paramName || value === undefined) return "";
            
            return `${index + 1}:${paramName}:${operator}:${value}`;
          })
          .filter(Boolean)
          .join(";");
      })
      .filter(Boolean)
      .join(";"),
  };

  if (loading) {
    return (
      <div className="relative dark:bg-gray-700 rounded-lg p-2" style={{ height }}>
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-500 dark:text-gray-400">Loading...</div>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center" style={{ height, width }}>
        <div className="text-gray-500 text-lg">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div style={{ height, width }}>
      <FunnelChartTemplate
        chartData={transformedData}
        ticketFilters={ticketFilters}
        title={showTitle ? title : undefined}
        height="100%"
        width="100%"
        onItemClick={onItemClick}
      />
    </div>
  );
};

export default FunnelChart;
