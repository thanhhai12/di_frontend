import React from "react";
import InsetSpinner from "../../InsetSpinner";
import { useState, useEffect, useMemo } from "react";
import ReactECharts from "echarts-for-react";
import ErrorMessage from "../../ErrorMessage";
import { Dropdown } from "primereact/dropdown";
import {
  FaChartLine,
  FaDollarSign,
  FaArrowUp,
  FaArrowDown,
} from "react-icons/fa";
import { IoStatsChart, IoTrendingUp, IoTrendingDown } from "react-icons/io5";

const OverviewPnLChart = React.memo(function OverviewPnLChart({
  refreshCount,
  filtersLoaded,
  localKey,
}) {
  const savedValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(localKey.filterValue));
    } catch {
      return {};
    }
  }, [localKey.filterValue, refreshCount, filtersLoaded]);
  const [chartData, setChartData] = useState(null);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const groupByDateOptions = ["Day", "Week", "Month"];
  const [selectedGroupBy, setSelectedGroupBy] = useState(groupByDateOptions[0]);
  // Source selector: 'network' (default) or 'mmp'
  const sourceOptions = ["mmp", "network"];
  const [selectedSource, setSelectedSource] = useState("mmp");

  function getDefaultDateRange() {
    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() - 1);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    return { start, end };
  }
  const getFilterValues = useMemo(() => {
    const formatLocalDate = (date) => {
      const d = new Date(date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;
    };
    const defaultRange = getDefaultDateRange();
    return () => ({
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),
      country: (savedValues?.country || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),
      group_by_date: selectedGroupBy,
      source: selectedSource,
    });
  }, [savedValues, selectedGroupBy, selectedSource]);
  useEffect(() => {
    if (!filtersLoaded) return;
    let ignore = false;
    const fetchChartData = async () => {
      setFetchingChartData(true);
      try {
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/overview/pnl-chart`;
        const payload = getFilterValues();
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (!ignore) {
          if (response.ok) {
            setChartData(data);
          } else {
            setError(data);
          }
        }
      } catch (error) {
        if (!ignore) setError(error);
      } finally {
        if (!ignore) setFetchingChartData(false);
      }
    };
    fetchChartData();
    return () => {
      ignore = true;
    };
  }, [refreshCount, filtersLoaded, getFilterValues]);

  // Helper: format tiền USD ngắn gọn
  function formatUSD(value) {
    if (value == null) return "";
    if (Math.abs(value) >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (Math.abs(value) >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (Math.abs(value) >= 1e3) return `$${(value / 1e3).toFixed(1)}K`;
    // Nếu < 1000 thì làm tròn đến số thập phân thứ 1
    return `$${Number(value).toLocaleString(undefined, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}`;
  }

  // Tính tổng số
  let totalCost = 0,
    totalRevenue = 0,
    totalProfit = 0;
  if (chartData?.pnl_chart_data) {
    const cost = chartData.pnl_chart_data.map((item) => item["cost"]);
    const totalRev = chartData.pnl_chart_data.map((item) => item["total_rev"]);
    const profit = chartData.pnl_chart_data.map((item) => item["profit"]);
    totalCost = cost.reduce((a, b) => a + (b || 0), 0);
    totalRevenue = totalRev.reduce((a, b) => a + (b || 0), 0);
    totalProfit = profit.reduce((a, b) => a + (b || 0), 0);
  }

  const chartOptions = useMemo(() => {
    if (!chartData?.pnl_chart_data) return {};
    // Rút gọn ngày ở trục x
    function formatShortDate(dateStr) {
      const d = new Date(dateStr);
      if (isNaN(d)) return dateStr;
      return d.toLocaleString("en-US", { month: "short", day: "numeric" });
    }
    const x = chartData.pnl_chart_data.map((item) =>
      formatShortDate(item["date"])
    );
    const cost = chartData.pnl_chart_data.map((item) => item["cost"]);
    const totalRev = chartData.pnl_chart_data.map((item) => item["total_rev"]);

    return {
      animation: true,
      animationDuration: 800,
      animationEasing: "cubicOut",
      backgroundColor: "transparent",
      grid: {
        left: 60,
        right: 30,
        top: 40,
        bottom: 50,
        containLabel: true,
      },
      legend: {
        type: "scroll",
        orient: "horizontal",
        right: 0,
        top: 10,
        itemWidth: 25,
        itemHeight: 14,
        textStyle: {
          fontSize: 13,
          fontFamily: "Inter, Arial",
          color: "#374151",
          fontWeight: 500,
        },
        itemGap: 20,
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        textStyle: {
          color: "#1f2937",
          fontSize: 13,
          fontFamily: "Inter, Arial",
          fontWeight: 500,
        },
        padding: 16,
        extraCssText:
          "box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-radius: 12px; backdrop-filter: blur(10px);",
        formatter: (params) => {
          function formatShortDate(dateStr) {
            const d = new Date(dateStr);
            if (isNaN(d)) return dateStr;
            return d.toLocaleString("en-US", {
              month: "short",
              day: "numeric",
            });
          }
          let str = `<div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb;"><b style="font-size: 14px; color: #1f2937;">📅 ${formatShortDate(
            params[0].axisValue
          )}</b></div>`;
          let costVal = null,
            revVal = null;
          params.forEach((p) => {
            const icon = p.seriesName === "Cost" ? "💰" : "📈";
            str += `<div style="margin: 4px 0; display: flex; align-items: center; justify-content: space-between;">
              <span style="display: flex; align-items: center;">
                <span style="color:${p.color}; margin-right: 8px;">●</span>
                ${icon} ${p.seriesName}:
              </span>
              <b style="color: ${p.seriesName === "Cost" ? "#dc2626" : "#059669"
              }; margin-left: 12px;">${formatUSD(p.data)}</b>
            </div>`;
            if (p.seriesName === "Cost") costVal = p.data;
            if (p.seriesName === "Revenue") revVal = p.data;
          });
          if (costVal !== null && revVal !== null) {
            const profitVal = revVal - costVal;
            str += `<div style="margin: 8px 0; padding-top: 8px; border-top: 1px solid #e5e7eb; display: flex; align-items: center; justify-content: space-between;">
              <span style="display: flex; align-items: center;">
                <span style="color:#6366f1; margin-right: 8px;">●</span>
                🎯 Profit:
              </span>
              <b style="color: ${profitVal >= 0 ? "#059669" : "#dc2626"
              }; margin-left: 12px;">${formatUSD(profitVal)}</b>
            </div>`;
          }
          return str;
        },
      },
      xAxis: {
        type: "category",
        data: x,
        axisLabel: {
          color: "#6b7280",
          fontWeight: 500,
          fontFamily: "Inter, Arial",
          fontSize: 12,
          rotate: 0,
          margin: 12,
        },
        axisLine: {
          lineStyle: {
            color: "#d1d5db",
            width: 1,
          },
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: "value",
        axisLabel: {
          color: "#6b7280",
          fontFamily: "Inter, Arial",
          fontSize: 12,
          fontWeight: 500,
          margin: 16,
          formatter: function (value) {
            return formatUSD(value);
          },
        },
        splitLine: {
          lineStyle: {
            color: "#f3f4f6",
            width: 1,
            type: "dashed",
          },
        },
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
      },
      series: [
        {
          name: "Cost",
          type: "line",
          data: cost,
          smooth: true,
          symbol: "circle",
          symbolSize: 8,
          lineStyle: {
            width: 4,
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: "#f87171" },
                { offset: 1, color: "#dc2626" },
              ],
            },
          },
          itemStyle: {
            color: "#dc2626",
            borderColor: "#fff",
            borderWidth: 3,
            shadowBlur: 6,
            shadowColor: "hsla(0, 72.20%, 50.60%, 0.30)",
          },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(248,113,113,0.4)" },
                { offset: 1, color: "rgba(248,113,113,0.05)" },
              ],
            },
          },
          z: 3,
        },
        {
          name: "Revenue",
          type: "line",
          data: totalRev,
          smooth: true,
          symbol: "circle",
          symbolSize: 8,
          lineStyle: {
            width: 4,
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: "#34d399" },
                { offset: 1, color: "#059669" },
              ],
            },
          },
          itemStyle: {
            color: "#059669",
            borderColor: "#fff",
            borderWidth: 3,
            shadowBlur: 6,
            shadowColor: "rgba(5, 150, 105, 0.3)",
          },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(52,211,153,0.4)" },
                { offset: 1, color: "rgba(52,211,153,0.05)" },
              ],
            },
          },
          z: 3,
        },
      ],
      responsive: true,
    };
  }, [chartData]);

  // Helper: Tooltip component
  const Tooltip = ({ text, children }) => (
    <span className="relative group cursor-help">
      {children}
      <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 pointer-events-none transition-opacity">
        {text}
      </span>
    </span>
  );

  // Segmented control (basic, clean, accessible)
  const Segmented = ({ label, options, value, onChange }) => (
    <div className="flex items-center gap-1">
      <span className="text-sm font-medium text-gray-700">{label}:</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex rounded-full bg-gray-100 p-1 shadow-inner"
      >
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt)}
              className={
                `px-3 py-1.5 text-sm rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ` +
                (active
                  ? "bg-white text-blue-600 shadow"
                  : "text-gray-600 hover:text-gray-800")
              }
            >
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="p-4">
      <div className="relative">
        <InsetSpinner loading={fetchingChartData} />

        {/* Header */}
        <div className="flex flex-col gap-2 mb-1">
          <div className="flex items-start justify-between">
            {/* Left side: Icon + Title */}
            <div className="flex items-center space-x-4">
              <div className="bg-blue-500 to-emerald-500 p-3 rounded-lg">
                <FaChartLine className="text-sm text-white" />
              </div>
              <div>
                <h3 className="text-md font-bold text-gray-800">
                  Profit & Loss Analysis
                </h3>
                <p className="text-xs text-gray-500">
                  Revenue vs Cost trends over time
                </p>
              </div>
            </div>

            {/* KPI Cards */}
            {chartData?.pnl_chart_data && (
              <div className="flex flex-wrap gap-2">
                {/* Total Revenue Card */}
                <div className="bg-white border border-gray-200 rounded-lg px-2 py-1 min-w-[110px]">
                  <div className="flex items-center space-x-2">
                    <FaDollarSign className="text-green-600" />
                    <div>
                      <p className="text-xs text-gray-500 font-medium">
                        Total Revenue
                      </p>
                      <p className="text-lg font-bold text-green-600">
                        {formatUSD(totalRevenue)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Total Cost Card */}
                <div className="bg-white border border-gray-200 rounded-lg px-2 py-1 min-w-[110px]">
                  <div className="flex items-center space-x-2">
                    <FaArrowDown className="text-red-600" />
                    <div>
                      <p className="text-xs text-gray-500 font-medium">
                        Total Cost
                      </p>
                      <p className="text-lg font-bold text-red-600">
                        {formatUSD(totalCost)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Net Profit Card */}
                <div className="bg-white border border-gray-200 rounded-lg px-2 py-1 min-w-[110px]">
                  <div className="flex items-center space-x-2">
                    {totalProfit >= 0 ? (
                      <IoTrendingUp className="text-blue-600" />
                    ) : (
                      <IoTrendingDown className="text-red-600" />
                    )}
                    <div>
                      <p className="text-xs text-gray-500 font-medium">
                        Net Profit
                      </p>
                      <p
                        className={`text-lg font-bold ${totalProfit >= 0 ? "text-blue-600" : "text-red-600"
                          }`}
                      >
                        {formatUSD(totalProfit)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Top Right: Filters - Source + Period */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-3">
              <Segmented
                label="Source"
                options={sourceOptions}
                value={selectedSource}
                onChange={setSelectedSource}
              />
              <Segmented
                label="Period"
                options={groupByDateOptions}
                value={selectedGroupBy}
                onChange={setSelectedGroupBy}
              />
            </div>
          </div>


        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-md border border-gray-200 p-4">
        <ReactECharts
          option={{
            ...chartOptions,
            grid: {
              ...chartOptions.grid,
              bottom: 0, // giảm bottom để trục x sát mép dưới hơn
            },
          }}
          style={{ width: "100%", height: 450 }}
          notMerge={true}
          lazyUpdate={true}
        />
      </div>
    </div>
  );
});

export default OverviewPnLChart;
