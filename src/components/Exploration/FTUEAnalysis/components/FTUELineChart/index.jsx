import { useMemo } from "react";
import LineChart from "@/components/Common/Charts/LineChart";

const MAX_EVENT_NAME_LENGTH = 60;

/**
 * @typedef {Object} FTUELineChartItem
 * @property {string} [event_date] - The event date (for activity data)
 * @property {number} [date_diff] - The date difference (for cohort data)
 * @property {string} event_name - The event name
 * @property {number} user_triggered - Number of users who triggered the event
 * @property {number} [DAU] - Daily Active Users (for activity data)
 * @property {number} [total_users] - Total users in cohort (for cohort data)
 * @property {number} user_rate - User rate as decimal
 */

/**
 * @typedef {Object} FTUELineChartProps
 * @property {FTUELineChartItem[]} data - Chart data (primary or comparative)
 * @property {boolean} [loading=false] - Loading state
 * @property {string} [className] - Additional CSS classes
 * @property {string} [chartType="activity"] - Chart type: "activity" (by date) or "cohort" (by date diff)
 * @property {string} [title] - Custom chart title
 * @property {number} [maxEvents=10] - Maximum number of events to display
 */

/**
 * FTUELineChart component for displaying FTUE metrics with multiple events as series
 * @param {FTUELineChartProps} props - Component props
 * @returns {JSX.Element} FTUELineChart component
 */
