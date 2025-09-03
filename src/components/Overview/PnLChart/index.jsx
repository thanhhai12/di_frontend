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
import { useOverviewFetch, useOverviewTheme } from "../../../hooks/overview";
import { useSelector } from "react-redux";
import { formatDate, getDefaultRangeLastNDaysExclToday, formatUSD } from "../../../utils/overview";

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

  // Read theme variables via shared hook
  const theme = useOverviewTheme('.overview-dashboard');
  const { post, get } = useOverviewFetch();
  const userProfile = useSelector((state) => state.user.userProfile);
  const pagePermissions = userProfile?.permissions || {};
  const overviewRole = pagePermissions["overview"]; // 'viewer' | 'curate' | 'editor' | 'admin'
  const isViewerOnly = overviewRole === "viewer" && userProfile?.role !== "Administrator";

  const getFilterValues = useMemo(() => {
    const defaultRange = getDefaultRangeLastNDaysExclToday(7);
    return () => ({
      start_date: formatDate(savedValues?.startDate || defaultRange.start),
      end_date: formatDate(savedValues?.endDate || defaultRange.end),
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
        const payload = getFilterValues();
        const filterId = (localStorage.getItem(localKey.filterId) || '').replaceAll('"','');
        if (isViewerOnly) {
          const params = new URLSearchParams();
          if (filterId) params.set('filter_id', filterId);
          const data = await get(`/api/overview/pnl-chart/view${params.toString() ? `?${params.toString()}` : ''}`);
          if (!ignore) setChartData(data);
        } else {
          const params = new URLSearchParams();
          if (filterId) params.set('filter_id', filterId);
          const endpoint = `/api/overview/pnl-chart${params.toString() ? `?${params.toString()}` : ''}`;
          const data = await post(endpoint, payload);
          if (!ignore) setChartData(data);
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

    const tooltipPrimary = theme.textPrimary || "#1f2937";
    const tooltipSecondary = theme.textSecondary || "#6b7280";

    return {
      animation: true,
      animationDuration: 800,
      animationEasing: "cubicOut",
      animationThreshold: 2000,
      backgroundColor: "transparent",
      progressive: 3000,
      progressiveThreshold: 4000,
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
          color: theme.textSecondary || "#374151",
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
          color: tooltipPrimary,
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
          let str = `<div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb;"><b style="font-size: 14px; color: ${tooltipPrimary};">📅 ${formatShortDate(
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
              <b style="color: ${p.seriesName === "Cost" ? (theme.danger || "#dc2626") : (theme.success || "#059669")
              }; margin-left: 12px;">${formatUSD(p.data)}</b>
            </div>`;
            if (p.seriesName === "Cost") costVal = p.data;
            if (p.seriesName === "Revenue") revVal = p.data;
          });
          if (costVal !== null && revVal !== null) {
            const profitVal = revVal - costVal;
            str += `<div style="margin: 8px 0; padding-top: 8px; border-top: 1px solid #e5e7eb; display: flex; align-items: center; justify-content: space-between;">
              <span style="display: flex; align-items: center;">
                <span style="color:${theme.indigo || "#6366f1"}; margin-right: 8px;">●</span>
                🎯 Profit:
              </span>
              <b style="color: ${profitVal >= 0 ? (theme.success || "#059669") : (theme.danger || "#dc2626")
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
          color: theme.textSecondary || "#6b7280",
          fontWeight: 500,
          fontFamily: "Inter, Arial",
          fontSize: 12,
          rotate: 0,
          margin: 12,
        },
        axisLine: {
          lineStyle: {
            color: theme.axis || "#d1d5db",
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
          color: theme.textSecondary || "#6b7280",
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
            color: theme.gridline || "#f3f4f6",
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
          progressive: 3000,
          progressiveThreshold: 4000,
          lineStyle: {
            width: 4,
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: theme.dangerGradStart || "#f87171" },
                { offset: 1, color: theme.dangerGradEnd || "#dc2626" },
              ],
            },
          },
          itemStyle: {
            color: theme.danger || "#dc2626",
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
                { offset: 0, color: theme.dangerArea0 || "rgba(248,113,113,0.4)" },
                { offset: 1, color: theme.dangerArea1 || "rgba(248,113,113,0.05)" },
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
          progressive: 3000,
          progressiveThreshold: 4000,
          lineStyle: {
            width: 4,
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: theme.successGradStart || "#34d399" },
                { offset: 1, color: theme.successGradEnd || "#059669" },
              ],
            },
          },
          itemStyle: {
            color: theme.success || "#059669",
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
                { offset: 0, color: theme.successArea0 || "rgba(52,211,153,0.4)" },
                { offset: 1, color: theme.successArea1 || "rgba(52,211,153,0.05)" },
              ],
            },
          },
          z: 3,
        },
      ],
      responsive: true,
    };
  }, [chartData, theme]);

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
      <InsetSpinner loading={fetchingChartData} />
      <div className="relative">

        {/* Header */}
        <div className="flex flex-col gap-2 mb-1">
          <div className="flex items-start justify-between">
            {/* Left side: Icon + Title */}
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-lg" style={{ backgroundColor: theme.primary || '#3b82f6' }}>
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
                    <FaDollarSign style={{ color: theme.success || '#059669' }} />
                    <div>
                      <p className="text-xs text-gray-500 font-medium">
                        Total Revenue
                      </p>
                      <p className="text-lg font-bold" style={{ color: theme.success || '#059669' }}>
                        {formatUSD(totalRevenue)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Total Cost Card */}
                <div className="bg-white border border-gray-200 rounded-lg px-2 py-1 min-w-[110px]">
                  <div className="flex items-center space-x-2">
                    <FaArrowDown style={{ color: theme.danger || '#dc2626' }} />
                    <div>
                      <p className="text-xs text-gray-500 font-medium">
                        Total Cost
                      </p>
                      <p className="text-lg font-bold" style={{ color: theme.danger || '#dc2626' }}>
                        {formatUSD(totalCost)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Net Profit Card */}
                <div className="bg-white border border-gray-200 rounded-lg px-2 py-1 min-w-[110px]">
                  <div className="flex items-center space-x-2">
                    {totalProfit >= 0 ? (
                      <IoTrendingUp style={{ color: theme.success || '#059669' }} />
                    ) : (
                      <IoTrendingDown style={{ color: theme.danger || '#dc2626' }} />
                    )}
                    <div>
                      <p className="text-xs text-gray-500 font-medium">
                        Net Profit
                      </p>
                      <p className="text-lg font-bold" style={{ color: totalProfit >= 0 ? (theme.success || '#059669') : (theme.danger || '#dc2626') }}>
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
          className="echarts-container"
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
          opts={{ renderer: "canvas", useDirtyRect: true }}
        />
      </div>
    </div>
  );
});

export default OverviewPnLChart;
