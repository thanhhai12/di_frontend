import React from "react";
import InsetSpinner from "../../InsetSpinner";
import { useState, useEffect, useMemo, useCallback } from "react";
import ReactECharts from "echarts-for-react";
import ErrorMessage from "../../ErrorMessage";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import {
  FaChartBar,
  FaFilter,
  FaCog,
  FaCalendarDay,
  FaUsers,
} from "react-icons/fa";
import { IoStatsChart, IoAnalytics } from "react-icons/io5";
import "./combined-metric-chart.css";
import { useOverviewFetch } from "../../../hooks/overview";
import { useSelector } from "react-redux";
import { formatDate, getDefaultRangeLastNDaysExclToday } from "../../../utils/overview";
import { useOverviewTheme } from "../../../hooks/overview";

const groupByOptions = [
  { label: "All", value: " " },
  { label: "Project", value: "app_full_name" },
  { label: "Channel", value: "channel_id" },
  { label: "Campaign", value: "campaign_network" },
  { label: "Adgroup", value: "adgroup_network" },
  { label: "Creative", value: "creative_network" },
  { label: "Country", value: "country" },
];

const cohortGroupByOptions = [
  { label: "All", value: "''" },
  { label: "Project", value: "app_full_name" },
  { label: "Channel", value: "channel_id" },
  { label: "Campaign", value: "campaign_network" },
  { label: "Adgroup", value: "adgroup_network" },
  { label: "Creative", value: "creative_network" },
  { label: "Country", value: "country" },
];

const activityMetricOptions = [
  { label: "Revenue", value: "revenue", category: "activity" },
  { label: "Cost", value: "cost", category: "activity" },
  { label: "Profit", value: "profit", category: "activity" },
  { label: "eCPI", value: "eCPI", category: "activity" },
  { label: "eCPM", value: "eCPM", category: "activity" },
  { label: "Installs", value: "installs", category: "activity" },
  { label: "Active users", value: "daily_active_users", category: "activity" },
  { label: "Ad Revenue", value: "ad_revenue", category: "activity" },
  { label: "IAP Revenue", value: "iap_revenue", category: "activity" },
  { label: "IAP count", value: "iap_count", category: "activity" },
  { label: "Pay rate", value: "pay_rate", category: "activity" },
];

const cohortMetricOptions = [
  { label: "LTV", value: "LTV", category: "cohort" },
  { label: "Retention", value: "Retention", category: "cohort" },
];

const allMetricOptions = [...activityMetricOptions, ...cohortMetricOptions];

const formatOptions = [
  { label: "IAA", value: "IAA" },
  { label: "IAP", value: "IAP" },
];

const adFormatOptions = [
  { label: "inter", value: "inter" },
  { label: "reward", value: "reward" },
  { label: "banner", value: "banner" },
  { label: "app_open", value: "app_open" },
  { label: "native", value: "native" },
];

const dateDiffOptions = Array.from({ length: 9 }, (_, i) => String(i + 1));

