import { useMemo, useCallback } from "react";
import ReactECharts from "echarts-for-react";

// Helper function to generate SignificantBadge HTML for tooltips
const generateSignificantBadgeHTML = (isSignificant, pValue = null, size = "small", isBaseline = false) => {
  // Don't show significance badge for baseline
  if (isBaseline || isSignificant === null || isSignificant === undefined) {
    return "";
  }

  const isSignif = Boolean(isSignificant);
  const bgColor = isSignif ? "#d8f3dc" : "#fff0f3";
  const textColor = isSignif ? "#40916c" : "#c9184a";
  const icon = isSignif ? "pi pi-check-circle" : "pi pi-times-circle";
  const statusText = isSignif ? "SIGNIFICANT" : "INSIGNIFICANT";

  // Size-specific styles matching SignificantBadge component
  const sizeStyles = {
    small: {
      fontSize: "0.75rem",
      padding: "0rem 0.5rem",
    },
    normal: {
      fontSize: "1rem",
      padding: "0.25rem 0.75rem",
    },
    large: {
      fontSize: "1.25rem",
      padding: "0.375rem 1rem",
    },
  };

  const style = sizeStyles[size] || sizeStyles.small;

  let tooltipContent =
    pValue !== null && pValue !== undefined
      ? `P-value: ${Number(pValue).toFixed(4)}\nSignificant: ${isSignif ? "True" : "False"}`
      : `Significant: ${isSignif ? "True" : "False"}`;

  return `<span style="display:inline-flex;align-items:center;gap:0.25rem;background-color:${bgColor};color:${textColor};padding:${style.padding};border-radius:0.75rem;font-size:${style.fontSize};font-weight:600;transition:all 0.2s ease;" title="${tooltipContent}">
    <i class="${icon}" style="font-size:${style.fontSize};"></i>
    <span>${statusText}</span>
  </span>`;
};

const conditionOptions = [
  { label: "exacly matches", value: "em" },
  { label: "begins with", value: "bw" },
  { label: "ends with", value: "ew" },
  { label: "contains", value: "c" },
  { label: "does not exacly match", value: "nem" },
  { label: "does not begin with", value: "nbw" },
  { label: "does not ends with", value: "new" },
  { label: "does not contain", value: "nc" },
  { label: "=", value: "=" },
  { label: "<", value: "<" },
  { label: ">", value: ">" },
  { label: ">=", value: ">=" },
  { label: "<=", value: "<=" },
  { label: "is one of", value: "ioo" }, // value is multiple selection
];

/**
 * FunnelChart component for displaying funnel data visualization
 * @param {FunnelChartProps} props - Component props
 * @returns {JSX.Element} FunnelChart component
 */
