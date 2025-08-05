import React, { useMemo, useCallback } from "react";
import ReactECharts from "echarts-for-react";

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
 * @typedef {Object} FunnelStep
 * @property {string} eventName - Event name
 * @property {Array} params - Event parameters
 */

/**
 * @typedef {Object} FunnelChartData
 * @property {number} user_count - User count
 * @property {string} event_name - Event name
 * @property {number} user_rate - User rate
 */

/**
 * @typedef {Object} FunnelChartTemplateProps
 * @property {FunnelChartData[]} chartData - Chart data array
 * @property {boolean} isPrimary - Whether this is primary funnel
 * @property {Object} ticketFilters - Ticket filters containing event and event_param
 * @property {string} [title] - Chart title
 * @property {string|number} [height="70vh"] - Chart height
 * @property {string|number} [width="100%"] - Chart width
 * @property {Function} [onItemClick] - Item click handler
 */

/**
 * FunnelChartTemplate component for displaying funnel data visualization
 * @param {FunnelChartTemplateProps} props - Component props
 * @returns {JSX.Element} FunnelChartTemplate component
 */
const FunnelChartTemplate = ({
  chartData = [],
  isPrimary = true,
  ticketFilters = {},
  title,
  height = "70vh",
  width = "100%",
  onItemClick = null,
}) => {
  const calculateChartDataFinal = useCallback(
    (chartDataRaw, isPrimary) => {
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

      const getStepColor = (idx, isPrimary) => {
        if (isPrimary) {
          return {
            type: "linear",
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: "#2563eb" },
              { offset: 1, color: "#60a5fa" },
            ],
          };
        } else {
          return {
            type: "linear",
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: "#ef4444" },
              { offset: 1, color: "#fca5a5" },
            ],
          };
        }
      };

      const data = chartData2.map((item, itemIndex) => ({
        value: item.user_count,
        name: item.event_name,
        rate: item.user_rate,
        eventParams: steps[itemIndex]?.params || [],
        itemStyle: {
          color: getStepColor(itemIndex, isPrimary),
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
                  `<span style="color:#2563eb;font-weight:bold;">${ep.paramName}</span> 
              <span style="color:#64748b;">${
                conditionOptions.find((opt) => opt.value === ep.condition)?.label || ""
              }</span> 
              <span style="color:#059669;">${ep.value}</span>`
              )
              .join("<br/>");
            return `
            <div style="padding:8px 0;">
              <div style="font-size:16px;font-weight:bold;color:#2563eb;">${params.name}</div>
              <div style="margin:4px 0;">
                <span style="color:#64748b;">👤 Users:</span> <span style="font-weight:bold;">${params.value}</span>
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
              ${ep ? `<div style="margin-top:8px;"><span style="color:#64748b;">🔎 Params:</span><br/>${ep}</div>` : ""}
            </div>
          `;
          },
        },
        title: {
          text: title || (isPrimary ? "Primary Funnel" : "Comparative Funnel"),
          left: "center",
          textStyle: {
            color: "#333",
            fontSize: 15,
            fontWeight: "bold",
          },
        },
        series: [
          {
            type: "funnel",
            left: "center",
            top: 40,
            bottom: 20,
            width: "80%",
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

                return `{name|${
                  params.name.length > 18 ? params.name.slice(0, 18) + "..." : params.name
                }} {ep|+${totalEp} param${totalEp > 1 ? "s" : ""}}
{users|Users: }{users_v|${params.value}} {rate|| Rate: }{rate_v|${(params.data.rate * 100).toFixed(2)}%}`;
              },
              rich: {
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
    [ticketFilters, title, isPrimary]
  );

  const chartDataFinal = useMemo(() => {
    return calculateChartDataFinal(chartData || [], isPrimary);
  }, [chartData, isPrimary, calculateChartDataFinal]);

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
        opts={{ renderer: "canvas" }}
        onEvents={{ click: handleChartClick }}
      />
    </div>
  );
};

export default FunnelChartTemplate;
