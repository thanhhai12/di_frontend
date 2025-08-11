import { useMemo } from "react";
import LineChart from "@/components/Common/Charts/LineChart";

const MAX_EVENT_NAME_LENGTH = 60;

/**
 * @typedef {Object} FTUEConvChartItem
 * @property {string} event_name - The event name
 * @property {number} user_rate - User rate as decimal (0.999969893120578)
 * @property {number} user_triggered - Number of users who triggered the event
 * @property {number} total_users - Total number of users in the cohort
 * @property {number} [time_intervals] - Time intervals in seconds
 */

/**
 * @typedef {Object} FTUEChartProps
 * @property {FTUEConvChartItem[]} primaryData - Primary cohort data
 * @property {FTUEConvChartItem[]} comparativeData - Comparative cohort data
 * @property {boolean} [loading=false] - Loading state
 * @property {string} [className] - Additional CSS classes
 * @property {boolean} [compareMode=false] - Time Interval mode: shows time_intervals values instead of user rates
 */

/**
 * FTUEConvChart component for displaying FTUE analysis chart
 * @param {FTUEChartProps} props - Component props
 * @returns {JSX.Element} FTUEConvChart component
 */
const FTUEConvChart = ({ primaryData = [], comparativeData = [], loading = false, className = "", compareMode = false }) => {
  // Truncate event names to prevent them from being too long
  const truncateEventName = (eventName) => {
    if (!eventName || eventName.length <= MAX_EVENT_NAME_LENGTH) {
      return eventName;
    }
    return eventName.substring(0, MAX_EVENT_NAME_LENGTH - 3) + '...';
  };

  const sortEventsByPrimaryData = (data, primaryData) => {
    if (!primaryData || !data) return data;

    // Create index map for primary event names
    const primaryEventOrder = {};
    primaryData.forEach((item, index) => {
      if (item.event_name) {
        primaryEventOrder[item.event_name] = index || 0;
      }
    });

    // Sort data array based on event_name ordering
    return data.sort((a, b) => {
      const indexA = primaryEventOrder[a.event_name] ?? Number.MAX_SAFE_INTEGER;
      const indexB = primaryEventOrder[b.event_name] ?? Number.MAX_SAFE_INTEGER;
      return indexA - indexB;
    });
  };

  const processChartData = (data, primaryData, isComparative = false) => {
    if (!data || data.length === 0) return { x: [], y: [] };

    if (primaryData) {
      data = sortEventsByPrimaryData(data, primaryData);
    }
    
    let processedData;
    
    if (compareMode) {
      // Time Interval mode - show time_intervals values
      processedData = {
        x: data.map((item) => truncateEventName(item.event_name)),
        y: data.map((item) => item.time_intervals || 0),
      };
    } else {
      // Normal mode - show user rates
      processedData = {
        x: data.map((item) => truncateEventName(item.event_name)),
        y: data.map((item) => item.user_rate),
      };
    }
    
    return processedData;
  };

  // Transform data for LineChart component with custom area fill
  const chartData = useMemo(() => {
    const processedPrimaryData = processChartData(primaryData, primaryData, false);
    const processedComparativeData = processChartData(comparativeData, primaryData, true);

    const data = [];

    // Add primary data series if available
    if (processedPrimaryData.x.length > 0) {
      data.push({
        name: compareMode ? "Primary Time Intervals" : "Primary Cohort",
        x: processedPrimaryData.x,
        y: processedPrimaryData.y,
        // Custom properties for area fill - color will be auto-generated from line color
        customSeriesConfig: {
          areaStyle: compareMode ? {} : {}, // Empty object - color will be auto-generated
          lineStyle: {
            width: compareMode ? 3 : 3,
            color: '#3B82F6',
            type: 'solid',
          },
          symbol: 'circle',
          symbolSize: compareMode ? 8 : 8,
          itemStyle: {
            color: '#3B82F6',
            borderColor: '#FFFFFF',
            borderWidth: 2
          }
        }
      });
    }

    // Add comparative data series if available
    if (processedComparativeData.x.length > 0) {
      data.push({
        name: compareMode ? "Comparative Time Intervals" : "Comparative Cohort",
        x: processedComparativeData.x,
        y: processedComparativeData.y,
        // Custom properties for area fill - color will be auto-generated from line color
        customSeriesConfig: {
          areaStyle: {}, // Empty object - color will be auto-generated
          lineStyle: {
            width: 3,
            color: '#EF4444'
          },
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: {
            color: '#EF4444',
            borderColor: '#FFFFFF',
            borderWidth: 2
          }
        }
      });
    }

    return { data };
  }, [primaryData, comparativeData, compareMode]);

  // Custom colors to match the original design
  const customColors = ["#3B82F6", "#EF4444"];

  // Custom tooltip formatter for percentage values
  const customTooltipFormatter = (params) => {
    if (!params || params.length === 0) return "";

    let result = `<div style="font-weight: 600; margin-bottom: 8px;">${params[0].axisValue}</div>`;

    params.forEach((param) => {
      // Find the corresponding data item for additional info
      const eventName = param.axisValue;
      let dataItem = null;
      
      if (param.seriesName.includes("Primary") || param.seriesName.includes("Baseline")) {
        dataItem = primaryData.find(item => truncateEventName(item.event_name) === eventName);
      } else if (param.seriesName.includes("Comparative") || param.seriesName.includes("Difference")) {
        dataItem = comparativeData.find(item => truncateEventName(item.event_name) === eventName);
      }

      let value;
      if (compareMode) {
        // Time Interval mode - show time intervals
        const rawValue = typeof param.value[1] === "number" ? param.value[1] : 0;
        value = `${rawValue.toFixed(1)}s`;
      } else {
        // Normal mode - show as percentage
        value = typeof param.value[1] === "number" ? (param.value[1] * 100).toFixed(2) + "%" : param.value[1];
      }

      // Build the tooltip content with additional info
      result += `
        <div style="margin: 8px 0; padding: 4px 0; border-bottom: 1px solid #374151;">
          <div style="display: flex; align-items: center; margin-bottom: 4px;">
            <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px;"></span>
            <span style="font-weight: 500; color: #e5e7eb;">${param.seriesName}:</span>
            <span style="margin-left: 8px; font-weight: 600;">${value}</span>
          </div>
      `;

      // Add detailed information if available
      if (dataItem) {
        // User Count
        if (dataItem.user_triggered !== undefined) {
          result += `
            <div style="margin-left: 20px; font-size: 12px; color: #9ca3af;">
              User Count: ${dataItem.user_triggered.toLocaleString()}
            </div>
          `;
        }

        // Total Users
        if (dataItem.total_users !== undefined) {
          result += `
            <div style="margin-left: 20px; font-size: 12px; color: #9ca3af;">
              Total Users: ${dataItem.total_users.toLocaleString()}
            </div>
          `;
        }

        // Time Intervals
        if (dataItem.time_intervals !== undefined) {
          result += `
            <div style="margin-left: 20px; font-size: 12px; color: #9ca3af;">
              Time Intervals: ${dataItem.time_intervals.toFixed(1)}s
            </div>
          `;
        }
      }

      result += `</div>`;
    });

    return result;
  };

  // Custom Y-axis configuration for percentage/time formatting
  const yAxisConfig = {
    axisLabel: {
      formatter: (value) => {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) return compareMode ? "0s" : "0%";
        
        if (compareMode) {
          // Time Interval mode - show time values
          return `${numValue.toFixed(1)}s`;
        } else {
          // Normal mode - show percentage
          return (numValue * 100).toFixed(0) + "%";
        }
      },
    },
  };

  // Custom X-axis configuration for better label handling
  const xAxisConfig = {
    axisLabel: {
      rotate: -45, // Rotate labels for better readability
      interval: 0, // Show all labels (instead of auto-skipping)
      margin: 15,
      overflow: 'truncate', // Use ECharts built-in truncation
      width: 100, // Set a fixed width for labels to trigger truncation
      formatter: (value) => {
        // Let ECharts handle truncation with overflow, but still apply our max length
        return value && value.length > 20 ? value.substring(0, 20) : value;
      }
    },
    axisTick: {
      alignWithLabel: true,
    }
  };

  return (
    <div className={className}>
      <LineChart
        title={compareMode ? "FTUE Time Intervals Chart" : "FTUE Chart"}
        subtitle={compareMode ? "Time intervals for each event in the funnel" : "First Time User Experience Analysis"}
        chartData={chartData}
        loading={loading}
        yAxisLabel={compareMode ? "Time (seconds)" : "User Rate"}
        tooltipText={compareMode ? "Shows time intervals for each event" : "Hover over points to see detailed information about user rates for each event"}
        customColors={customColors}
        customTooltipFormatter={customTooltipFormatter}
        yAxisConfig={yAxisConfig}
        xAxisConfig={xAxisConfig}
        smoothLines={true}
        showGrid={true}
        enableExport={true}
        showToolbox={true}
        toolboxFeatures={["saveAsImage", "dataView", "dataZoom"]}
        emptyStateText="No FTUE data available"
        loadingText="Loading FTUE chart data..."
        enableAnimation={true}
        animationDuration={500}
        showLegend={true}
        legendPosition="top"
        responsive={true}
      />
    </div>
  );
};

export default FTUEConvChart;