const FunnelChart = ({
  chartData = [],
  ticketFilters = {},
  title,
  height = "70vh",
  width = "100%",
  onItemClick = null,
  blockColor = null,
}) => {
  const calculateChartDataFinal = useCallback(
    (chartDataRaw) => {
      const chartData2 = chartDataRaw;
      const labels = chartData2.map((item) => item.event_name);

      const steps = [];
      try {
        for (const event of (ticketFilters.event || "").split(",").filter((x) => x != "")) {
          steps.push({
            eventName: event,
            params: [],
          });
        }
        for (const ep of (ticketFilters.event_param || "").split(";").filter((x) => x != "")) {
          const [index1, epName, epCond, epVal] = ep.split(":");
          steps[index1 - 1].params.push({
            paramName: epName,
            condition: epCond,
            value: epVal,
          });
        }
      } catch {}

      const getStepColor = (idx) => {
        // Use variantColor if provided, otherwise use default blue
        const baseColor = blockColor || "#2563eb";
        // Create a lighter shade for the gradient
        const lightColor = blockColor ? `${blockColor}80` : "#60a5fa";

        return {
          type: "linear",
          x: 0,
          y: 0,
          x2: 1,
          y2: 0,
          colorStops: [
            { offset: 0, color: baseColor },
            { offset: 1, color: lightColor },
          ],
        };
      };

      const data = chartData2.map((item, itemIndex) => ({
        value: item.user_count,
        name: item.event_name,
        rate: item.user_rate,
        p_value: item.p_value,
        is_significant: item.is_significant,
        eventParams: steps[itemIndex]?.params || [],
        itemStyle: {
          color: getStepColor(itemIndex),
        },
      }));

      return {
        tooltip: {
          trigger: "item",
          backgroundColor: "#fff",
          borderColor: "#e0e7ef",
          borderWidth: 1,
          textStyle: {
            color: "#222",
            fontSize: 13,
          },
          extraCssText: "box-shadow: 0 2px 12px rgba(0,0,0,0.08); border-radius: 10px;",
          formatter: function (params) {
            const stepIndex = params.dataIndex;
            let dataArr = [];
            if (params.seriesData) {
              dataArr = params.seriesData;
            } else if (params.series && params.series[0] && params.series[0].data) {
              dataArr = params.series[0].data;
            } else {
              dataArr = [];
            }
            const prevCount = stepIndex > 0 && dataArr[stepIndex - 1] ? dataArr[stepIndex - 1].value : null;
            const currCount = params.value;
            let churnRate = null;
            if (prevCount && prevCount > 0) {
              churnRate = 1 - currCount / prevCount;
            }
            const ep = params.data.eventParams
              .filter((ep) => ep.paramName && ep.value)
              .map(
                (ep) =>
                  `<span style=\"color:#2563eb;font-weight:bold;\">${ep.paramName}</span> 
              <span style=\"color:#64748b;\">${
                conditionOptions.find((opt) => opt.value === ep.condition)?.label || ""
              }</span> 
              <span style=\"color:#059669;\">${ep.value}</span>`
              )
              .join("<br/>");
            
            // Check if this is baseline data (first step or no statistical data)
            const isBaseline = stepIndex === 0 || params.data.p_value === null || params.data.p_value === undefined;
            
            let pValueHtml = "";
            if (!isBaseline && params.data.p_value !== undefined && params.data.p_value !== null) {
              pValueHtml = `<div style=\"margin:4px 0;\"><span style=\"color:#64748b;\">🧪 P-value:</span> <span style=\"font-weight:bold;\">${params.data.p_value.toFixed(
                4
              )}</span></div>`;
            }
            let sigHtml = "";
            if (!isBaseline && params.data.is_significant !== undefined && params.data.is_significant !== null) {
              sigHtml = `<div style="margin:4px 0;">
                ${generateSignificantBadgeHTML(params.data.is_significant, params.data.p_value, "small", isBaseline)}
              </div>`;
            }
            return `
            <div style=\"padding:8px 0;\">
              <div style=\"font-size:16px;font-weight:bold;color:#2563eb;\">${params.name}</div>
              <div style=\"margin:4px 0;\">
                <span style=\"color:#64748b;\">👤 Users:</span> <span style=\"font-weight:bold;\">${params.value}</span>
              </div>
              <div style=\"margin:4px 0;\">
                <span style=\"color:#64748b;\">📊 Rate:</span> <span style=\"font-weight:bold;\">${(
                  params.data.rate * 100
                ).toFixed(2)}%</span>
              </div>
              ${
                churnRate !== null
                  ? `
              <div style=\"margin:4px 0;\">
                <span style=\"color:#64748b;\">💔 Churn Rate:</span> <span style=\"font-weight:bold;color:#ef4444;\">${(
                  churnRate * 100
                ).toFixed(2)}%</span>
              </div>
              `
                  : ""
              }
              ${pValueHtml}
              ${
                ep
                  ? `<div style=\"margin-top:8px;\"><span style=\"color:#64748b;\">🔎 Params:</span><br/>${ep}</div>`
                  : ""
              }
              ${!isBaseline && params.data.is_significant !== undefined && params.data.is_significant !== null ? sigHtml : ""}
            </div>
          `;
          },
        },
        title: title
          ? {
              text: title,
              left: "center",
              textStyle: {
                color: "#333",
                fontSize: 15,
                fontWeight: "bold",
              },
            }
          : undefined,
        series: [
          {
            type: "funnel",
            left: "center",
            top: 20,
            bottom: 20,
            width: "60%",
            sort: "descending",
            funnelAlign: "center",
            gap: 6,
            label: {
              show: true,
              position: "left",
              fontSize: 14,
              color: "#333",
              formatter: function (params) {
                const totalEp = params.data.eventParams.filter((ep) => ep.paramName && ep.value).length;
                const isSignificant = params.data.is_significant;
                
                // Check if this is baseline data (first step or no statistical data)
                const isBaseline = params.dataIndex === 0 || params.data.p_value === null || params.data.p_value === undefined;

                // Use different rich text keys for significant vs normal, but not for baseline
                const nameKey = (!isBaseline && isSignificant) ? "name_sig" : "name";
                const usersKey = (!isBaseline && isSignificant) ? "users_sig" : "users";
                const usersVKey = (!isBaseline && isSignificant) ? "users_v_sig" : "users_v";
                const rateKey = (!isBaseline && isSignificant) ? "rate_sig" : "rate";
                const rateVKey = (!isBaseline && isSignificant) ? "rate_v_sig" : "rate_v";
                const epKey = (!isBaseline && isSignificant) ? "ep_sig" : "ep";

                return `{${nameKey}|${
                  params.name.length > 18 ? params.name.slice(0, 18) + "..." : params.name
                }} {${epKey}|+${totalEp} param${totalEp > 1 ? "s" : ""}}
{${usersKey}|Users: }{${usersVKey}|${params.value}} {${rateKey}| Rate: }{${rateVKey}|${(params.data.rate * 100).toFixed(
                  2
                )}%}`;
              },
              rich: {
                // Normal colors
                name: {
                  color: "#333",
                  fontSize: 12,
                  fontWeight: "bold",
                  lineHeight: 20,
                },
                users: {
                  color: "#666",
                  fontSize: 10,
                  lineHeight: 20,
                  padding: [0, 0, 0, 0],
                },
                users_v: {
                  color: "#666",
                  fontSize: 10,
                  fontWeight: "bold",
                },
                rate: {
                  color: "#666",
                  fontSize: 10,
                  padding: [0, 0, 0, 0],
                },
                rate_v: {
                  color: "#666",
                  fontSize: 10,
                  fontWeight: "bold",
                },
                ep: {
                  color: "#666",
                  fontSize: 10,
                  padding: [0, 0, 0, 0],
                  fontStyle: "italic",
                },
                // Significant colors (green-500)
                name_sig: {
                  color: "#10b981",
                  fontSize: 12,
                  fontWeight: "bold",
                  lineHeight: 20,
                },
                users_sig: {
                  color: "#10b981",
                  fontSize: 10,
                  lineHeight: 20,
                  padding: [0, 0, 0, 0],
                },
                users_v_sig: {
                  color: "#10b981",
                  fontSize: 10,
                  fontWeight: "bold",
                },
                rate_sig: {
                  color: "#10b981",
                  fontSize: 10,
                  padding: [0, 0, 0, 0],
                },
                rate_v_sig: {
                  color: "#10b981",
                  fontSize: 10,
                  fontWeight: "bold",
                },
                ep_sig: {
                  color: "#10b981",
                  fontSize: 10,
                  padding: [0, 0, 0, 0],
                  fontStyle: "italic",
                },
              },
            },
            itemStyle: {
              borderRadius: 8,
              borderColor: "#fff",
              borderWidth: 2,
              shadowColor: "rgba(0, 0, 0, 0.1)",
              shadowBlur: 5,
            },
            emphasis: {
              label: {
                fontSize: 16,
                fontWeight: "bold",
              },
            },
            data: data,
          },
        ],
      };
    },
    [ticketFilters, title]
  );

  const chartDataFinal = useMemo(() => {
    return calculateChartDataFinal(chartData || []);
  }, [chartData, calculateChartDataFinal]);

  // Handle item click
  const handleChartClick = (params) => {
    if (onItemClick && params.data) {
      onItemClick(params.data, params.dataIndex);
    }
  };

  if (!chartData || chartData.length === 0) {
    return (
      <div className="flex items-center justify-center" style={{ height, width }}>
        <div className="text-gray-500 text-lg">No data available</div>
      </div>
    );
  }

  return (
    <div style={{ height, width }}>
      <ReactECharts
        option={chartDataFinal}
        style={{ height: "100%", width: "100%" }}
        opts={{ renderer: "svg", devicePixelRatio: window.devicePixelRatio || 1 }}
        onEvents={{ click: handleChartClick }}
      />
    </div>
  );
};

export default FunnelChart;
