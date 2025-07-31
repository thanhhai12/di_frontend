import React, { useMemo } from "react";
import PropTypes from "prop-types";
import ReactECharts from "echarts-for-react";
import { Card } from "primereact/card";

const FunnelChart = ({
    data = [],
    title = "Funnel Chart",
    subtitle = "",
    height = 400,
    width = "100%",
    showLegend = true,
    showTooltip = true,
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
            eventParams: item.eventParams || [],
            stepIndex: index,
            color: item.color || colorPalette[index % colorPalette.length],
        }));
    }, [data, colorPalette]);

    // Create tooltip formatter
    const createTooltipFormatter = (compareMode = false) => {
        return function (params) {
            const stepIndex = params.dataIndex;
            const prevCount = stepIndex > 0 && chartData[stepIndex - 1] ? chartData[stepIndex - 1].userCount : null;
            const currCount = params.value;
            let churnRate = null;

            if (prevCount && prevCount > 0) {
                churnRate = 1 - currCount / prevCount;
            }

            const ep = params.data.eventParams
                .filter((ep) => ep.param && ep.value)
                .map(
                    (ep) =>
                        `<span style="color:#2563eb;font-weight:bold;">${ep.param}</span> 
            <span style="color:#64748b;">${ep.operator || "="}</span> 
            <span style="color:#059669;">${Array.isArray(ep.value) ? ep.value.join(", ") : ep.value}</span>`
                )
                .join("<br/>");

            return `
        <div style="padding:8px 0;">
          <div style="font-size:16px;font-weight:bold;color:#2563eb;">${params.name}</div>
          <div style="margin:4px 0;">
            <span style="color:#64748b;">👤 Users:</span> <span style="font-weight:bold;">${params.value.toLocaleString()}</span>
          </div>
          <div style="margin:4px 0;">
            <span style="color:#64748b;">📊 Rate:</span> <span style="font-weight:bold;">${(params.data.rate * 100).toFixed(2)}%</span>
          </div>
          ${churnRate !== null
                    ? `
            <div style="margin:4px 0;">
              <span style="color:#64748b;">💔 Churn Rate:</span> <span style="font-weight:bold;color:#ef4444;">${(churnRate * 100).toFixed(2)}%</span>
            </div>
            `
                    : ""
                }
          ${ep ? `<div style="margin-top:8px;"><span style="color:#64748b;">🔎 Params:</span><br/>${ep}</div>` : ""}
        </div>
      `;
        };
    };

    // Create ECharts option
    const getChartOption = () => {
        if (!chartData || chartData.length === 0) {
            return {
                title: {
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
                },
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
            title: {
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
            },
            tooltip: showTooltip ? {
                trigger: "item",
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
                formatter: createTooltipFormatter(),
            } : undefined,
            legend: showLegend ? {
                top: 60,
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
                data: chartData.map(item => ({
                    name: item.name,
                    itemStyle: {
                        color: item.color,
                    },
                })),
            } : undefined,
            series: [
                {
                    type: "funnel",
                    left: "center",
                    top: showLegend ? 100 : 80,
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
                            const totalEp = params.data.eventParams.filter((ep) => ep.param && ep.value).length;
                            const rateText = params.data.rate ? `\n${(params.data.rate * 100).toFixed(1)}%` : '';
                            const paramText = totalEp > 0 ? `\n+${totalEp} param${totalEp > 1 ? "s" : ""}` : '';
                            return `${params.name}${rateText}${paramText}`;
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
                    data: chartData.map(item => ({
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
            <div className="flex items-center justify-center" style={{ height: height }}>
                <div className="text-center">
                    <i className="pi pi-spin pi-spinner text-4xl text-gray-400 mb-3"></i>
                    <p className="text-gray-500 dark:text-gray-400">Loading funnel data...</p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ height: height, width: width }}>
            <ReactECharts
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

FunnelChart.propTypes = {
    data: PropTypes.arrayOf(
        PropTypes.shape({
            name: PropTypes.string.isRequired,
            value: PropTypes.number.isRequired,
            rate: PropTypes.number,
            userCount: PropTypes.number,
            eventParams: PropTypes.arrayOf(
                PropTypes.shape({
                    param: PropTypes.string,
                    operator: PropTypes.string,
                    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.array]),
                })
            ),
            color: PropTypes.string,
        })
    ),
    title: PropTypes.string,
    subtitle: PropTypes.string,
    height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    showLegend: PropTypes.bool,
    showTooltip: PropTypes.bool,
    colorPalette: PropTypes.arrayOf(PropTypes.string),
    onItemClick: PropTypes.func,
    loading: PropTypes.bool,
    emptyMessage: PropTypes.string,
};

FunnelChart.defaultProps = {
    data: [],
    title: "Funnel Chart",
    subtitle: "",
    height: 400,
    width: "100%",
    showLegend: true,
    showTooltip: true,
    colorPalette: [
        "#80CBC4", // Light green/teal
        "#FFAB91", // Light orange/salmon
        "#E53935", // Red
        "#37474F", // Dark blue/grey
        "#4DD0E1", // Teal/blue
        "#9C27B0", // Purple
        "#FF9800", // Orange
        "#795548", // Brown
    ],
    loading: false,
    emptyMessage: "No data available",
};

export default FunnelChart; 