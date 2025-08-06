import React from "react";
import ReactECharts from "echarts-for-react";
import {
  transformDataForCompareMode,
  getCompareModeYAxisRange,
  createTooltipFormatter,
} from "@/components/AbTestExperiment/utils/compareMode";

/**
 * @typedef {Object} ChartDataItem
 * @property {string} name - Data series name
 * @property {Array} x - X-axis data
 * @property {Array} y - Y-axis data
 * @property {string} hovertemplate - Hover template
 */

/**
 * @typedef {Object} ChartData
 * @property {ChartDataItem[]} data - Chart data array
 */

/**
 * @typedef {Object} Annotation
 * @property {string} type - Annotation type
 * @property {string|number} x - X coordinate
 * @property {string|number} y - Y coordinate
 * @property {string} text - Annotation text
 */

/**
 * @typedef {Object} TooltipProps
 * @property {string} text - Tooltip text
 * @property {React.ReactNode} children - Tooltip children
 */

/**
 * @typedef {Object} MainChartsProps
 * @property {ChartData} metricByDateChartData - Metric by date chart data
 * @property {ChartData} metricByDateDiffChartData - Metric by date difference chart data
 * @property {Annotation[]} [annotations=[]] - Chart annotations
 * @property {boolean} [loading=false] - Loading state
 * @property {boolean} [compareMode=false] - Compare mode state
 * @property {Function} [onCompareModeChange] - Compare mode change handler
 * @property {Function} [onExportCSV] - Export CSV handler
 * @property {string} [chartId="main-charts"] - Chart ID
 * @property {boolean} [hideToolbar=false] - Whether to hide toolbar
 */

/**
 * Tooltip component for displaying hover information
 * @param {TooltipProps} props - Component props
 * @returns {JSX.Element} Tooltip component
 */
const Tooltip = ({ text, children }) => (
  <span className="relative group cursor-help">
    {children}
    <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
      {text}
    </span>
  </span>
);

/**
 * MainCharts component for displaying metric charts
 * @param {MainChartsProps} props - Component props
 * @returns {JSX.Element} MainCharts component
 */
