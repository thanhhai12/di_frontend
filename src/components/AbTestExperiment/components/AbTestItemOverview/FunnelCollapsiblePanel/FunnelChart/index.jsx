import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import InsetSpinner from "../../../../../InsetSpinner";

/**
 * @typedef {Object} EventParam
 * @property {string} id - Parameter ID
 * @property {string} param - Parameter name
 * @property {string} operator - Parameter operator
 * @property {string|number|Array} value - Parameter value
 */

/**
 * @typedef {Object} FunnelDataItem
 * @property {string} name - Step name
 * @property {number} value - Step value
 * @property {number} [rate] - Step rate
 * @property {number} [userCount] - User count
 * @property {EventParam[]} [eventParams] - Event parameters
 * @property {string} [color] - Step color
 */

/**
 * @typedef {Object} FunnelChartProps
 * @property {FunnelDataItem[]} [data=[]] - Funnel data array
 * @property {string} [title="Funnel Chart"] - Chart title
 * @property {string} [subtitle=""] - Chart subtitle
 * @property {string|number} [height=400] - Chart height
 * @property {string|number} [width="100%"] - Chart width
 * @property {boolean} [showLegend=true] - Whether to show legend
 * @property {boolean} [showTooltip=true] - Whether to show tooltip
 * @property {boolean} [showTitle=true] - Whether to show title
 * @property {string[]} [colorPalette] - Color palette array
 * @property {Function} [onItemClick] - Item click handler
 * @property {boolean} [loading=false] - Loading state
 * @property {string} [emptyMessage="No data available"] - Empty state message
 */

/**
 * FunnelChart component for displaying funnel data visualization
 * @param {FunnelChartProps} props - Component props
 * @returns {JSX.Element} FunnelChart component
 */
