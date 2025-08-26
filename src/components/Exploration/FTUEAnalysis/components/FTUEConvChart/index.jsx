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
 * @property {"user_rate"|"time_intervals"} [compareMode="user_rate"] - Comparison mode
 * @property {boolean} [disableTooltip=false] - Disable hover tooltips for better performance
 */

/**
 * FTUEConvChart component for displaying FTUE analysis chart
 * @param {FTUEChartProps} props - Component props
 * @returns {JSX.Element} FTUEConvChart component
 */
const FTUEConvChart = ({ primaryData = [], comparativeData = [], loading = false, className = "", compareMode = "user_rate", disableTooltip = false, onCompareModeChange = () => {} }) => {
  // Truncate event names to prevent them from being too long
  const truncateEventName = (eventName) => {
    if (!eventName || eventName.length <= MAX_EVENT_NAME_LENGTH) {
      return eventName;
    }
    return eventName.substring(0, MAX_EVENT_NAME_LENGTH - 3) + '...';
  };

  // Memoize data lookup maps for better tooltip performance
  const dataLookupMaps = useMemo(() => {
    const primaryMap = new Map();
    const comparativeMap = new Map();
    
    primaryData.forEach(item => {
      if (item.event_name) {
        const truncatedName = truncateEventName(item.event_name);
        primaryMap.set(truncatedName, item);
      }
    });
    
    comparativeData.forEach(item => {
      if (item.event_name) {
        const truncatedName = truncateEventName(item.event_name);
        comparativeMap.set(truncatedName, item);
      }
    });
    
    return { primaryMap, comparativeMap };
  }, [primaryData, comparativeData]);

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

    if (compareMode === "time_intervals") {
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
        name: compareMode === "time_intervals" ? "Primary Time Intervals" : "Primary",
        x: processedPrimaryData.x,
        y: processedPrimaryData.y,
        // Custom properties for area fill - color will be auto-generated from line color
        customSeriesConfig: {
          areaStyle: compareMode === "time_intervals" ? {} : {}, // Empty object - color will be auto-generated
          lineStyle: {
            width: compareMode === "time_intervals" ? 3 : 3,
            color: '#3B82F6',
            type: 'solid',
          },
          symbol: 'circle',
          symbolSize: compareMode === "time_intervals" ? 8 : 8,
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
        name: compareMode === "time_intervals" ? "Comparative Time Intervals" : "Comparative",
        x: processedComparativeData.x,
        y: processedComparativeData.y,
        customSeriesConfig: {
          areaStyle: {}, // Empty object - color will be auto-generated
          lineStyle: {
            width: 3,
            color: '#059669ff'
          },
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: {
            color: '#059669ff',
            borderColor: '#FFFFFF',
            borderWidth: 2
          }
        }
      });
    }

    return { data };
  }, [primaryData, comparativeData, compareMode]);

  // Custom colors to match the original design
  const customColors = ["#3B82F6", "#059669ff"];

  // Custom tooltip formatter for percentage values - optimized version
  const customTooltipFormatter = (params) => {
    if (!params || params.length === 0) return "";

  // Header uses dark text for white background
  let result = `<div style="font-weight: 600; margin-bottom: 8px; color: #111827;">${params[0].axisValue}</div>`;

    params.forEach((param) => {
      // Find the corresponding data item using optimized lookup
      const eventName = param.axisValue;
      let dataItem = null;
      
      // Use memoized maps for faster lookup
      try {
        if (param.seriesName.includes("Primary") || param.seriesName.includes("Baseline")) {
          dataItem = dataLookupMaps.primaryMap.get(eventName);
        } else if (param.seriesName.includes("Comparative") || param.seriesName.includes("Difference")) {
          dataItem = dataLookupMaps.comparativeMap.get(eventName);
        }
      } catch (error) {
        console.warn("Error finding data item for tooltip:", error);
        dataItem = null;
      }

      let value;
      if (compareMode === "time_intervals") {
        // Time Interval mode - show time intervals
        const rawValue = typeof param.value[1] === "number" ? param.value[1] : 0;
        value = `${rawValue.toFixed(1)}s`;
      } else {
        // Normal mode - show as percentage
        value = typeof param.value[1] === "number" ? (param.value[1] * 100).toFixed(2) + "%" : param.value[1];
      }

      // Build the tooltip content with additional info
      result += `
        <div style="margin: 8px 0; padding: 4px 0; border-bottom: 1px solid #e5e7eb;">
          <div style="display: flex; align-items: center; margin-bottom: 4px;">
            <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px;"></span>
            <span style="font-weight: 500; color: #111827;">${param.seriesName}:</span>
            <span style="margin-left: 8px; font-weight: 600;">${value}</span>
          </div>
      `;

      // Add detailed information if available - with performance optimizations
      if (dataItem) {
        // User Count - optimize number formatting
        if (typeof dataItem.user_triggered === "number") {
          const userCount = dataItem.user_triggered > 999 ? 
            Math.round(dataItem.user_triggered / 1000) + "K" : 
            dataItem.user_triggered.toString();
          result += `
            <div style="margin-left: 20px; font-size: 12px; color: #6b7280;">
              User Count: ${userCount}
            </div>
          `;
        }

        // Total Users - optimize number formatting
        if (typeof dataItem.total_users === "number") {
          const totalUsers = dataItem.total_users > 999 ? 
            Math.round(dataItem.total_users / 1000) + "K" : 
            dataItem.total_users.toString();
          result += `
            <div style="margin-left: 20px; font-size: 12px; color: #6b7280;">
              Total Users: ${totalUsers}
            </div>
          `;
        }

        // Time Intervals - handle null/undefined safely
        if (typeof dataItem.time_intervals === "number" && !isNaN(dataItem.time_intervals)) {
          result += `
            <div style="margin-left: 20px; font-size: 12px; color: #6b7280;">
              Time Intervals: ${dataItem.time_intervals.toFixed(1)}s
            </div>
          `;
        } else if (dataItem.time_intervals === null || dataItem.time_intervals === undefined) {
          result += `
            <div style="margin-left: 20px; font-size: 12px; color: #6b7280;">
              Time Intervals: N/A
            </div>
          `;
        }

        // Additional API values for CVR and other calculations
        const getCalculationRelations = (calculationMethod) => {
          const baseRelations = {
            'cvr': ['user_count_numerator', 'total_users'],
            'avg_rate': ['event_count_numerator', 'event_count_denominator'], 
            'ecn_ecd': ['event_count_numerator', 'event_count_denominator'],
            'ecn_ucd': ['event_count_numerator', 'user_count_denominator'],
            'ucn_ecd': ['user_count_numerator', 'event_count_denominator'],
            'ucn_ucd': ['user_count_numerator', 'user_count_denominator'],
            'event_count_numerator': ['event_count_denominator'],
            'user_count_numerator': ['user_count_denominator', 'total_users']
          };

          if (calculationMethod === 'conversion' || calculationMethod === 'mean') {
            return {
              ...baseRelations,
              'avg_rate': ['event_count_numerator', 'total_users'],
              'ecn_ecd': ['event_count_numerator', 'total_users'],
              'ucn_ecd': ['user_count_numerator', 'total_users'],
              'event_count_numerator': ['total_users']
            };
          }
          
          return baseRelations;
        };

        const calculationRelations = getCalculationRelations(dataItem.calculation_method);

        // Find related fields based on available data
        Object.keys(calculationRelations).forEach(calc => {
          if (dataItem[calc] !== undefined && dataItem[calc] !== null) {
            const relatedFields = calculationRelations[calc] || [];
            relatedFields.forEach(field => {
              if (dataItem[field] !== undefined && dataItem[field] !== null) {
                const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                const value = typeof dataItem[field] === 'number' ? 
                  (dataItem[field] > 999 ? Math.round(dataItem[field] / 1000) + "K" : dataItem[field].toString()) : 
                  dataItem[field];
                result += `
                  <div style="margin-left: 20px; font-size: 12px; color: #6b7280;">
                    ${formattedField}: ${value}
                  </div>
                `;
              }
            });
          }
        });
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
        if (isNaN(numValue)) return compareMode === "time_intervals" ? "0s" : "0%";
        
        if (compareMode === "time_intervals") {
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
      rotate: -10, // Rotate labels for better readability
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
    <div className={`${className} relative`}>

      {/* Top-right segmented toggle for compare mode (User Rates / Time Intervals) */}
      <div className="absolute top-3 right-3 z-20">
        <div className="inline-flex bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
          <button
            type="button"
            className={`min-w-28 px-3 py-1 text-sm font-medium transition-colors ${compareMode === 'user_rate' ? 'bg-blue-500 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
            onClick={() => onCompareModeChange('user_rate')}
          >
            Retention rate
          </button>
          <button
            type="button"
            className={`min-w-28 px-3 py-1 text-sm font-medium transition-colors ${compareMode === 'time_intervals' ? 'bg-blue-500 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
            onClick={() => onCompareModeChange('time_intervals')}
          >
            Time interval
          </button>
        </div>
      </div>

      <LineChart
        title={compareMode === "time_intervals" ? "FTUE Time Intervals Chart" : "FTUE Retention"}
        // subtitle={compareMode === "time_intervals" ? "Time intervals for each event in the funnel" : "First Time User Experience Analysis"}
        chartData={chartData}
        height={426}
        loading={loading}
        yAxis={{ name: compareMode === "time_intervals" ? "Time (seconds)" : "User Rate", ...yAxisConfig }}
        xAxis={{ ...xAxisConfig }}
        gridMargins={{ bottom: '0%', top: '10%' }}
        tooltipText={compareMode === "time_intervals" ? "Shows time intervals for each event" : "Hover over points to see detailed information about user rates for each event"}
        customColors={customColors}
        tooltip={
          disableTooltip ? { show: false } : {
            trigger: "axis",
            formatter: customTooltipFormatter,
            backgroundColor: '#ffffff',
            borderColor: '#e5e7eb',
            borderWidth: 1,
            textStyle: {
              color: '#111827',
              fontSize: 13,
            },
            extraCssText: 'box-shadow: 0 6px 18px rgba(16,24,40,0.08); border-radius: 8px; padding: 8px 12px;',
            confine: true,
          }
        }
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