const MainCharts = ({
  metricByDateChartData,
  metricByDateDiffChartData,
  annotations = [],
  loading = false,
  compareMode = false,
  onCompareModeChange = () => {},
  onExportCSV = () => {},
  chartId = "main-charts", // Add unique identifier prop
  hideToolbar = false, // New prop to hide toolbar when provided externally
}) => {
  // Generate unique instance ID to prevent conflicts during panel collapse/expand
  const instanceId = React.useMemo(
    () => `${chartId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    [chartId]
  );

  // Cleanup effect to prevent memory leaks
  React.useEffect(() => {
    return () => {
      // Cleanup function - ECharts will handle disposal automatically
    };
  }, [instanceId]);

  // Professional analytics color palette
  const colorPalette = [
    "#6366f1", // Indigo
    "#f59e0b", // Amber
    "#ef4444", // Red
    "#10b981", // Emerald
    "#8b5cf6", // Violet
    "#06b6d4", // Cyan
    "#f97316", // Orange
    "#ec4899", // Pink
    "#84cc16", // Lime
  ];

  // Modern chart configuration with enhanced UX
  const getBaseChartConfig = (yAxisRange = {}) => ({
    id: instanceId, // Use unique instance ID to prevent ECharts internal conflicts
    color: colorPalette,
    backgroundColor: "transparent",
    animation: true,
    animationDuration: 500,
    animationEasing: "cubicOut",
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(17, 24, 39, 0.95)",
      borderColor: "#374151",
      borderWidth: 1,
      textStyle: {
        color: "#ffffff",
        fontSize: 14,
        fontWeight: 500,
      },
      extraCssText:
        "box-shadow: 0 4px 20px rgba(0,0,0,0.15); border-radius: 8px; padding: 8px 12px; backdrop-filter: blur(10px);",
      formatter: createTooltipFormatter(compareMode),
    },
    legend: {
      top: 8,
      left: "center",
      icon: "circle",
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 16,
      textStyle: {
        color: "#6b7280",
        fontWeight: 500,
        fontSize: 12,
      },
      pageIconColor: "#6b7280",
      pageIconInactiveColor: "#d1d5db",
      pageTextStyle: {
        color: "#6b7280",
        fontSize: 12,
      },
    },
    grid: {
      left: "3%",
      right: "5%",
      bottom: "8%",
      top: "12%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      axisLine: {
        show: true,
        lineStyle: {
          color: "#e5e7eb",
          width: 1,
        },
      },
      axisLabel: {
        color: "#6b7280",
        fontWeight: 500,
        fontSize: 12,
        margin: 12,
      },
      axisTick: {
        show: true,
        alignWithLabel: true,
        length: 8,
        lineStyle: {
          color: "#e5e7eb",
          width: 1,
        },
      },
      splitLine: {
        show: false,
      },
      name: "",
      nameLocation: "middle",
      nameGap: 35,
      nameTextStyle: {
        color: "#6b7280",
        fontWeight: 400,
        fontSize: 12,
      },
    },
    yAxis: {
      type: "value",
      axisLine: {
        show: true,
        lineStyle: {
          color: "#e5e7eb",
          width: 1,
        },
      },
      axisLabel: {
        color: "#6b7280",
        fontWeight: 500,
        fontSize: 12,
        margin: 8,
        formatter: compareMode ? (value) => value.toFixed(0) + "%" : undefined,
      },
      axisTick: {
        show: true,
        length: 8,
        lineStyle: {
          color: "#e5e7eb",
          width: 1,
        },
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: "#f3f4f6",
          type: "dashed",
          width: 1,
          opacity: 0.6,
        },
      },
      min: yAxisRange.min,
      max: yAxisRange.max,
    },
  });

  // Clean line chart series configuration
  const createSeries = (data, colorPalette) => {
    return data.map((trace, idx) => ({
      name: trace.name || trace.hovertemplate?.split("<b>")[1]?.split("</b>")[0] || "Series",
      type: "line",
      data: trace.x.map((x, index) => [x, trace.y[index]]),
      smooth: true,
      lineStyle: {
        width: 2.5,
        color: colorPalette[idx % colorPalette.length],
      },
      symbol: "circle",
      symbolSize: 6,
      itemStyle: {
        color: colorPalette[idx % colorPalette.length],
        borderWidth: 2,
      },
      emphasis: {
        lineStyle: {
          width: 3.5,
        },
        itemStyle: {
          symbolSize: 8,
        },
      },
    }));
  };

  // Common function to create chart option
  const createChartOption = (chartData, annotationType, emptyDataLabels, emptyXAxisData) => {
    if (!chartData?.data || chartData.data.length === 0) {
      const baseConfig = getBaseChartConfig();
      return {
        ...baseConfig,
        legend: {
          ...baseConfig.legend,
          data: ["Baseline", "Variant 1"], // Show legend even when no data
        },
        series: [], // Empty series but keep grid and axes
        xAxis: {
          ...baseConfig.xAxis,
          data: emptyXAxisData, // Show sample data for grid
        },
        yAxis: {
          ...baseConfig.yAxis,
          min: compareMode ? -50 : 0,
          max: compareMode ? 50 : 100, // Set reasonable range for empty chart
        },
      };
    }

    // Transform data for compare mode
    const transformedData = transformDataForCompareMode(chartData, compareMode);

    // Calculate Y-axis range for compare mode
    const yAxisRange = getCompareModeYAxisRange(transformedData, compareMode);

    const baseConfig = getBaseChartConfig(yAxisRange);
    const series = createSeries(transformedData, colorPalette);

    const filteredAnnotations = annotations
      .filter((a) => a.type === annotationType)
      .map((a) => ({
        type: "text",
        x: a.x,
        y: a.y,
        text: a.text,
        textStyle: {
          backgroundColor: "#fef08a",
          borderColor: "#facc15",
          borderWidth: 1,
          borderRadius: 4,
          padding: [4, 8],
          fontSize: 12,
        },
      }));

    return {
      ...baseConfig,
      legend: {
        ...baseConfig.legend,
        data: series.map((s) => s.name),
      },
      series: series,
      graphic: filteredAnnotations,
    };
  };

  // Convert ECharts format for metric cohort chart
  const getMetricCohortOption = () => {
    const option = createChartOption(metricByDateDiffChartData, "date_diff", [
      "Day 1",
      "Day 2",
      "Day 3",
      "Day 7",
      "Day 14",
      "Day 30",
    ]);
    // Add x-axis label for cohort chart
    option.xAxis.name = "Days since entered date";
    return option;
  };

  // Convert ECharts format for metric activity chart
  const getMetricActivityOption = () => {
    const option = createChartOption(metricByDateChartData, "date", ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]);
    // Add x-axis label for activity chart
    option.xAxis.name = "Date";
    return option;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg">
      {/* Header Controls - Only show if not hidden */}
      <div className="w-full flex flex-col lg:flex-row gap-8 justify-center">
        {/* Metric Activity (move to left) */}
        <div className="w-full lg:w-1/2 flex flex-col">
          {/* Enhanced chart container */}
          <div className="flex flex-col min-w-0 max-w-full">
            <div className="flex items-center gap-4 mb-4 ml-[3%]">
              <div className="w-1 h-6 bg-green-500 rounded-full"></div>
              <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg">
                {compareMode ? "Relative Change (Activity)" : "Metric Activity"}
              </span>
              <Tooltip
                text={
                  compareMode
                    ? "Shows percentage change vs baseline by calendar date."
                    : "Shows cumulative metric value per user by calendar date."
                }
              >
                <i className="pi pi-info-circle text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors" />
              </Tooltip>
            </div>
            {loading ? (
              <div className="relative dark:bg-gray-700 rounded-lg p-2" style={{ height: "350px" }}>
                <div className="flex items-center justify-center h-full">
                  <div className="text-gray-500 dark:text-gray-400">Loading...</div>
                </div>
              </div>
            ) : (
              <div className="dark:bg-gray-700 rounded-lg p-2">
                <ReactECharts
                  key={`${instanceId}-activity`}
                  option={getMetricActivityOption()}
                  style={{ height: "350px", width: "100%", maxHeight: "350px", background: "transparent" }}
                  opts={{ renderer: "canvas" }}
                />
              </div>
            )}
          </div>
        </div>
        {/* Metric Cohort (move to right) */}
        <div className="w-full lg:w-1/2 flex flex-col">
          {/* Enhanced chart container */}
          <div className="flex flex-col min-w-0 max-w-full">
            <div className="flex items-center gap-4 mb-4 ml-[3%]">
              <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
              <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg">
                {compareMode ? "Relative Change (Cohort)" : "Metric Cohort"}
              </span>
              <Tooltip
                text={
                  compareMode
                    ? "Shows percentage change vs baseline by days since user entered test."
                    : "Shows metric change by days since user entered test."
                }
              >
                <i className="pi pi-info-circle text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors" />
              </Tooltip>
            </div>
            {loading ? (
              <div className="relative dark:bg-gray-700 rounded-lg p-2" style={{ height: "350px" }}>
                <div className="flex items-center justify-center h-full">
                  <div className="text-gray-500 dark:text-gray-400">Loading...</div>
                </div>
              </div>
            ) : (
              <div className="dark:bg-gray-700 rounded-lg p-2">
                <ReactECharts
                  key={`${instanceId}-cohort`}
                  option={getMetricCohortOption()}
                  style={{ height: "350px", width: "100%", maxHeight: "350px", background: "transparent" }}
                  opts={{ renderer: "canvas" }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainCharts;