const FTUELineChart = ({ 
  data = [], 
  loading = false, 
  className = "",
  chartType = "activity",
  title,
  maxEvents = 10
}) => {
  // Truncate event names to prevent them from being too long
  const truncateEventName = (eventName) => {
    if (!eventName || eventName.length <= MAX_EVENT_NAME_LENGTH) {
      return eventName;
    }
    return eventName.substring(0, MAX_EVENT_NAME_LENGTH - 3) + '...';
  };

  const processMultiEventData = (rawData, type) => {
    if (!rawData || rawData.length === 0) return [];

    // Group data by event name
    const eventGroups = {};
    rawData.forEach(item => {
      if (!item.event_name || item.user_rate === null) return;
      
      if (!eventGroups[item.event_name]) {
        eventGroups[item.event_name] = [];
      }
      eventGroups[item.event_name].push(item);
    });

    // Get top events by total user count
    const eventStats = Object.entries(eventGroups).map(([eventName, items]) => {
      const totalUsers = items.reduce((sum, item) => sum + (item.user_triggered || 0), 0);
      return {
        eventName,
        totalUsers,
        items: items.sort((a, b) => {
          if (type === "activity") {
            return new Date(a.event_date) - new Date(b.event_date);
          } else {
            return a.date_diff - b.date_diff;
          }
        })
      };
    });

    // Sort by total users and take top events
    const topEvents = eventStats
      .sort((a, b) => b.totalUsers - a.totalUsers)
      .slice(0, maxEvents);

    return topEvents.map((eventStat) => {
      const { eventName, items } = eventStat;
      
      return {
        name: truncateEventName(eventName),
        x: items.map(item => {
          if (type === "activity") {
            return item.event_date;
          } else {
            return item.date_diff;
          }
        }),
        y: items.map(item => item.user_rate || 0),
        raw: items,
        customSeriesConfig: {
          areaStyle: {
            opacity: 0.05
          },
          lineStyle: {
            width: 2,
            type: 'solid',
          },
          symbol: 'circle',
          symbolSize: 6,
          itemStyle: {
            borderColor: '#FFFFFF',
            borderWidth: 1
          }
        }
      };
    });
  };

  // Transform data for LineChart component
  const chartData = useMemo(() => {
    const processedData = processMultiEventData(data, chartType);
    return { data: processedData };
  }, [data, chartType, maxEvents]);

  // Custom tooltip formatter
  const customTooltipFormatter = (params) => {
    if (!params) return "";

    // Handle both single item (trigger: "item") and array (trigger: "axis")
    const paramArray = Array.isArray(params) ? params : [params];
    if (paramArray.length === 0) return "";

    const param = paramArray[0];
    const seriesData = chartData.data.find(d => d.name === param.seriesName);
    const dataIndex = param.dataIndex;
    const dataItem = seriesData?.raw?.[dataIndex];

    if (!dataItem) return "";

    let result = "";

    // X-axis value header
    if (param.axisValue !== undefined) {
      result += `<div style="font-weight: 600; margin-bottom: 8px; color: #ffffff;">${param.axisValue}</div>`;
    }

    // Total users below X-axis value
    const totalUsers = chartType === "activity" ? dataItem.DAU : dataItem.total_users;
    if (totalUsers !== undefined && totalUsers !== null) {
      result += `<div style="font-weight: 500; margin-bottom: 5px; color: #d1d5db; font-size: 13px;">Total Users: ${totalUsers.toLocaleString()}</div>`;
    }

    // Event information
    const value = typeof param.value[1] === "number" ? (param.value[1] * 100).toFixed(2) + "%" : param.value[1];
    
    result += `
      <div style="margin: 5px 0; padding: 5px 0;">
        <div style="display: flex; align-items: center; margin-bottom: 6px;">
          <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background-color: ${param.color || '#ccc'}; margin-right: 8px;"></span>
          <span style="font-weight: 500; color: #e5e7eb;">${param.seriesName || 'Unknown Event'}</span>
        </div>
        <div style="margin-left: 20px;">
          <div style="color: #ffffff; font-weight: 600; margin-bottom: 4px;">Rate: ${value}</div>
    `;

    // User triggered count
    if (dataItem.user_triggered !== undefined && dataItem.user_triggered !== null) {
      result += `
          <div style="color: #9ca3af; font-size: 12px;">
            Users Triggered: ${dataItem.user_triggered.toLocaleString()}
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
            const value = typeof dataItem[field] === 'number' ? dataItem[field].toLocaleString() : dataItem[field];
            result += `
              <div style="color: #9ca3af; font-size: 12px;">
                ${formattedField}: ${value}
              </div>
            `;
          }
        });
      }
    });

    // Time Intervals (if available)
    if (dataItem.time_intervals !== undefined && dataItem.time_intervals !== null) {
      result += `
          <div style="color: #9ca3af; font-size: 12px;">
            Time Intervals: ${dataItem.time_intervals.toFixed(1)}s
          </div>
      `;
    }

    result += `
        </div>
      </div>
    `;

    return result;
  };

  // Custom Y-axis configuration for percentage formatting
  const yAxisConfig = {
    name: chartType === "activity" ? "User Rate" : "Cumulative User Rate",
    axisLabel: {
      formatter: (value) => {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) return "0%";
        return (numValue * 100).toFixed(0) + "%";
      },
    },
  };

  // Custom X-axis configuration based on chart type
  const xAxisConfig = {
    name: chartType === "activity" ? "Date" : "Days Since Install Date",
    axisLabel: {
      interval: 0,
      formatter: (value) => {
        if (chartType === "activity") {
          try {
            const date = new Date(value);
            return date.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            });
          } catch {
            return value;
          }
        } else {
          return value; // Raw number format
        }
      }
    },
    axisTick: {
      alignWithLabel: true,
    }
  };

  // Default titles based on chart type
  const defaultTitle = title || (chartType === "activity" 
    ? "Metrics by Date - All Events"
    : "Cumulative Metrics by Date Diff - All Events");
    
  const tooltipText = chartType === "activity"
    ? "Hover over points to see daily metrics for each event"
    : "Hover over points to see cumulative metrics by days since first event";
  
  const emptyStateText = chartType === "activity"
    ? "No activity data available for any events"
    : "No cohort data available for any events";
    
  const loadingText = chartType === "activity"
    ? "Loading activity metrics..."
    : "Loading cohort metrics...";

  return (
    <div className={className}>
      <LineChart
        title={defaultTitle}
        chartData={chartData}
        loading={loading}
        height={380}
        yAxis={yAxisConfig}
        xAxis={xAxisConfig}
        tooltipText={tooltipText}
        tooltip={{
          trigger: "item",
          formatter: customTooltipFormatter,
          backgroundColor: "rgba(17, 24, 39, 0.95)",
          borderColor: "#374151",
          borderWidth: 1,
          textStyle: {
            color: "#ffffff",
            fontSize: 14,
            fontWeight: 500,
          },
          extraCssText: "box-shadow: 0 4px 20px rgba(0,0,0,0.15); border-radius: 8px; padding: 12px; backdrop-filter: blur(10px);",
        }}
        smoothLines={true}
        showGrid={true}
        showToolbox={true}
        emptyStateText={emptyStateText}
        loadingText={loadingText}
        enableAnimation={true}
        animationDuration={500}
        showLegend={true}
        legend={{
          show: true,
          type: "scroll",
          orient: "horizontal",
          top: 30,
          left: "center",
          itemWidth: 12,
          itemHeight: 12,
          itemGap: 8,
          pageIconColor: "#6b7280",
          pageIconInactiveColor: "#d1d5db",
          pageTextStyle: {
            color: "#6b7280",
            fontSize: 12,
          },
          textStyle: {
            color: "#6b7280",
            fontWeight: 500,
            fontSize: 12,
          },
          pageButtonItemGap: 8,
          pageButtonGap: 12,
          pageButtonPosition: "end",
        }}
        responsive={true}
        gridMargins={{
            left: "5%",
            right: "5%", 
            top: "20%",
            bottom: "10%"
        }}
      />
    </div>
  );
};

export default FTUELineChart;
