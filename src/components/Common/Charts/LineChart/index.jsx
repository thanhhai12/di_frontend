import React, { useMemo, useCallback, useRef } from "react";
import ReactECharts from "echarts-for-react";
import { Tooltip } from "primereact/tooltip";
import InsetSpinner from "@/components/InsetSpinner";
import { createDateFormatter, DATE_FORMATS } from "@/utils/dateUtils";
import defaultColorPalette from "@/components/Common/Charts/ColorPalette";
import hexToRgba from "@/utils/colorUtils";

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
 * @typedef {Object} LineChartProps
 * @property {string} [title="Line Chart"] - Chart title
 * @property {string} [subtitle] - Chart subtitle
 * @property {ChartData} chartData - Chart data
 * @property {boolean} [loading=false] - Loading state
 * @property {string} [chartId] - Chart ID for unique identification
 * @property {Object} [layout] - Custom layout overrides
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
 * @property {boolean} [enableZoom=false] - Whether to enable zoom functionality
 * @property {boolean} [enableDataZoom=false] - Whether to enable data zoom slider
 * @property {string} [emptyStateText="No Data Available"] - Text to show when no data
 * @property {React.ReactNode} [headerActions] - Custom header actions/buttons
 * @property {Function} [onChartClick] - Chart click handler
 * @property {Function} [onLegendClick] - Legend click handler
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
 * @property {Object} [gridMargins] - Custom grid margins object
 * @property {string|number} [gridMargins.left] - Custom left grid margin
 * @property {string|number} [gridMargins.right] - Custom right grid margin
 * @property {string|number} [gridMargins.top] - Custom top grid margin
 * @property {string|number} [gridMargins.bottom] - Custom bottom grid margin
 * @property {Object} [legend] - Complete ECharts legend configuration object (overrides showLegend and legendPosition)
 * @property {boolean} [legend.show] - Whether to show legend
 * @property {string} [legend.type] - Legend type: 'plain' or 'scroll'
 * @property {string} [legend.orient] - Legend orientation: 'horizontal' or 'vertical'
 * @property {string|number} [legend.left] - Legend left position
 * @property {string|number} [legend.top] - Legend top position
 * @property {string|number} [legend.right] - Legend right position
 * @property {string|number} [legend.bottom] - Legend bottom position
 * @property {number} [legend.width] - Legend width
 * @property {number} [legend.height] - Legend height
 * @property {string} [legend.align] - Legend alignment: 'auto', 'left', 'right'
 * @property {number} [legend.padding] - Legend padding
 * @property {number} [legend.itemGap] - Gap between legend items
 * @property {number} [legend.itemWidth] - Legend item width
 * @property {number} [legend.itemHeight] - Legend item height
 * @property {string} [legend.icon] - Legend icon type
 * @property {Object} [legend.textStyle] - Legend text style configuration
 * @property {Function} [legend.formatter] - Legend formatter function
 * @property {string} [legend.selectedMode] - Selection mode: true, false, 'single', 'multiple'
 * @property {Object} [legend.inactiveColor] - Inactive legend item color
 * @property {Object} [legend.selected] - Initial selected state of legend items
 * @property {Object} [legend.tooltip] - Legend tooltip configuration
 * @property {Array} [legend.data] - Legend data array (auto-generated if not provided)
 * @property {Object} [tooltip] - Complete ECharts tooltip configuration object
 * @property {string} [tooltip.trigger="axis"] - Tooltip trigger mode: 'axis', 'item', 'none'
 * @property {string} [tooltip.backgroundColor] - Tooltip background color
 * @property {string} [tooltip.borderColor] - Tooltip border color
 * @property {number} [tooltip.borderWidth] - Tooltip border width
 * @property {Object} [tooltip.textStyle] - Tooltip text style configuration
 * @property {string} [tooltip.extraCssText] - Additional CSS text for tooltip styling
 * @property {boolean} [tooltip.confine] - Whether to confine tooltip within chart area
 * @property {Function} [tooltip.formatter] - Custom tooltip formatter function
 * @property {string|number} [tooltip.position] - Tooltip position
 * @property {boolean} [tooltip.show] - Whether to show tooltip
 * @property {Object} [tooltip.axisPointer] - Axis pointer configuration for axis trigger
 * @property {number} [tooltip.hideDelay] - Delay time before hiding tooltip
 * @property {number} [tooltip.showDelay] - Delay time before showing tooltip
 * @property {string} [tooltip.transitionDuration] - Transition animation duration
 * @property {Object} [xAxis] - Complete ECharts X-axis configuration object
 * @property {string} [xAxis.type="category"] - X-axis type: 'value', 'category', 'time', 'log'
 * @property {boolean} [xAxis.boundaryGap] - Boundary gap on both sides of the axis
 * @property {Object} [xAxis.axisLine] - X-axis line configuration
 * @property {Object} [xAxis.axisLabel] - X-axis label configuration
 * @property {Object} [xAxis.axisTick] - X-axis tick configuration
 * @property {Object} [xAxis.splitLine] - X-axis split line configuration
 * @property {string} [xAxis.name] - X-axis name/label
 * @property {string} [xAxis.nameLocation] - X-axis name location: 'start', 'middle', 'end'
 * @property {number} [xAxis.nameGap] - Gap between axis name and axis line
 * @property {Object} [xAxis.nameTextStyle] - X-axis name text style configuration
 * @property {Array} [xAxis.data] - Category data for category axis
 * @property {number|string} [xAxis.min] - Minimum value of axis
 * @property {number|string} [xAxis.max] - Maximum value of axis
 * @property {boolean} [xAxis.scale] - Whether to enable auto-scaling
 * @property {number} [xAxis.splitNumber] - Number of segments that the axis is split into
 * @property {Object} [yAxis] - Complete ECharts Y-axis configuration object
 * @property {string} [yAxis.type="value"] - Y-axis type: 'value', 'category', 'time', 'log'
 * @property {boolean} [yAxis.boundaryGap] - Boundary gap on both sides of the axis
 * @property {Object} [yAxis.axisLine] - Y-axis line configuration
 * @property {Object} [yAxis.axisLabel] - Y-axis label configuration
 * @property {Object} [yAxis.axisTick] - Y-axis tick configuration
 * @property {Object} [yAxis.splitLine] - Y-axis split line configuration
 * @property {string} [yAxis.name] - Y-axis name/label
 * @property {string} [yAxis.nameLocation] - Y-axis name location: 'start', 'middle', 'end'
 * @property {number} [yAxis.nameGap] - Gap between axis name and axis line
 * @property {Object} [yAxis.nameTextStyle] - Y-axis name text style configuration
 * @property {Array} [yAxis.data] - Category data for category axis
 * @property {number|string} [yAxis.min] - Minimum value of axis
 * @property {number|string} [yAxis.max] - Maximum value of axis
 * @property {boolean} [yAxis.scale] - Whether to enable auto-scaling
 * @property {number} [yAxis.splitNumber] - Number of segments that the axis is split into
 */