const FunnelChart = ({
  data = [],
  title = "Funnel Chart",
  subtitle = "",
  height = 400,
  width = "100%",
  showLegend = true,
  showTooltip = true,
  showTitle = true,
  colorPalette = [
    "#80CBC4", // Light green/teal
    "#FFAB91", // Light orange/salmon
    "#E53935", // Red
    "#37474F", // Dark blue/grey
    "#4DD0E1", // Teal/blue
    "#9C27B0", // Purple
    "#FF9800", // Orange
    "#795548", // Brown
  ],
  onItemClick = null,
  loading = false,
  emptyMessage = "No data available",
}) => {
  // Transform data for ECharts format
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    return data.map((item, index) => ({
      name: item.name || `Step ${index + 1}`,
      value: item.value || 0,
      rate: item.rate || 0,
      userCount: item.userCount || item.value || 0,
      eventParams: (item.eventParams || []).map((param, paramIndex) => ({
        ...param,
        id: param.id || `param-${index}-${paramIndex}`,
        param: String(param.param || param.key || `param_${paramIndex}`),
        value: param.value !== undefined ? param.value : '',
        operator: String(param.operator || '='),
      })),
      stepIndex: index,
      variant: item.variant, // Add variant information
      color: item.color || colorPalette[index % colorPalette.length],
    }));
  }, [data, colorPalette]);

  // Create tooltip formatter matching the screenshot design
  const createTooltipFormatter = (compareMode = false) => {
    return function (params) {
      const stepIndex = params.dataIndex;
      const prevCount = stepIndex > 0 && chartData[stepIndex - 1] ? chartData[stepIndex - 1].userCount : null;
      const currCount = params.value;
      let churnRate = null;

      if (prevCount && prevCount > 0) {
        churnRate = 1 - currCount / prevCount;
      }

      // Format parameters with "where" prefix: "where ga_session_number exactly matches 1"
      const eventParams = params.data.eventParams
        .filter((ep) => ep.param && ep.value)
        .map(
          (ep) => {
            const paramName = String(ep.param || ep.key || 'Unknown');
            const operator = String(ep.operator || '=');
            const value = Array.isArray(ep.value) ? ep.value.join(", ") : String(ep.value || '');
            
            // Format like: "where ga_session_number exactly matches 1"
            const operatorText = operator === '=' ? 'exactly matches' : operator;
            return `<span style="color:#64748b;">where</span> <span style="color:#2563eb;font-weight:bold;">\`${paramName}\`</span> <span style="color:#64748b;">${operatorText}</span> <span style="color:#059669;">${value}</span>`;
          }
        )
        .join("<br/>");

      return `
        <div style="padding:8px 0;">
          <div style="font-size:16px;font-weight:bold;color:#2563eb;">${params.name}</div>
          ${params.data.variant ? `
          <div style="margin:4px 0;">
            <span style="color:#64748b;">🎯 Variant:</span> <span style="font-weight:bold;color:#8b5cf6;">${params.data.variant === "0" ? "Baseline" : `Variant ${params.data.variant}`}</span>
          </div>
          ` : ""}
          <div style="margin:4px 0;">
            <span style="color:#64748b;">👤 Users:</span> <span style="font-weight:bold;">${params.value.toLocaleString()}</span>
          </div>
          <div style="margin:4px 0;">
            <span style="color:#64748b;">📊 Rate:</span> <span style="font-weight:bold;">${(
              params.data.rate * 100
            ).toFixed(2)}%</span>
          </div>
          ${
            churnRate !== null
              ? `
            <div style="margin:4px 0;">
              <span style="color:#64748b;">💔 Churn Rate:</span> <span style="font-weight:bold;color:#ef4444;">${(
                churnRate * 100
              ).toFixed(2)}%</span>
            </div>
            `
              : ""
          }
          ${eventParams ? `<div style="margin-top:8px;"><span style="color:#64748b;">🔎 Event Parameters:</span><br/>${eventParams}</div>` : ""}
        </div>
      `;
    };
  };

  // Create ECharts option
  const getChartOption = () => {
    if (!chartData || chartData.length === 0) {
      return {
        title: showTitle ? {
          text: title,
          subtext: subtitle,
          left: "center",
          textStyle: {
            color: "#333",
            fontSize: 18,
            fontWeight: "bold",
          },
          subtextStyle: {
            color: "#666",
            fontSize: 14,
          },
        } : undefined,
        graphic: {
          type: "text",
          left: "center",
          top: "60%",
          style: {
            text: emptyMessage,
            fontSize: 16,
            fill: "#999",
          },
        },
      };
    }

    return {
      title: showTitle ? {
        text: title,
        subtext: subtitle,
        left: "center",
        top: 10,
        textStyle: {
          color: "#333",
          fontSize: 18,
          fontWeight: "bold",
        },
        subtextStyle: {
          color: "#666",
          fontSize: 14,
        },
      } : undefined,
      tooltip: showTooltip
        ? {
            trigger: "item",
            backgroundColor: "#ffffff",
            borderColor: "#e5e7eb",
            borderWidth: 1,
            textStyle: {
              color: "#374151",
              fontSize: 14,
              fontWeight: 400,
            },
            extraCssText:
              "box-shadow: 0 4px 20px rgba(0,0,0,0.15); border-radius: 8px; padding: 8px 12px;",
            formatter: createTooltipFormatter(),
          }
        : undefined,
      legend: showLegend
        ? {
            top: showTitle ? 60 : 20,
            left: "center",
            icon: "rect",
            itemWidth: 16,
            itemHeight: 16,
            itemGap: 20,
            textStyle: {
              color: "#666",
              fontWeight: 500,
              fontSize: 12,
            },
            data: chartData.map((item, index) => ({
              id: `legend-${index}`,
              name: item.name,
              itemStyle: {
                color: item.color,
              },
            })),
          }
        : undefined,
      series: [
        {
          type: "funnel",
          left: "center",
          top: showLegend ? (showTitle ? 100 : 60) : (showTitle ? 80 : 40),
          bottom: 40,
          width: "80%",
          height: "70%",
          sort: "descending",
          funnelAlign: "center",
          gap: 8,
          label: {
            show: true,
            position: "inside",
            fontSize: 14,
            fontWeight: "bold",
            color: "#fff",
            formatter: function (params) {
              const eventParams = params.data.eventParams || [];
              const totalEp = eventParams.filter((ep) => ep.param && ep.value).length;
              const rateText = params.data.rate ? `\n${(params.data.rate * 100).toFixed(1)}%` : "";
              const paramText = totalEp > 0 ? `\n+${totalEp} param${totalEp > 1 ? "s" : ""}` : "";
              const variantText = params.data.variant ? `\n${params.data.variant === "0" ? "Baseline" : `V${params.data.variant}`}` : "";
              return `${params.name}${rateText}${paramText}${variantText}`;
            },
          },
          labelLine: {
            show: false,
          },
          itemStyle: {
            borderRadius: 6,
            borderColor: "#fff",
            borderWidth: 2,
            shadowColor: "rgba(0, 0, 0, 0.1)",
            shadowBlur: 8,
            shadowOffsetX: 0,
            shadowOffsetY: 2,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 12,
              shadowColor: "rgba(0, 0, 0, 0.2)",
            },
            label: {
              fontSize: 16,
              fontWeight: "bold",
            },
          },
          data: chartData.map((item, index) => ({
            id: `funnel-step-${index}`,
            name: item.name,
            value: item.userCount,
            rate: item.rate,
            eventParams: item.eventParams,
            itemStyle: {
              color: item.color,
            },
          })),
        },
      ],
    };
  };

  // Handle item click
  const handleChartClick = (params) => {
    if (onItemClick && params.data) {
      onItemClick(params.data, params.dataIndex);
    }
  };

  if (loading) {
    return (
      <div className="relative dark:bg-gray-700 rounded-lg p-2" style={{ height: height }}>
        <InsetSpinner loading={loading} />
      </div>
    );
  }

  return (
    <div style={{ height: height, width: width }}>
      <ReactECharts
        key={`funnel-chart-${title}-${data.length}`}
        option={getChartOption()}
        style={{ height: "100%", width: "100%" }}
        opts={{ renderer: "canvas" }}
        onEvents={{
          click: handleChartClick,
        }}
      />
    </div>
  );
};

export default FunnelChart;
