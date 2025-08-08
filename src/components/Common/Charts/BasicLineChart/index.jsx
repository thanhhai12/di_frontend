import React, { useMemo, useCallback, useRef } from "react";
import ReactECharts from "echarts-for-react";
import { Tooltip } from "primereact/tooltip";
import { Button } from "primereact/button";
import InsetSpinner from "@/components/InsetSpinner";

/**
 * @typedef {Object} ChartDataItem
 * @property {string} name - Data series name
 * @property {Array} x - X-axis data
 * @property {Array} y - Y-axis data
 * @property {string} [hovertemplate] - Hover template
 */

/**
 * @typedef {Object} ChartData
 * @property {ChartDataItem[]} data - Chart data array
 */

/**
 * @typedef {Object} BasicLineChartProps
 * @property {string} [title="Line Chart"] - Chart title
 * @property {string} [subtitle] - Chart subtitle
 * @property {ChartData} chartData - Chart data
 * @property {boolean} [loading=false] - Loading state
 * @property {string} [chartId] - Chart ID for unique identification
 * @property {Object} [layout] - Custom layout overrides
 * @property {string} [xAxisLabel] - X-axis label
 * @property {string} [yAxisLabel] - Y-axis label
 * @property {string} [tooltipText] - Tooltip text for info icon
 * @property {string} [className] - Additional CSS classes
 * @property {number} [height=300] - Chart height
 * @property {boolean} [showHeader=true] - Whether to show the header section
 * @property {boolean} [showLegend=true] - Whether to show the legend
 * @property {string} [legendPosition="top"] - Legend position ('top', 'bottom', 'left', 'right')
 * @property {boolean} [smoothLines=true] - Whether to use smooth line curves
 * @property {boolean} [showGrid=true] - Whether to show grid lines
 * @property {string} [theme='light'] - Chart theme ('light' or 'dark')
 * @property {Array} [customColors] - Custom color palette array
 * @property {Function} [customTooltipFormatter] - Custom tooltip formatter function
 * @property {Object} [yAxisConfig] - Custom Y-axis configuration
 * @property {Object} [xAxisConfig] - Custom X-axis configuration
 * @property {boolean} [enableZoom=false] - Whether to enable zoom functionality
 * @property {boolean} [enableDataZoom=false] - Whether to enable data zoom slider
 * @property {string} [emptyStateText="No Data Available"] - Text to show when no data
 * @property {React.ReactNode} [headerActions] - Custom header actions/buttons
 * @property {Function} [onChartClick] - Chart click handler
 * @property {Function} [onLegendClick] - Legend click handler
 * @property {boolean} [enableExport=false] - Whether to show export button
 * @property {boolean} [responsive=true] - Whether chart should be responsive
 * @property {boolean} [enableAnimation=true] - Whether to enable chart animations
 * @property {number} [animationDuration=500] - Animation duration in milliseconds
 * @property {Function} [onDataProcessed] - Callback when data is processed
 * @property {boolean} [showLoadingText=true] - Whether to show loading text
 * @property {string} [loadingText="Loading..."] - Custom loading text
 * @property {Object} [accessibility] - Accessibility configuration
 */

/**
 * BasicLineChart component for displaying line charts with consistent styling
 * @param {BasicLineChartProps} props - Component props
 * @returns {JSX.Element} BasicLineChart component
 */
