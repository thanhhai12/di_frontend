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
 * @property {string} [subtitle] - Custom chart subtitle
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

    // Get top events by total user count or data points
    const eventStats = Object.entries(eventGroups).map(([eventName, items]) => {
      const totalUsers = items.reduce((sum, item) => sum + (item.user_triggered || 0), 0);
      return {
        eventName,
        totalUsers,
        dataPoints: items.length,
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

    return topEvents.map((eventStat, index) => {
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
    if (!params || params.length === 0) return "";

    let result = `<div style="font-weight: 600; margin-bottom: 8px;">${params[0].axisValue}</div>`;

    params.forEach((param) => {
      const seriesData = chartData.data.find(d => d.name === param.seriesName);
      const dataIndex = param.dataIndex;
      const dataItem = seriesData?.raw?.[dataIndex];

      const value = typeof param.value[1] === "number" ? (param.value[1] * 100).toFixed(2) + "%" : param.value[1];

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

        // Total Users (DAU for activity, total_users for cohort)
        const totalUsers = chartType === "activity" ? dataItem.DAU : dataItem.total_users;
        if (totalUsers !== undefined) {
          result += `
            <div style="margin-left: 20px; font-size: 12px; color: #9ca3af;">
              Total Users: ${totalUsers.toLocaleString()}
            </div>
          `;
        }

        // Time Intervals (if available)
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

  // Custom Y-axis configuration for percentage formatting
  const yAxisConfig = {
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
    
  const yAxisLabel = chartType === "activity" ? "User Rate" : "Cumulative User Rate";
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
        // subtitle={defaultSubtitle}
        chartData={chartData}
        loading={loading}
        height={400}
        yAxisLabel={yAxisLabel}
        tooltipText={tooltipText}
        customTooltipFormatter={customTooltipFormatter}
        yAxisConfig={yAxisConfig}
        xAxisConfig={xAxisConfig}
        smoothLines={true}
        showGrid={true}
        showToolbox={true}
        emptyStateText={emptyStateText}
        loadingText={loadingText}
        enableAnimation={true}
        animationDuration={500}
        showLegend={true}
        legendPosition="bottom"
        responsive={true}
        gridMargins={{
            left: "10%",
            right: "5%", 
            top: "8%",
            bottom: "20%"
        }}
      />
    </div>
  );
};

export default FTUELineChart;