function CombinedMetricChart({ refreshCount, filtersLoaded, localKey }) {
  const { post, get } = useOverviewFetch();
  const userProfile = useSelector((state) => state.user.userProfile);
  const pagePermissions = userProfile?.permissions || {};
  const overviewRole = pagePermissions["overview"]; // 'viewer' | 'curate' | 'editor' | 'admin'
  const isViewerOnly = overviewRole === "viewer" && userProfile?.role !== "Administrator";
  const savedValues = useMemo(() => {
    try {
      const values = JSON.parse(localStorage.getItem(localKey.filterValue));
      return values;
    } catch {
      return {};
    }
  }, [localKey.filterValue, refreshCount]);

  const [chartData, setChartData] = useState(null);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const [selectedGroupBy, setSelectedGroupBy] = useState(" "); // Always start with "All"
  const [selectedMetric, setSelectedMetric] = useState(
    activityMetricOptions[0].value
  );
  const [selectedFormat, setSelectedFormat] = useState(
    formatOptions.map((item) => item.value)
  );
  const [selectedAdFormat, setSelectedAdFormat] = useState(
    adFormatOptions.map((item) => item.value)
  );
  const [selectedDateDiff, setSelectedDateDiff] = useState(dateDiffOptions[0]);
  const [refreshCount2, setRefreshCount2] = useState(0);
  const [dropdownChanged, setDropdownChanged] = useState(false);

  // Determine which API to call based on selected metric
  const currentMetricCategory = useMemo(() => {
    const metric = allMetricOptions.find((m) => m.value === selectedMetric);
    return metric?.category || "activity";
  }, [selectedMetric]);

  // Reset selectedGroupBy when switching between metric categories
  useEffect(() => {
    // When switching categories, ensure "All" is selected with correct format
    if (currentMetricCategory === "activity" && selectedGroupBy === "''") {
      // If we're in activity mode but have the cohort "All" value
      setSelectedGroupBy(" ");
    } else if (currentMetricCategory === "cohort" && selectedGroupBy === " ") {
      // If we're in cohort mode but have the activity "All" value
      setSelectedGroupBy("''");
    }
  }, [currentMetricCategory]);

  const getFilterValues = useCallback(() => {
    const defaultRange = getDefaultRangeLastNDaysExclToday(7);
    const baseValues = {
      start_date: formatDate(savedValues?.startDate || defaultRange.start),
      end_date: formatDate(savedValues?.endDate || defaultRange.end),
      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),
      country: (savedValues?.country || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),
    };

    if (currentMetricCategory === "activity") {
      return {
        ...baseValues,
        group_by: selectedGroupBy === " " ? " " : selectedGroupBy + ",",
      };
    } else {
      // For cohort metrics, convert " " to "''" for All option
      const cohortGroupBy = selectedGroupBy === " " ? "''" : selectedGroupBy;
      return {
        ...baseValues,
        group_by: cohortGroupBy,
        metric: selectedMetric,
        format: selectedFormat.join(","),
        ad_format: selectedAdFormat.join(","),
        date_diff: selectedDateDiff,
      };
    }
  }, [
    savedValues,
    selectedGroupBy,
    selectedMetric,
    selectedFormat,
    selectedAdFormat,
    selectedDateDiff,
    currentMetricCategory,
  ]);
  useEffect(() => {
    if (!filtersLoaded) return;
    let isMounted = true;
    setFetchingChartData(true);
    setError(null);

    const fetchChartData = async () => {
      try {
        const isActivity = currentMetricCategory === "activity";
        const base = isActivity ? "/api/overview/activity-chart" : "/api/overview/cohort-chart";
        const payload = getFilterValues();
        const filterId = (localStorage.getItem(localKey.filterId) || '').replaceAll('"','');
        const params = new URLSearchParams();
        if (filterId) params.set('filter_id', filterId);
        const suffix = params.toString() ? `?${params.toString()}` : '';
        if (isViewerOnly) {
          const data = await get(`${base}/view${suffix}`);
          if (!isMounted) return;
          setChartData(data);
        } else {
          const data = await post(`${base}${suffix}`, payload);
          if (!isMounted) return;
          setChartData(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(error);
          console.error("Error fetching chart data:", error);
        }
      } finally {
        if (isMounted) setFetchingChartData(false);
      }
    };

    fetchChartData();
    return () => {
      isMounted = false;
    };
  }, [
    refreshCount,
    filtersLoaded,
    selectedGroupBy,
    refreshCount2,
    selectedMetric,
    selectedDateDiff,
    selectedFormat,
    selectedAdFormat,
    getFilterValues,
    currentMetricCategory,
  ]);

  const theme = useOverviewTheme('.overview-dashboard');

  const chartOptions = useMemo(() => {
    const dataKey =
      currentMetricCategory === "activity"
        ? "activity_chart_data"
        : "cohort_chart_data";
    const chartDataArray = chartData?.[dataKey];

    if (!chartDataArray) return {};

    function formatUSD(value) {
      if (value == null) return "";
      if (Math.abs(value) >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
      if (Math.abs(value) >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
      if (Math.abs(value) >= 1e3) return `$${(value / 1e3).toFixed(1)}K`;
      return `$${Number(value).toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })}`;
    }

    function formatLTV(value) {
      if (value == null) return "";
      return `$${Number(value).toLocaleString(undefined, {
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
      })}`;
    }

    function formatShortDate(dateStr) {
      const d = new Date(dateStr);
      if (isNaN(d)) return dateStr;
      return d.toLocaleString("en-US", { month: "short", day: "numeric" });
    }

    const grouped = chartDataArray.reduce((acc, item) => {
      let key;
      if (currentMetricCategory === "activity") {
        // Handle "All" case (selectedGroupBy === " ")
        if (selectedGroupBy === " ") {
          key = "All";
        } else {
          key = item[selectedGroupBy] || "All";
        }
      } else {
        key = item.dimension || "All";
      }
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});

    const allDatesRaw = Array.from(
      new Set(chartDataArray.map((item) => item["date"]))
    ).sort();
    const allDates = allDatesRaw.map(formatShortDate);

    // Helper to safely convert a hex/rgb color to rgba with alpha
    function toRgba(color, alpha) {
      if (!color) return `rgba(0,0,0,${alpha})`;
      const c = String(color).trim();
      if (c.startsWith('#')) {
        const hex = c.slice(1);
        const parse = (h) => parseInt(h, 16);
        if (hex.length === 3) {
          const r = parse(hex[0] + hex[0]);
          const g = parse(hex[1] + hex[1]);
          const b = parse(hex[2] + hex[2]);
          return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
        const r = parse(hex.slice(0, 2));
        const g = parse(hex.slice(2, 4));
        const b = parse(hex.slice(4, 6));
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
      if (c.startsWith('rgba(')) {
        return c.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, (_m, r, g, b) => `rgba(${r.trim()}, ${g.trim()}, ${b.trim()}, ${alpha})`);
      }
      if (c.startsWith('rgb(')) {
        const m = c.match(/rgb\(([^,]+),([^,]+),([^\)]+)\)/);
        if (m) return `rgba(${m[1].trim()}, ${m[2].trim()}, ${m[3].trim()}, ${alpha})`;
      }
      // fallback: try as-is
      return c;
    }

    const colors = [
      theme.indigo || '#6366f1',
      theme.danger || '#dc2626',
      theme.success || '#059669',
      '#fbbf24',
      '#60a5fa',
      '#a78bfa',
      '#f472b6',
      '#10b981',
      '#f59e42',
      '#eab308',
      theme.primary || '#3b82f6',
      '#ef4444',
      '#22d3ee',
      '#d946ef',
      '#84cc16',
      '#e11d48',
    ];

    const series = Object.keys(grouped).map((key, idx) => {
      const y = grouped[key].map(
        (item) =>
          item[selectedMetric] * (selectedMetric === "pay_rate" ? 100 : 1)
      );
      return {
        name: key.length > 10 ? key.slice(0, 10) + "..." : key,
        type: "line",
        data: y,
        smooth: true,
        symbol: "circle",
        symbolSize: 8,
        lineStyle: {
          width: 4,
          color: colors[idx % colors.length],
          shadowBlur: 6,
          shadowColor: colors[idx % colors.length] + "40",
        },
        itemStyle: {
          color: colors[idx % colors.length],
          borderColor: "#fff",
          borderWidth: 3,
          shadowBlur: 6,
          shadowColor: colors[idx % colors.length] + "40",
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: toRgba(colors[idx % colors.length], 0.38) },
              { offset: 1, color: toRgba(colors[idx % colors.length], 0.05) },
            ],
          },
        },
        z: 3,
      };
    });

    return {
      animation: true,
      animationDuration: 800,
      animationEasing: "cubicOut",
      animationThreshold: 2000,
      backgroundColor: "transparent",
      progressive: 3000,
      progressiveThreshold: 4000,
      grid: { left: 70, right: 30, top: 40, bottom: 50, containLabel: true },
      legend: {
        type: "scroll",
        orient: "horizontal",
        right: 0,
        top: 10,
        itemWidth: 25,
        itemHeight: 14,
        textStyle: {
          fontSize: 12,
          fontFamily: "Inter, Arial",
          color: theme.text,
          fontWeight: 500,
        },
        itemGap: 15,
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        borderColor: theme.axis,
        borderWidth: 1,
        textStyle: {
          color: theme.text,
          fontSize: 13,
          fontFamily: "Inter, Arial",
          fontWeight: 500,
        },
        padding: 16,
        extraCssText:
          "box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-radius: 12px; backdrop-filter: blur(10px);",
        formatter: (params) => {
          let str = `<div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid ${theme.axis};"><b style="font-size: 14px; color: ${theme.text};">${formatShortDate(
            allDatesRaw[params[0].dataIndex]
          )}</b></div>`;
          params.forEach((p) => {
            let val = p.data;
            if (selectedMetric === "pay_rate") {
              val = Number(val).toFixed(2) + "%";
            } else if (
              [
                "revenue",
                "cost",
                "profit",
                "ad_revenue",
                "iap_revenue",
              ].includes(selectedMetric)
            ) {
              val = formatUSD(val);
            } else if (
              ["installs", "daily_active_users", "iap_count"].includes(
                selectedMetric
              )
            ) {
              val = Number(val).toLocaleString();
            } else if (selectedMetric === "LTV") {
              val = formatLTV(val);
            } else if (selectedMetric === "Retention") {
              val = (Number(val) * 100).toFixed(2) + "%";
            } else {
              val = Number(val).toLocaleString(undefined, {
                maximumFractionDigits: 2,
              });
            }
            str += `<div style="margin: 4px 0; display: flex; align-items: center; justify-content: space-between;">
              <span style="display: flex; align-items: center;">
                <span style="color:${p.color}; margin-right: 8px;">●</span>
                ${p.seriesName}:
              </span>
              <b style="margin-left: 12px; color: ${theme.text};">${val}</b>
            </div>`;
          });
          return str;
        },
      },
      xAxis: {
        type: "category",
        data: allDates,
        axisLabel: {
          color: theme.textSecondary,
          fontWeight: 500,
          fontFamily: "Inter, Arial",
          fontSize: 12,
          rotate: 0,
          margin: 12,
        },
        axisLine: { lineStyle: { color: theme.axis, width: 1 } },
        axisTick: { show: false },
      },
      yAxis: {
        type: "value",
        axisLabel: {
          color: theme.textSecondary,
          fontFamily: "Inter, Arial",
          fontSize: 12,
          fontWeight: 500,
          margin: 16,
          formatter: function (value) {
            if (selectedMetric === "pay_rate")
              return Number(value).toFixed(2) + "%";
            else if (
              [
                "revenue",
                "cost",
                "profit",
                "ad_revenue",
                "iap_revenue",
              ].includes(selectedMetric)
            )
              return formatUSD(value);
            else if (
              ["installs", "daily_active_users", "iap_count"].includes(
                selectedMetric
              )
            )
              return Number(value).toLocaleString();
            else if (selectedMetric === "LTV")
              return `$${Number(value).toLocaleString(undefined, {
                minimumFractionDigits: 4,
                maximumFractionDigits: 4,
              })}`;
            else if (selectedMetric === "Retention")
              return (Number(value) * 100).toFixed(2) + "%";
            return Number(value).toLocaleString(undefined, {
              maximumFractionDigits: 2,
            });
          },
        },
        splitLine: {
          lineStyle: { color: theme.grid, width: 1, type: "dashed" },
        },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: series.map((s) => ({
        ...s,
        progressive: 3000,
        progressiveThreshold: 4000,
        silent: false,
      })),
      responsive: true,
    };
  }, [chartData, selectedMetric, selectedGroupBy, currentMetricCategory]);

  const handleDropdownChange = useCallback(
    (setter) => (e) => {
      setter(e.value);
      setRefreshCount2((prev) => prev + 1); // Immediately trigger refresh for all dropdowns
    },
    []
  );

  const handleMultiSelectChange = useCallback(
    (setter) => (e) => {
      setter(e.value);
      setDropdownChanged(true);
    },
    []
  );

  const handleMultiSelectHide = useCallback(() => {
    if (dropdownChanged) {
      setRefreshCount2((prev) => prev + 1);
      setDropdownChanged(false);
    }
  }, [dropdownChanged]);

  const Tooltip = ({ text, children }) => (
    <span className="relative group cursor-help">
      {children}
      <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
        {text}
      </span>
    </span>
  );

  return (
    <div className="p-4">
      <div className="relative">
        <InsetSpinner loading={fetchingChartData} />

        <div className="flex items-center mb-2 gap-6">
          <div className="flex items-center space-x-4">
            <div className={"p-3 rounded-md"} style={{ backgroundColor: 'var(--ov-primary)' }}>
              <FaChartBar className="text-sm text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-md font-bold text-gray-800">
                  Performance Metrics
                </h3>
                <Tooltip text="Analyze various metrics like LTV, retention, revenue, cost, profit across different dimensions like projects, channels, countries, etc.">
                  <div className="p-0.5 rounded-full transition-colors cursor-help">
                    <i className="pi pi-info-circle text-gray-500" />
                  </div>
                </Tooltip>
              </div>
              <p className="text-xs text-gray-500 w-auto">
                For both Activity & Cohort metrics
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 p-2 rounded-md">
              <div className="flex items-center space-x-2">
                <FaFilter style={{ color: 'var(--ov-primary)' }} />
                <span className="text-sm font-medium text-gray-700">
                  Breakdown by:
                </span>
                <Dropdown
                  value={selectedGroupBy}
                  options={
                    currentMetricCategory === "activity"
                      ? groupByOptions
                      : cohortGroupByOptions
                  }
                  onChange={handleDropdownChange(setSelectedGroupBy)}
                  optionLabel="label"
                  optionValue="value"
                  className="modern-dropdown"
                  style={{ minWidth: "120px" }}
                  panelClassName="rounded-md shadow-lg border-0"
                  placeholder="Select breakdown..."
                />
              </div>
              <div className="flex items-center space-x-2">
                <IoAnalytics style={{ color: 'var(--ov-primary)' }} />
                <span className="text-sm font-medium text-gray-700">
                  Metric:
                </span>
                <Dropdown
                  value={selectedMetric}
                  options={allMetricOptions}
                  onChange={handleDropdownChange(setSelectedMetric)}
                  optionLabel="label"
                  optionValue="value"
                  className="modern-dropdown"
                  style={{ minWidth: "140px" }}
                  panelClassName="rounded-md shadow-lg border-0"
                />
              </div>

              {currentMetricCategory === "cohort" && (
                <div className="flex items-center space-x-2">
                  <FaCalendarDay style={{ color: 'var(--ov-primary)' }} />
                  <span className="text-sm font-medium text-gray-700">
                    Days:
                  </span>
                  <Dropdown
                    value={selectedDateDiff}
                    options={dateDiffOptions}
                    onChange={handleDropdownChange(setSelectedDateDiff)}
                    className="modern-dropdown"
                    style={{ minWidth: "70px" }}
                    panelClassName="rounded-lg shadow-sm border border-gray-200"
                  />
                </div>
              )}

              {selectedMetric === "LTV" && (
                <div className="flex items-center space-x-2">
                  <FaCog style={{ color: 'var(--ov-primary)' }} />
                  <span className="text-sm font-medium text-gray-700">
                    Revenue Type:
                  </span>
                  <MultiSelect
                    value={selectedFormat}
                    options={formatOptions}
                    onChange={handleMultiSelectChange(setSelectedFormat)}
                    maxSelectedLabels={2}
                    className="modern-multiselect"
                    style={{ minWidth: "120px" }}
                    panelClassName="rounded-lg shadow-sm border border-gray-200"
                    showSelectAll={false}
                    showClear={false}
                    pt={{ header: { style: { display: "none" } } }}
                    onHide={handleMultiSelectHide}
                  />
                </div>
              )}

              {selectedMetric === "LTV" && selectedFormat.includes("IAA") && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-700">
                    Ad Format:
                  </span>
                  <MultiSelect
                    value={selectedAdFormat}
                    options={adFormatOptions}
                    onChange={handleMultiSelectChange(setSelectedAdFormat)}
                    maxSelectedLabels={2}
                    className="modern-multiselect"
                    style={{ minWidth: "120px" }}
                    panelClassName="rounded-lg shadow-sm border border-gray-200"
                    showSelectAll={false}
                    showClear={false}
                    pt={{ header: { style: { display: "none" } } }}
                    onHide={handleMultiSelectHide}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-md border border-gray-200 p-4">
          <ReactECharts
            className="echarts-container"
            option={{
              ...chartOptions,
              grid: {
                ...chartOptions.grid,
                bottom: 0, // giảm bottom để trục x sát mép dưới hơn
                left: 10, // tăng left để trục y không bị che bởi legend
              },
            }}
            style={{ width: "100%", height: 420 }}
            notMerge={true}
            lazyUpdate={true}
            opts={{ renderer: "canvas", useDirtyRect: true }}
          />
        </div>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onClose={() => setError(null)}
          duration={10000}
        />
      )}
    </div>
  );
}

export default CombinedMetricChart;
