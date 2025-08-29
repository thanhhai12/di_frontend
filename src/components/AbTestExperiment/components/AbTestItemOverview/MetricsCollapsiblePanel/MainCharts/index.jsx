import React from "react";
import LineChart from "@/components/Common/Charts/LineChart";
import { transformDataForCompareMode } from "@/components/AbTestExperiment/utils/compareMode";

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
 * MainCharts component for displaying metric charts using LineChart
 * @param {MainChartsProps} props - Component props
 * @returns {JSX.Element} MainCharts component
 */
const MainCharts = ({
  metricByDateChartData,
  metricByDateDiffChartData,
  loading = false,
  compareMode = false,
  chartId = "main-charts",
}) => {
  // Transform data for compare mode
  const transformedActivityData = React.useMemo(() => {
    return transformDataForCompareMode(metricByDateChartData, compareMode);
  }, [metricByDateChartData, compareMode]);

  const transformedCohortData = React.useMemo(() => {
    return transformDataForCompareMode(metricByDateDiffChartData, compareMode);
  }, [metricByDateDiffChartData, compareMode]);

  // Convert transformed data to LineChart format
  const convertToLineChartData = React.useCallback((transformedData) => {
    if (!transformedData || transformedData.length === 0) {
      return { data: [] };
    }

    return {
      data: transformedData.map((series) => ({
        name: series.name,
        x: series.x || [],
        y: series.y || [],
      })),
    };
  }, []);

  // Create custom tooltip formatter for compare mode
  const customTooltipFormatter = React.useCallback(
    (params) => {
      if (!params || params.length === 0) return "";

      let result = `<div style="font-weight: 600; margin-bottom: 8px;">${params[0].axisValue}</div>`;

      params.forEach((param) => {
        const value = typeof param.value[1] === "number" ? param.value[1] : parseFloat(param.value[1]) || 0;
        const formattedValue = compareMode ? `${value.toFixed(1)}%` : value.toFixed(4);

        result += `
          <div style="display: flex; align-items: center; margin: 4px 0;">
            <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px;"></span>
            <span style="font-weight: 500; color: #e5e7eb;">${param.seriesName}:</span>
            <span style="margin-left: 8px; font-weight: 600;">${formattedValue}</span>
          </div>
        `;
      });

      return result;
    },
    [compareMode]
  );

  // Create Y-axis configuration for compare mode
  const createYAxisConfig = React.useCallback(() => {
    if (compareMode) {
      return {
        name: "Pct Change (%)",
        axisLabel: {
          formatter: (value) => `${parseFloat(value).toFixed(0)}%`,
        },
      };
    }
    return {
      name: "Metric Value",
    };
  }, [compareMode]);

  // Common chart configuration
  const getCommonChartConfig = React.useCallback(
    (overrides = {}) => ({
      loading,
      height: 320,
      tooltip: { trigger: "axis", formatter: customTooltipFormatter },
      yAxis: createYAxisConfig(),
      showToolbox: true,
      toolboxFeatures: ["saveAsImage", "dataView", "dataZoom"],
      enableAnimation: true,
      animationDuration: 500,
      ...overrides,
    }),
    [loading, customTooltipFormatter, createYAxisConfig]
  );

  // Chart configurations
  const chartConfigs = React.useMemo(
    () => [
      {
        key: "activity",
        title: compareMode ? "Relative Change (Activity)" : "Metric Activity",
        tooltipText: compareMode
          ? "Shows percentage change vs baseline by calendar date."
          : "Shows cumulative metric value per user by calendar date.",
        data: convertToLineChartData(transformedActivityData),
        config: getCommonChartConfig({
          xAxis: { name: "Date" },
          formatDates: true,
          dateFormat: "DD-MMM-YY",
          emptyStateText: "No activity data available",
          chartId: `${chartId}-activity`,
        }),
      },
      {
        key: "cohort",
        title: compareMode ? "Relative Change (Cohort)" : "Metric Cohort",
        tooltipText: compareMode
          ? "Shows percentage change vs baseline by days since user entered test."
          : "Shows metric change by days since user entered test.",
        data: convertToLineChartData(transformedCohortData),
        config: getCommonChartConfig({
          xAxis: { name: "Days since entered date" },
          emptyStateText: "No cohort data available",
          chartId: `${chartId}-cohort`,
        }),
      },
    ],
    [compareMode, convertToLineChartData, transformedActivityData, transformedCohortData, getCommonChartConfig, chartId]
  );

  // Render individual chart
  const renderChart = React.useCallback(
    (chartConfig) => (
      <div key={chartConfig.key} className="w-full lg:w-1/2 flex flex-col">
        <LineChart
          title={chartConfig.title}
          tooltipText={chartConfig.tooltipText}
          chartData={chartConfig.data}
          {...chartConfig.config}
        />
      </div>
    ),
    []
  );

  return <div className="w-full flex flex-col lg:flex-row gap-6 justify-center">{chartConfigs.map(renderChart)}</div>;
};

export default MainCharts;
