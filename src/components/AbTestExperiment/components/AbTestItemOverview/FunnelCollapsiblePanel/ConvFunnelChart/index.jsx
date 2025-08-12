import FunnelChart from "@/components/Common/Charts/FunnelChart";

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
 * @property {string} [variantColor] - Color for this variant from defaultColorPalette
 */

const ConvFunnelChart = ({
  data = [],
  title = "Funnel Chart",
  height = 400,
  width = "100%",
  showTitle = false,
  onItemClick = null,
  loading = false,
  emptyMessage = "No data available",
  blockColor = null,
}) => {
  // Transform data to match FunnelChart format
  // The data coming from FunnelsTabView already has the correct structure
  const transformedData = data.map((item, index) => ({
    user_count: item.userCount || item.value || 0,
    event_name: item.name || `Step ${index + 1}`,
    user_rate: item.user_rate ?? item.userRate ?? item.rate ?? 0,
    p_value: item.p_value ?? item.pValue ?? null,
    is_significant: item.is_significant ?? item.isSignificant ?? null,
    // fallback for step data from API (if this is a step object)
    ...(item.step_index !== undefined ? {
      p_value: item.p_value ?? item.pValue ?? null,
      is_significant: item.is_significant ?? item.isSignificant ?? null,
    } : {})
  }));

  console.log(transformedData);

  // Create ticketFilters object for the template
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
      <FunnelChart
        chartData={transformedData}
        ticketFilters={ticketFilters}
        title={showTitle ? title : undefined}
        height="100%"
        width="100%"
        onItemClick={onItemClick}
        blockColor={blockColor}
      />
    </div>
  );
};

export default ConvFunnelChart;
