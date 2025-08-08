import React, { useMemo, useCallback, useRef } from "react";
import ReactECharts from "echarts-for-react";
import { Tooltip } from "primereact/tooltip";
import { Button } from "primereact/button";
import InsetSpinner from "@/components/InsetSpinner";
import { createDateFormatter, DATE_FORMATS } from "@/utils/dateUtils";
import defaultColorPalette from "@/components/Common/Charts/ColorPalette";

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
 * @typedef {Object} LineChartTemplateProps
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
 * @property {boolean} [formatDates=false] - Whether to format X-axis dates in short format (DD-MMM-YYYY)
 * @property {string} [dateFormat="DD-MMM-YY"] - Date format pattern for X-axis labels (use DATE_FORMATS constants)
 * @property {boolean} [showToolbox=false] - Whether to show ECharts built-in toolbox
 * @property {Array} [toolboxFeatures] - Array of toolbox features to show ('saveAsImage', 'dataView', 'dataZoom', 'restore', 'magicType')
 */

/**
 * LineChartTemplate component for displaying line charts with consistent styling
 * @param {LineChartTemplateProps} props - Component props
 * @returns {JSX.Element} LineChartTemplate component
 */
const LineChartTemplate = ({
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
  loadingText = "Loading chart...",
  formatDates = false,
  dateFormat = DATE_FORMATS.DD_MMM_YY,
  showToolbox = false,
  toolboxFeatures = ["saveAsImage", "dataView", "dataZoom", "restore"],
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

  const colorPalette = customColors || useMemo(() => defaultColorPalette, [customColors]);

  // Create date formatter using utility
  const formatDateLabel = useMemo(() => {
    return formatDates ? createDateFormatter(dateFormat) : null;
  }, [formatDates, dateFormat]);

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

  // Create toolbox configuration
  const getToolboxConfig = useCallback(() => {
    if (!showToolbox) return {};

    const features = {};

    // Available toolbox features
    if (toolboxFeatures.includes("saveAsImage")) {
      features.saveAsImage = {
        title: "Save as Image",
        type: "png",
        pixelRatio: 2,
        backgroundColor: themeConfig.backgroundColor,
        name: title.replace(/\s+/g, "_").toLowerCase(),
      };
    }

    if (toolboxFeatures.includes("dataView")) {
      features.dataView = {
        title: "Data View",
        readOnly: false,
        lang: ["Data View", "Close", "Refresh"],
        backgroundColor: themeConfig.isDark ? "#1f2937" : "#ffffff",
        textareaColor: themeConfig.isDark ? "#374151" : "#f9fafb",
        textareaBorderColor: themeConfig.isDark ? "#4b5563" : "#d1d5db",
        textColor: themeConfig.isDark ? "#e5e7eb" : "#1f2937",
        buttonColor: themeConfig.isDark ? "#4b5563" : "#3b82f6",
        buttonTextColor: "#ffffff",
        optionToContent: function (opt) {
          // Custom formatter for better data presentation
          let content = '<table style="width:100%; border-collapse: collapse; font-family: Arial, sans-serif;">';

          // Add header
          content += '<thead><tr style="background-color: #f3f4f6; border-bottom: 2px solid #d1d5db;">';
          content += '<th style="padding: 12px 8px; text-align: left; font-weight: 600; color: #374151;">Date</th>';

          // Add series headers
          if (opt.series && opt.series.length > 0) {
            opt.series.forEach((series) => {
              content += `<th style="padding: 12px 8px; text-align: right; font-weight: 600; color: #374151;">${series.name}</th>`;
            });
          }
          content += "</tr></thead><tbody>";

          // Extract data points - need to find the maximum number of data points
          let maxDataLength = 0;
          const seriesData = [];

          if (opt.series && opt.series.length > 0) {
            opt.series.forEach((series) => {
              if (series.data && Array.isArray(series.data)) {
                seriesData.push(series.data);
                maxDataLength = Math.max(maxDataLength, series.data.length);
              }
            });
          }

          // Add data rows
          for (let i = 0; i < maxDataLength; i++) {
            const isEven = i % 2 === 0;
            content += `<tr style="border-bottom: 1px solid #e5e7eb; ${
              isEven ? "background-color: #f9fafb;" : "background-color: #ffffff;"
            }">`;

            // Get x-axis value (date) from first series data point
            let xValue = "";
            if (seriesData.length > 0 && seriesData[0][i]) {
              const dataPoint = seriesData[0][i];
              xValue = Array.isArray(dataPoint) ? dataPoint[0] : `Point ${i + 1}`;
            }
            content += `<td style="padding: 10px 8px; font-weight: 500; color: #374151;">${xValue}</td>`;

            // Add series data values
            seriesData.forEach((data) => {
              let value = "";
              if (data[i]) {
                const dataPoint = data[i];
                // Handle different data formats [x, y] or just y
                const yValue = Array.isArray(dataPoint) ? dataPoint[1] : dataPoint;

                if (typeof yValue === "number") {
                  // Format numbers based on their magnitude
                  if (Math.abs(yValue) < 0.001) {
                    value = yValue.toExponential(2);
                  } else if (Math.abs(yValue) < 1) {
                    value = yValue.toFixed(6);
                  } else if (Math.abs(yValue) < 100) {
                    value = yValue.toFixed(3);
                  } else {
                    value = yValue.toFixed(1);
                  }
                } else {
                  value = String(yValue);
                }
              }
              content += `<td style="padding: 10px 8px; text-align: right; font-family: monospace; color: #1f2937;">${value}</td>`;
            });

            content += "</tr>";
          }

          content += "</tbody></table>";

          return content;
        },
      };
    }

    if (toolboxFeatures.includes("dataZoom")) {
      features.dataZoom = {
        title: {
          zoom: "Area Zoom",
          back: "Zoom Reset",
        },
      };
    }

    if (toolboxFeatures.includes("restore")) {
      features.restore = {
        title: "Restore",
      };
    }

    if (toolboxFeatures.includes("magicType")) {
      features.magicType = {
        title: {
          line: "Line Chart",
          bar: "Bar Chart",
          stack: "Stacked",
          tiled: "Tiled",
        },
        type: ["line", "bar"],
      };
    }

    return {
      show: true,
      orient: "horizontal",
      top: "auto",
      feature: features,
      iconStyle: {
        borderColor: themeConfig.isDark ? "#9ca3af" : "#6b7280",
      },
      emphasis: {
        iconStyle: {
          borderColor: themeConfig.isDark ? "#e5e7eb" : "#374151",
        },
      },
    };
  }, [showToolbox, toolboxFeatures, themeConfig, title]);

  // Dynamic grid configuration based on legend position and Y-axis label
  const getGridConfig = useCallback(() => {
    // Determine left margin based on Y-axis label presence
    const hasYAxisLabel = yAxisLabel && yAxisLabel.trim() !== "";
    const dynamicLeftMargin = hasYAxisLabel ? "6%" : "3%";
    const nonResponsiveLeftMargin = hasYAxisLabel ? "3%" : "5%";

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
            left: nonResponsiveLeftMargin,
            right: "5%",
            bottom: "10%",
            top: showLegend ? "12%" : "8%",
          };
        case "bottom":
          return {
            ...baseGrid,
            left: nonResponsiveLeftMargin,
            right: "5%",
            bottom: showLegend ? "12%" : "8%",
            top: "8%",
          };
        case "left":
          return {
            ...baseGrid,
            left: showLegend ? "12%" : nonResponsiveLeftMargin,
            right: "5%",
            bottom: "8%",
            top: "8%",
          };
        case "right":
          return {
            ...baseGrid,
            left: nonResponsiveLeftMargin,
            right: showLegend ? "12%" : "5%",
            bottom: "8%",
            top: "8%",
          };
        default:
          return {
            ...baseGrid,
            left: nonResponsiveLeftMargin,
            right: "5%",
            bottom: "8%",
            top: showLegend ? "10%" : "8%",
          };
      }
    }

    // Responsive grid configuration with dynamic left margin
    return {
      ...baseGrid,
      left: showLegend && legendPosition === "left" ? "15%" : dynamicLeftMargin,
      right: showLegend && legendPosition === "right" ? "15%" : "5%",
      top: showLegend && legendPosition === "top" ? "15%" : "8%",
      bottom: showLegend && legendPosition === "bottom" ? "15%" : "12%",
    };
  }, [legendPosition, showLegend, responsive, yAxisLabel]);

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
      toolbox: getToolboxConfig(),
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
          formatter: formatDateLabel || undefined,
          rotate: 0,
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
      title,
      subtitle,
      formatDates,
      dateFormat,
      formatDateLabel,
      getToolboxConfig,
      showToolbox,
      toolboxFeatures,
    ]
  );

  // Clean line chart series configuration
  const createSeries = useCallback(
    (data) => {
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
    },
    [smoothLines, colorPalette]
  );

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

  // Main chart content
  const renderChartContent = () => (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
      <div className="flex flex-col h-full" ref={containerRef}>
        {/* Header */}
        {showHeader && (
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="flex flex-col">
                <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 m-0">{title}</h3>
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
              className="flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg"
              style={{ height: `${height}px` }}
            >
              {showLoadingText && <div className="text-gray-500 dark:text-gray-400">{loadingText}</div>}
            </div>
          ) : !validatedChartData.isValid ? (
            <div
              className="flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600"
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
            <div className="bg-transparent rounded-lg" style={{ height: `${height}px` }}>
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
                  renderer: "svg",
                  devicePixelRatio: window.devicePixelRatio || 1,
                }}
                onEvents={onEvents}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return renderChartContent();
};

export default React.memo(LineChartTemplate);