const BasicLineChart = ({
  title = "Line Chart",
  subtitle,
  chartData,
  loading = false,
  chartId = "line-chart",
  xAxisLabel,
  yAxisLabel,
  tooltipText,
  height = 400,
  showHeader = true,
  showLegend = true,
  legendPosition = "top",
  smoothLines = true,
  showGrid = true,
  theme = "light",
  customColors,
  customTooltipFormatter,
  yAxisConfig = {},
  xAxisConfig = {},
  enableZoom = false,
  enableDataZoom = false,
  emptyStateText = "No Data Available",
  headerActions,
  onChartClick,
  onLegendClick,
  enableExport = false,
  responsive = true,
  enableAnimation = true,
  animationDuration = 500,
  onDataProcessed,
  showLoadingText = true,
  loadingText = "Loading...",
  accessibility = {},
}) => {
  // Refs for chart instance and container
  const chartRef = useRef(null);
  const containerRef = useRef(null);

  // Data validation and error handling
  const validatedChartData = useMemo(() => {
    if (!chartData?.data) {
      return { data: [], isValid: false, error: "No chart data provided" };
    }

    const validatedData = chartData.data.filter((item) => {
      if (!item.name || !Array.isArray(item.x) || !Array.isArray(item.y)) {
        console.warn("Invalid chart data item:", item);
        return false;
      }
      if (item.x.length !== item.y.length) {
        console.warn("X and Y arrays must have the same length:", item);
        return false;
      }
      return true;
    });

    return {
      data: validatedData,
      isValid: validatedData.length > 0,
      error: validatedData.length === 0 ? "No valid data series found" : null,
    };
  }, [chartData]);

  // Notify parent when data is processed
  React.useEffect(() => {
    if (onDataProcessed) {
      onDataProcessed(validatedChartData);
    }
  }, [validatedChartData, onDataProcessed]);
  // Generate unique instance ID to prevent conflicts
  const instanceId = useMemo(() => `${chartId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, [chartId]);

  // Export functionality
  const handleExport = useCallback(
    (format = "png") => {
      if (!chartRef.current) return;

      const chartInstance = chartRef.current.getEchartsInstance();
      const dataURL = chartInstance.getDataURL({
        type: format,
        pixelRatio: 2,
        backgroundColor: theme === "dark" ? "#374151" : "#ffffff",
      });

      const link = document.createElement("a");
      link.download = `${title.replace(/\s+/g, "_").toLowerCase()}.${format}`;
      link.href = dataURL;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    [theme, title]
  );

  // Professional analytics color palette
  const defaultColorPalette = useMemo(
    () => [
      "#2563eb", // blue-600
      "#f59e0b", // amber-500
      "#10b981", // emerald-500
      "#ef4444", // red-500
      "#8b5cf6", // violet-500
      "#06b6d4", // cyan-500
      "#f97316", // orange-500
      "#ec4899", // pink-500
      "#84cc16", // lime-500
      "#6366f1", // indigo-500
      "#14b8a6", // teal-500
      "#f43f5e", // rose-500
    ],
    []
  );

  const colorPalette = customColors || defaultColorPalette;

  // Theme-based styling with enhanced color support
  const themeConfig = useMemo(() => {
    const isDark = theme === "dark";
    return {
      isDark,
      textColor: isDark ? "#e5e7eb" : "#374151",
      axisLineColor: isDark ? "#9ca3af" : "#adb5bd",
      gridColor: isDark ? "#4b5563" : "#e9ecef",
      backgroundColor: isDark ? "#374151" : "#ffffff",
      tooltipBg: isDark ? "rgba(31, 41, 55, 0.95)" : "rgba(17, 24, 39, 0.95)",
      borderColor: isDark ? "#4b5563" : "#374151",
    };
  }, [theme]);

  // Dynamic grid configuration based on legend position
  const getGridConfig = useCallback(() => {
    const baseGrid = {
      containLabel: true,
      ...(responsive && {
        left: "auto",
        right: "auto",
        top: "auto",
        bottom: "auto",
      }),
    };

    if (!responsive) {
      switch (legendPosition) {
        case "top":
          return {
            ...baseGrid,
            left: "5%",
            right: "5%",
            bottom: "10%",
            top: showLegend ? "15%" : "8%",
          };
        case "bottom":
          return {
            ...baseGrid,
            left: "3%",
            right: "5%",
            bottom: showLegend ? "15%" : "8%",
            top: "8%",
          };
        case "left":
          return {
            ...baseGrid,
            left: showLegend ? "15%" : "3%",
            right: "5%",
            bottom: "8%",
            top: "8%",
          };
        case "right":
          return {
            ...baseGrid,
            left: "3%",
            right: showLegend ? "15%" : "5%",
            bottom: "8%",
            top: "8%",
          };
        default:
          return {
            ...baseGrid,
            left: "3%",
            right: "5%",
            bottom: "8%",
            top: showLegend ? "12%" : "8%",
          };
      }
    }

    // Responsive grid configuration
    return {
      ...baseGrid,
      left: showLegend && legendPosition === "left" ? "18%" : "8%",
      right: showLegend && legendPosition === "right" ? "15%" : "5%",
      top: showLegend && legendPosition === "top" ? "15%" : "8%",
      bottom: showLegend && legendPosition === "bottom" ? "15%" : "10%",
    };
  }, [legendPosition, showLegend, responsive]);

  // Dynamic legend configuration based on position
  // Dynamic legend configuration based on position
  const getLegendConfig = useCallback(() => {
    if (!showLegend) return { show: false };

    const baseLegend = {
      icon: "circle",
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 16,
      textStyle: {
        color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
        fontWeight: 500,
        fontSize: 12,
      },
      pageIconColor: themeConfig.isDark ? "#9ca3af" : "#6b7280",
      pageIconInactiveColor: themeConfig.isDark ? "#4b5563" : "#d1d5db",
      pageTextStyle: {
        color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
        fontSize: 12,
      },
    };

    switch (legendPosition) {
      case "top":
        return {
          ...baseLegend,
          top: 8,
          left: "center",
        };
      case "bottom":
        return {
          ...baseLegend,
          bottom: 8,
          left: "center",
        };
      case "left":
        return {
          ...baseLegend,
          left: 8,
          top: "center",
          orient: "vertical",
        };
      case "right":
        return {
          ...baseLegend,
          right: 8,
          top: "center",
          orient: "vertical",
        };
      default:
        return {
          ...baseLegend,
          top: 8,
          left: "center",
        };
    }
  }, [showLegend, legendPosition, themeConfig]);

  // Modern chart configuration with enhanced UX
  const getBaseChartConfig = useCallback(
    () => ({
      id: instanceId,
      color: colorPalette,
      backgroundColor: themeConfig.backgroundColor,
      animation: enableAnimation,
      animationDuration: animationDuration,
      animationEasing: "cubicOut",
      // media: responsive
      //   ? [
      //       {
      //         query: { maxWidth: 768 },
      //         option: {
      //           legend: {
      //             ...getLegendConfig(),
      //             orient: "horizontal",
      //             top: "auto",
      //             bottom: 0,
      //           },
      //           grid: {
      //             ...getGridConfig(),
      //             bottom: "20%",
      //           },
      //         },
      //       },
      //     ]
      //   : undefined,
      tooltip: {
        trigger: "axis",
        backgroundColor: themeConfig.tooltipBg,
        borderColor: themeConfig.borderColor,
        borderWidth: 1,
        textStyle: {
          color: "#ffffff",
          fontSize: 14,
          fontWeight: 500,
        },
        extraCssText:
          "box-shadow: 0 4px 20px rgba(0,0,0,0.15); border-radius: 8px; padding: 8px 12px; backdrop-filter: blur(10px);",
        confine: true,
        formatter:
          customTooltipFormatter ||
          ((params) => {
            if (!params || params.length === 0) return "";

            let result = `<div style="font-weight: 600; margin-bottom: 8px;">${params[0].axisValue}</div>`;

            params.forEach((param) => {
              const value = typeof param.value[1] === "number" ? param.value[1].toFixed(4) : param.value[1];

              result += `
            <div style="display: flex; align-items: center; margin: 4px 0;">
              <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px;"></span>
              <span style="font-weight: 500; color: #e5e7eb;">${param.seriesName}:</span>
              <span style="margin-left: 8px; font-weight: 600;">${value}</span>
            </div>
          `;
            });

            return result;
          }),
      },
      legend: getLegendConfig(),
      grid: getGridConfig(),
      xAxis: {
        type: "category",
        boundaryGap: false,
        axisLine: {
          show: true,
          lineStyle: {
            color: themeConfig.axisLineColor,
            width: 1,
          },
        },
        axisLabel: {
          color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
          fontWeight: 500,
          fontSize: 12,
          margin: 10,
        },
        axisTick: {
          show: true,
          alignWithLabel: true,
          length: 6,
          lineStyle: {
            color: themeConfig.axisLineColor,
            width: 1,
          },
        },
        splitLine: {
          show: false,
        },
        name: xAxisLabel || "",
        nameLocation: "middle",
        nameGap: 35,
        nameTextStyle: {
          color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
          fontWeight: 400,
          fontSize: 12,
        },
        ...xAxisConfig,
      },
      yAxis: {
        type: "value",
        axisLine: {
          show: true,
          lineStyle: {
            color: themeConfig.axisLineColor,
            width: 1,
          },
        },
        axisLabel: {
          color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
          fontWeight: 500,
          fontSize: 12,
          margin: 10,
          formatter: (value) => {
            const numValue = parseFloat(value);
            if (isNaN(numValue)) return "0";
            
            // Dynamic rounding based on value range
            const absValue = Math.abs(numValue);
            if (absValue <= 1) {
              return numValue.toFixed(2); // 2 decimals for values <= 1
            } else if (absValue <= 100) {
              return numValue.toFixed(1); // 1 decimal for values <= 100
            } else {
              return Math.round(numValue).toString(); // Integer for values > 100
            }
          },
        },
        axisTick: {
          show: true,
          length: 6,
          lineStyle: {
            color: themeConfig.axisLineColor,
            width: 1,
          },
        },
        splitLine: {
          show: showGrid,
          lineStyle: {
            color: themeConfig.gridColor,
            type: "dotted",
            width: 1,
            opacity: 0.6,
          },
        },
        name: yAxisLabel || "",
        nameLocation: "middle",
        nameGap: 50,
        nameTextStyle: {
          color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
          fontWeight: 400,
          fontSize: 12,
        },
        ...yAxisConfig,
      },
      // Zoom functionality
      ...(enableZoom && {
        dataZoom: [
          {
            type: "inside",
            start: 0,
            end: 100,
          },
        ],
      }),
      // Data zoom slider
      ...(enableDataZoom && {
        dataZoom: [
          {
            type: "slider",
            start: 0,
            end: 100,
            bottom: 10,
          },
        ],
      }),
      // Accessibility configuration - temporarily disabled due to ECharts compatibility issues
      // ...(accessibility && Object.keys(accessibility).length > 0 && {
      //   aria: {
      //     enabled: true,
      //     label: (accessibility.label && typeof accessibility.label === 'string') ? accessibility.label : (typeof title === 'string' ? title : 'Chart'),
      //     description: (accessibility.description && typeof accessibility.description === 'string') ? accessibility.description : (typeof subtitle === 'string' ? subtitle : undefined),
      //   },
      // }),
    }),
    [
      instanceId,
      colorPalette,
      themeConfig,
      enableAnimation,
      animationDuration,
      // responsive, // temporarily disabled
      getLegendConfig,
      getGridConfig,
      customTooltipFormatter,
      xAxisLabel,
      xAxisConfig,
      yAxisLabel,
      yAxisConfig,
      showGrid,
      enableZoom,
      enableDataZoom,
      // accessibility, // temporarily disabled
      title,
      subtitle,
    ]
  );

  // Clean line chart series configuration
  const createSeries = useCallback((data) => {
    if (!data || !data.length) return [];

    return data.map((trace, idx) => ({
      name: trace.name || `Series ${idx + 1}`,
      type: "line",
      data: trace.x.map((x, index) => [x, trace.y[index]]),
      smooth: smoothLines,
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
  }, [smoothLines, colorPalette]);

  // Create chart option
  const createChartOption = useCallback(() => {
    if (!validatedChartData.isValid || !validatedChartData.data || validatedChartData.data.length === 0) {
      const baseConfig = getBaseChartConfig();
      return {
        ...baseConfig,
        legend: {
          ...baseConfig.legend,
          data: [emptyStateText],
        },
        series: [],
        xAxis: {
          ...baseConfig.xAxis,
          data: ["No Data"],
        },
        yAxis: {
          ...baseConfig.yAxis,
          // Enable auto Y-axis range even for empty data
          scale: true,
        },
      };
    }

    const baseConfig = getBaseChartConfig();
    const series = createSeries(validatedChartData.data);

    return {
      ...baseConfig,
      legend: {
        ...baseConfig.legend,
        data: series.map((s) => s.name),
      },
      series: series,
    };
  }, [validatedChartData, getBaseChartConfig, createSeries, emptyStateText]);

  // Event handlers
  const onEvents = {
    ...(onChartClick && { click: onChartClick }),
    ...(onLegendClick && { legendselectchanged: onLegendClick }),
  };

  return (
    <div className="flex flex-col h-full" ref={containerRef}>
      {/* Header */}
      {showHeader && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 m-0">{title}</h3>
              {subtitle && <p className="text-sm text-gray-600 dark:text-gray-400 m-0 mt-1">{subtitle}</p>}
            </div>
            {tooltipText && <Tooltip target=".info-icon" />}
            {tooltipText && (
              <i
                className="pi pi-info-circle text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-help info-icon"
                data-pr-tooltip={tooltipText}
              />
            )}
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2">
            {enableExport && (
              <Button
                icon="pi pi-download"
                className="p-button-text p-button-sm"
                onClick={() => handleExport("png")}
                tooltip="Export as PNG"
                tooltipOptions={{ position: "top" }}
                disabled={loading || !validatedChartData.isValid}
              />
            )}
            {headerActions}
          </div>
        </div>
      )}

      {/* Chart Container */}
      <div className="flex-1 relative">
        <InsetSpinner loading={loading} />

        {loading ? (
          <div
            className="flex items-center justify-center bg-white dark:bg-gray-800 rounded-lg"
            style={{ height: `${height}px` }}
          >
            {showLoadingText && <div className="text-gray-500 dark:text-gray-400">{loadingText}</div>}
          </div>
        ) : !validatedChartData.isValid ? (
          <div
            className="flex items-center justify-center bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600"
            style={{ height: `${height}px` }}
          >
            <div className="text-center">
              <i className="pi pi-chart-line text-4xl text-gray-400 dark:text-gray-500 mb-3"></i>
              <p className="text-gray-500 dark:text-gray-400 font-medium">
                {validatedChartData.error || emptyStateText}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg" style={{ height: `${height}px` }}>
            <ReactECharts
              ref={chartRef}
              key={instanceId}
              option={createChartOption()}
              style={{
                height: `${height}px`,
                width: "100%",
                background: "transparent",
              }}
              opts={{
                renderer: "canvas",
                devicePixelRatio: window.devicePixelRatio || 1,
              }}
              onEvents={onEvents}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(BasicLineChart);