/**
 * LineChart component for displaying line charts with consistent styling
 * @param {LineChartProps} props - Component props
 * @returns {JSX.Element} LineChart component
 */
const LineChart = ({
  title = "Line Chart",
  subtitle,
  chartData,
  loading = false,
  chartId = "line-chart",
  tooltipText,
  height = 400,
  showHeader = true,
  showLegend = true,
  legendPosition = "top",
  smoothLines = true,
  showGrid = true,
  theme = "light",
  customColors,
  enableZoom = false,
  enableDataZoom = false,
  emptyStateText = "No Data Available",
  headerActions,
  onChartClick,
  onLegendClick,
  responsive = true,
  enableAnimation = true,
  animationDuration = 500,
  onDataProcessed,
  showLoadingText = true,
  loadingText = "Loading chart...",
  formatDates = false,
  dateFormat = DATE_FORMATS.DD_MMM_YY,
  showToolbox = false,
  toolboxFeatures = ["saveAsImage", "dataView", "dataZoom"],
  gridMargins,
  legend,
  tooltip,
  xAxis,
  yAxis,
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
      error: validatedData.length === 0 ? "No data series found." : null,
    };
  }, [chartData]);

  // Notify parent when data is processed
  React.useEffect(() => {
    if (onDataProcessed) {
      onDataProcessed(validatedChartData);
    }
  }, [validatedChartData, onDataProcessed]);
  // Generate unique instance ID to prevent conflicts
  const instanceId = useMemo(
    () => `${chartId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    [chartId]
  );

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

  const colorPalette =
    customColors || useMemo(() => defaultColorPalette, [customColors]);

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
      axisLineColor: isDark ? "#e9ecef" : "#6c757d",
      gridColor: isDark ? "#6c757d" : "#e9ecef",
      backgroundColor: isDark ? "#374151" : "#ffffff",
      tooltipBg: isDark ? "rgba(31, 41, 55, 0.95)" : "rgba(17, 24, 39, 0.95)",
      borderColor: isDark ? "#6c757d" : "#374151",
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
        backgroundColor: themeConfig.isDark ? "#1f2937" : "#ffffff",
        textareaColor: themeConfig.isDark ? "#374151" : "#f9fafb",
        textareaBorderColor: themeConfig.isDark ? "#6c757d" : "#d1d5db",
        textColor: themeConfig.isDark ? "#e5e7eb" : "#1f2937",
        buttonColor: themeConfig.isDark ? "#6c757d" : "#3b82f6",
        buttonTextColor: "#ffffff",
        optionToContent: function (opt) {
          // Custom formatter for better data presentation
          let content =
            '<table style="width:100%; border-collapse: collapse; font-family: Arial, sans-serif;">';

          // Add header
          content +=
            '<thead><tr style="background-color: #f3f4f6; border-bottom: 2px solid #d1d5db;">';
          content +=
            '<th style="padding: 12px 8px; text-align: left; font-weight: 600; color: #374151;">Date</th>';

          // Add series headers
          if (opt.series && opt.series.length > 0) {
            opt.series.forEach((series) => {
              content += `<th style="padding: 12px 8px; text-align: right; font-weight: 600; color: #374151;">${series.name}</th>`;
            });
          }
          content += "</tr></thead><tbody>";

          // Extract data points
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
              isEven
                ? "background-color: #f9fafb;"
                : "background-color: #ffffff;"
            }">`;

            // Get x-axis value (date) from first series data point
            let xValue = "";
            if (seriesData.length > 0 && seriesData[0][i]) {
              const dataPoint = seriesData[0][i];
              xValue = Array.isArray(dataPoint)
                ? dataPoint[0]
                : `Point ${i + 1}`;
            }
            content += `<td style="padding: 10px 8px; font-weight: 500; color: #374151;">${xValue}</td>`;

            // Add series data values
            seriesData.forEach((data) => {
              let value = "";
              if (data[i]) {
                const dataPoint = data[i];
                // Handle different data formats [x, y] or just y
                const yValue = Array.isArray(dataPoint)
                  ? dataPoint[1]
                  : dataPoint;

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
    // If custom grid margins are provided, use them directly
    if (gridMargins) {
      return {
        containLabel: true,
        left: gridMargins.left || "auto",
        right: gridMargins.right || "auto",
        top: gridMargins.top || "auto",
        bottom: gridMargins.bottom || "auto",
      };
    }

    // Determine if legend is shown and its position for grid calculations
    const isLegendShown = legend ? legend.show !== false : showLegend;
    const effectiveLegendPosition = legend
      ? legend.orient === "vertical"
        ? legend.left !== undefined
          ? "left"
          : "right"
        : legend.top !== undefined
        ? "top"
        : "bottom"
      : legendPosition;

    // Determine left margin based on Y-axis label presence
    const hasYAxisLabel = yAxis?.name && yAxis.name.trim() !== "";
    const dynamicLeftMargin = hasYAxisLabel ? "5%" : "2%";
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
      switch (effectiveLegendPosition) {
        case "top":
          return {
            ...baseGrid,
            left: nonResponsiveLeftMargin,
            right: "5%",
            bottom: "10%",
            top: isLegendShown ? "12%" : "8%",
          };
        case "bottom":
          return {
            ...baseGrid,
            left: nonResponsiveLeftMargin,
            right: "5%",
            bottom: isLegendShown ? "12%" : "8%",
            top: "8%",
          };
        case "left":
          return {
            ...baseGrid,
            left: isLegendShown ? "12%" : nonResponsiveLeftMargin,
            right: "5%",
            bottom: "8%",
            top: "8%",
          };
        case "right":
          return {
            ...baseGrid,
            left: nonResponsiveLeftMargin,
            right: isLegendShown ? "12%" : "5%",
            bottom: "8%",
            top: "8%",
          };
        default:
          return {
            ...baseGrid,
            left: nonResponsiveLeftMargin,
            right: "5%",
            bottom: "8%",
            top: isLegendShown ? "10%" : "8%",
          };
      }
    }

    // Responsive grid configuration with dynamic left margin
    return {
      ...baseGrid,
      left:
        isLegendShown && effectiveLegendPosition === "left"
          ? "15%"
          : dynamicLeftMargin,
      right:
        isLegendShown && effectiveLegendPosition === "right" ? "15%" : "5%",
      top: isLegendShown && effectiveLegendPosition === "top" ? "15%" : "8%",
      bottom:
        isLegendShown && effectiveLegendPosition === "bottom" ? "15%" : "12%",
    };
  }, [legendPosition, showLegend, responsive, yAxis, gridMargins, legend]);

  // Comprehensive tooltip configuration supporting full ECharts tooltip API
  const getTooltipConfig = useCallback(() => {
    // Default tooltip configuration with theme-aware styling
    const defaultTooltip = {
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
      formatter: (params) => {
        // Handle both single item and array formats
        const paramArray = Array.isArray(params) ? params : [params];
        if (paramArray.length === 0) return "";

        let result = `<div style="font-weight: 600; margin-bottom: 8px;">${paramArray[0].axisValue}</div>`;

        paramArray.forEach((param) => {
          const value =
            typeof param.value[1] === "number"
              ? param.value[1].toFixed(4)
              : param.value[1];

          result += `
            <div style="display: flex; align-items: center; margin: 4px 0;">
              <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px;"></span>
              <span style="font-weight: 500; color: #e5e7eb;">${param.seriesName}:</span>
              <span style="margin-left: 8px; font-weight: 600;">${value}</span>
            </div>
          `;
        });

        return result;
      },
    };

    // If custom tooltip object is provided, merge with defaults
    if (tooltip) {
      return {
        ...defaultTooltip,
        ...tooltip,
        // Always apply theme-aware defaults for text styles if not overridden
        textStyle: {
          ...defaultTooltip.textStyle,
          ...tooltip.textStyle,
        },
      };
    }

    return defaultTooltip;
  }, [tooltip, themeConfig]);

  // Comprehensive legend configuration supporting full ECharts legend API
  const getLegendConfig = useCallback(() => {
    // If custom legend object is provided, use it with theme-aware defaults
    if (legend) {
      // Apply theme-aware defaults for text styles if not provided
      const themeAwareTextStyle = {
        color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
        fontWeight: 500,
        fontSize: 12,
        ...legend.textStyle,
      };

      // Apply theme-aware defaults for scroll legend styles
      const scrollDefaults =
        legend.type === "scroll"
          ? {
              pageIconColor: themeConfig.isDark ? "#9ca3af" : "#6b7280",
              pageIconInactiveColor: themeConfig.isDark ? "#6c757d" : "#d1d5db",
              pageTextStyle: {
                color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
                fontSize: 12,
                ...legend.pageTextStyle,
              },
            }
          : {};

      return {
        // Default values
        show: true,
        type: "plain",
        orient: "horizontal",
        icon: "circle",
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 16,
        // Apply custom legend config, overriding defaults
        ...legend,
        // Always apply theme-aware text styles
        textStyle: themeAwareTextStyle,
        ...scrollDefaults,
      };
    }

    // Fallback to legacy showLegend/legendPosition props if no custom legend
    if (!showLegend) return { show: false };

    const baseLegend = {
      show: true,
      type: "plain",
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
      pageIconInactiveColor: themeConfig.isDark ? "#6c757d" : "#d1d5db",
      pageTextStyle: {
        color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
        fontSize: 12,
      },
    };

    // Legacy position-based configuration
    switch (legendPosition) {
      case "top":
        return {
          ...baseLegend,
          orient: "horizontal",
          top: 8,
          left: "center",
        };
      case "bottom":
        return {
          ...baseLegend,
          orient: "horizontal",
          bottom: 8,
          left: "center",
        };
      case "left":
        return {
          ...baseLegend,
          orient: "vertical",
          left: 8,
          top: "center",
        };
      case "right":
        return {
          ...baseLegend,
          orient: "vertical",
          right: 8,
          top: "center",
        };
      default:
        return {
          ...baseLegend,
          orient: "horizontal",
          top: 8,
          left: "center",
        };
    }
  }, [legend, showLegend, legendPosition, themeConfig]);

  // Get X-axis configuration
  const getXAxisConfig = useCallback(() => {
    // Default X-axis configuration with theme-aware styling
    const defaultXAxis = {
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
      name: "",
      nameLocation: "middle",
      nameGap: 35,
      nameTextStyle: {
        color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
        fontWeight: 400,
        fontSize: 12,
      },
    };

    // If custom xAxis object is provided, merge with defaults
    if (xAxis) {
      return {
        ...defaultXAxis,
        ...xAxis,
        // Merge nested objects carefully
        axisLine: {
          ...defaultXAxis.axisLine,
          ...xAxis.axisLine,
        },
        axisLabel: {
          ...defaultXAxis.axisLabel,
          ...xAxis.axisLabel,
        },
        axisTick: {
          ...defaultXAxis.axisTick,
          ...xAxis.axisTick,
        },
        splitLine: {
          ...defaultXAxis.splitLine,
          ...xAxis.splitLine,
        },
        nameTextStyle: {
          ...defaultXAxis.nameTextStyle,
          ...xAxis.nameTextStyle,
        },
      };
    }

    return defaultXAxis;
  }, [xAxis, themeConfig, formatDateLabel]);

  // Get Y-axis configuration
  const getYAxisConfig = useCallback(() => {
    // Default Y-axis configuration with theme-aware styling
    const defaultYAxis = {
      type: "value",
      axisLine: {
        show: true,
        lineStyle: {
          color: themeConfig.axisLineColor,
          width: 1,
        },
      },
      axisLabel: {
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
      name: "",
      nameLocation: "middle",
      nameGap: 50,
      nameTextStyle: {
        color: themeConfig.isDark ? "#9ca3af" : "#6b7280",
        fontWeight: 400,
        fontSize: 12,
      },
    };

    // If custom yAxis object is provided, merge with defaults
    if (yAxis) {
      return {
        ...defaultYAxis,
        ...yAxis,
        // Merge nested objects carefully
        axisLine: {
          ...defaultYAxis.axisLine,
          ...yAxis.axisLine,
        },
        axisLabel: {
          ...defaultYAxis.axisLabel,
          ...yAxis.axisLabel,
        },
        axisTick: {
          ...defaultYAxis.axisTick,
          ...yAxis.axisTick,
        },
        splitLine: {
          ...defaultYAxis.splitLine,
          ...yAxis.splitLine,
        },
        nameTextStyle: {
          ...defaultYAxis.nameTextStyle,
          ...yAxis.nameTextStyle,
        },
      };
    }

    return defaultYAxis;
  }, [yAxis, themeConfig, showGrid]);

  // Modern chart configuration with enhanced UX
  const getBaseChartConfig = useCallback(
    () => ({
      id: instanceId,
      color: colorPalette,
      backgroundColor: themeConfig.backgroundColor,
      animation: enableAnimation,
      animationDuration: animationDuration,
      animationEasing: "cubicOut",
      tooltip: getTooltipConfig(),
      legend: getLegendConfig(),
      grid: getGridConfig(),
      toolbox: getToolboxConfig(),
      xAxis: getXAxisConfig(),
      yAxis: getYAxisConfig(),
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
    }),
    [
      instanceId,
      colorPalette,
      themeConfig,
      enableAnimation,
      animationDuration,
      getLegendConfig,
      getGridConfig,
      getTooltipConfig,
      getXAxisConfig,
      getYAxisConfig,
      enableZoom,
      enableDataZoom,
      getToolboxConfig,
    ]
  );

  // Clean line chart series configuration
  const createSeries = useCallback(
    (data) => {
      if (!data || !data.length) return [];

      // Deduplicate series by name to avoid rendering duplicate overlapping lines
      const unique = [];
      const seen = new Set();
      data.forEach((trace) => {
        const name = trace.name || "";
        if (!seen.has(name)) {
          seen.add(name);
          unique.push(trace);
        } else {
          // skip duplicate series with same name
          // keep first occurrence to preserve intended color/indexing
        }
      });

      return unique.map((trace, idx) => {
        // Color assignment is based on the visible series order (deduped)
        const lineColor =
          trace.customSeriesConfig?.lineStyle?.color ||
          colorPalette[idx % colorPalette.length];

        const baseConfig = {
          name: trace.name || `Series ${idx + 1}`,
          type: "line",
          data: (trace.x || []).map((x, index) => [
            x,
            trace.y ? trace.y[index] : null,
          ]),
          smooth: smoothLines,
          lineStyle: {
            width: 2.5,
            color: lineColor,
          },
          symbol: "circle",
          symbolSize: 6,
          itemStyle: {
            color: lineColor,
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
        };

        // Apply custom series configuration if provided
        if (trace.customSeriesConfig) {
          const customConfig = { ...trace.customSeriesConfig };

          // Auto-generate lighter area color if areaStyle is present but doesn't have a color
          if (customConfig.areaStyle && !customConfig.areaStyle.color) {
            const finalLineColor =
              customConfig.lineStyle?.color || baseConfig.lineStyle.color;
            customConfig.areaStyle.color = hexToRgba(finalLineColor, 0.15);
          }

          return {
            ...baseConfig,
            ...customConfig,
            // Merge lineStyle, itemStyle, and other nested objects
            lineStyle: {
              ...baseConfig.lineStyle,
              ...customConfig.lineStyle,
            },
            itemStyle: {
              ...baseConfig.itemStyle,
              ...customConfig.itemStyle,
            },
            emphasis: {
              ...baseConfig.emphasis,
              ...customConfig.emphasis,
            },
          };
        }

        return baseConfig;
      });
    },
    [smoothLines, colorPalette, hexToRgba]
  );

  // Create chart option
  const createChartOption = useCallback(() => {
    if (
      !validatedChartData.isValid ||
      !validatedChartData.data ||
      validatedChartData.data.length === 0
    ) {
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
                <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 m-0 flex items-center gap-2">
                  {title}
                  {tooltipText && <Tooltip target=".info-icon" />}
                  {tooltipText && (
                    <i
                      className="pi pi-info-circle text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-help info-icon"
                      data-pr-tooltip={tooltipText}
                    />
                  )}
                </h3>
                {subtitle && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 m-0 mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            {/* Header Actions */}
            {headerActions && (
              <div className="flex items-center gap-2">{headerActions}</div>
            )}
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
              {showLoadingText && (
                <div className="text-gray-500 dark:text-gray-400">
                  {loadingText}
                </div>
              )}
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
            <div
              className="bg-transparent rounded-lg"
              style={{ height: `${height}px` }}
            >
              <ReactECharts
                ref={chartRef}
                key={instanceId}
                option={createChartOption()}
                notMerge
                replaceMerge={["series", "legend", "xAxis", "yAxis"]}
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

export default React.memo(LineChart);
