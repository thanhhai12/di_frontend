import InsetSpinner from "../../InsetSpinner";
import { useState, useEffect, useMemo, useCallback } from "react";
import ReactECharts from "echarts-for-react";
import ErrorMessage from "../../ErrorMessage";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { FaUsers, FaFilter, FaCog, FaCalendarDay } from "react-icons/fa";
import { IoAnalytics } from "react-icons/io5";

const groupByOptions = [
  { label: "All", value: "''" },
  { label: "Project", value: "app_full_name" },
  { label: "Channel", value: "channel_id" },
  { label: "Campaign", value: "campaign_network" },
  { label: "Adgroup", value: "adgroup_network" },
  { label: "Creative", value: "creative_network" },
  { label: "Country", value: "country" },
];
const metricOptions = [
  { label: "LTV", value: "LTV" },
  { label: "Retention", value: "Retention" },
];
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

const getDefaultDateRange = () => {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1);
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  return { start, end };
};


function formatLocalDate(date) {
  const d = new Date(date);
  return (
    d.getFullYear() +
    "-" + String(d.getMonth() + 1).padStart(2, "0") +
    "-" + String(d.getDate()).padStart(2, "0")
  );
}

const Tooltip = ({ text, children }) => (
  <span className="relative group cursor-help">
    {children}
    <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
      {text}
    </span>
  </span>
);

function CohortMetricChart({ refreshCount, filtersLoaded, localKey }) {
  const savedValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(localKey.filterValue));
    } catch {
      return null;
    }
  }, [localKey.filterValue]);

  const [chartData, setChartData] = useState(null);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const [selectedGroupBy, setSelectedGroupBy] = useState(groupByOptions[0].value);
  const [selectedMetric, setSelectedMetric] = useState(metricOptions[0].value);
  const [selectedFormat, setSelectedFormat] = useState(formatOptions.map((item) => item.value));
  const [selectedAdFormat, setSelectedAdFormat] = useState(adFormatOptions.map((item) => item.value));
  const [selectedDateDiff, setSelectedDateDiff] = useState(dateDiffOptions[0]);
  const [refreshCount2, setRefreshCount2] = useState(0);
  const [dropdownChanged, setDropdownChanged] = useState(false);

  const getFilterValues = useCallback(() => {
    const defaultRange = getDefaultDateRange();
    return {
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),
      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),
      country: (savedValues?.country || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),
      group_by: selectedGroupBy,
      metric: selectedMetric,
      format: selectedFormat.join(","),
      ad_format: selectedAdFormat.join(","),
      date_diff: selectedDateDiff,
    };
  }, [savedValues, selectedGroupBy, selectedMetric, selectedFormat, selectedAdFormat, selectedDateDiff]);

  useEffect(() => {
    if (!filtersLoaded) return;
    let isMounted = true;
    setFetchingChartData(true);
    setError(null);
    const fetchChartData = async () => {
      try {
        const base_url = window.env.API_URL;
        const url_builder = `${base_url}/api/overview/cohort-chart`;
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
        if (!isMounted) return;
        if (response.ok) {
          setChartData(data);
        } else {
          setError(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(error);
          console.error("Error fetching projects:", error);
        }
      } finally {
        if (isMounted) setFetchingChartData(false);
      }
    };
    fetchChartData();
    return () => { isMounted = false; };
  }, [refreshCount, filtersLoaded, selectedGroupBy, refreshCount2, selectedMetric, selectedDateDiff, getFilterValues]);

  const chartOptions = useMemo(() => {
    if (!chartData?.cohort_chart_data) return {};
    const formatUSD = (value) => value == null ? "" : `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
    const formatShortDate = (dateStr) => {
      const d = new Date(dateStr);
      return isNaN(d) ? dateStr : d.toLocaleString("en-US", { month: "short", day: "numeric" });
    };
    const grouped = chartData.cohort_chart_data.reduce((acc, item) => {
      const key = item.dimension || "All";
      (acc[key] = acc[key] || []).push(item);
      return acc;
    }, {});
    const allDatesRaw = Array.from(new Set(chartData.cohort_chart_data.map((item) => item.date))).sort();
    const allDates = allDatesRaw.map(formatShortDate);
    const colors = [
      "#6366f1", "#f87171", "#34d399", "#fbbf24", "#60a5fa", "#a78bfa", "#f472b6", "#10b981",
      "#f59e42", "#eab308", "#3b82f6", "#ef4444", "#22d3ee", "#d946ef", "#84cc16", "#e11d48",
    ];
    const series = Object.keys(grouped).map((key, idx) => ({
      name: key.length > 10 ? key.slice(0, 10) + "..." : key,
      type: "line",
      data: grouped[key].map(item => item[selectedMetric] * (selectedMetric === "pay_rate" ? 100 : 1)),
      smooth: true,
      symbol: "circle",
      symbolSize: 8,
      lineStyle: { width: 3, color: colors[idx % colors.length] },
      itemStyle: { color: colors[idx % colors.length], borderColor: "#fff", borderWidth: 1 },
      areaStyle: {
        color: {
          type: "linear", x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: colors[idx % colors.length] + "55" },
            { offset: 1, color: "rgba(255,255,255,0.05)" },
          ],
        },
      },
      z: 3,
    }));
    return {
      animation: true,
      animationDuration: 800,
      animationEasing: 'cubicOut',
      backgroundColor: 'transparent',
      grid: { 
        left: 70, 
        right: 30, 
        top: 40, 
        bottom: 50,
        containLabel: true 
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { 
          color: '#1f2937', 
          fontSize: 13, 
          fontFamily: 'Inter, Arial',
          fontWeight: 500 
        },
        padding: 16,
        extraCssText: 'box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-radius: 12px; backdrop-filter: blur(10px);',
        formatter: (params) => {
          let str = `<div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb;"><b style="font-size: 14px; color: #1f2937;">📅 ${formatShortDate(allDatesRaw[params[0].dataIndex])}</b></div>`;
          params.forEach((p) => {
            let val = p.data;
            let icon = '📊';
            if (selectedMetric === "pay_rate") {
              val = val + "%";
              icon = '💳';
            } else if (selectedMetric === "LTV") {
              val = formatUSD(val);
              icon = '💰';
            } else if (selectedMetric === "Retention") {
              val = (Number(val) * 100).toFixed(2) + "%";
              icon = '👥';
            } else {
              val = Number(val).toLocaleString(undefined, { maximumFractionDigits: 2 });
            }
            str += `<div style="margin: 4px 0; display: flex; align-items: center; justify-content: space-between;">
              <span style="display: flex; align-items: center;">
                <span style="color:${p.color}; margin-right: 8px;">●</span>
                ${icon} ${p.seriesName}:
              </span>
              <b style="margin-left: 12px; color: #1f2937;">${val}</b>
            </div>`;
          });
          return str;
        },
      },
      xAxis: {
        type: "category",
        data: allDates,
        axisLabel: {
          color: "#6b7280",
          fontWeight: 500,
          fontFamily: 'Inter, Arial',
          fontSize: 12,
          rotate: 0,
          margin: 12,
          formatter: value => !isNaN(Number(value)) ? Math.round(Number(value)) : value,
        },
        axisLine: { 
          lineStyle: { 
            color: '#d1d5db',
            width: 1 
          } 
        },
        axisTick: {
          show: false
        },
      },
      yAxis: {
        type: "value",
        axisLabel: {
          color: "#6b7280",
          fontFamily: 'Inter, Arial',
          fontSize: 12,
          fontWeight: 500,
          margin: 16,
          formatter: value => {
            if (selectedMetric === "pay_rate") return value + "%";
            if (selectedMetric === "LTV") return `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            if (selectedMetric === "Retention") return (Number(value) * 100).toFixed(0) + "%";
            return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
          },
        },
        splitLine: { 
          lineStyle: { 
            color: '#f3f4f6',
            width: 1,
            type: 'dashed' 
          } 
        },
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        },
      },
      series: series.map(s => ({
        ...s,
        lineStyle: { 
          ...s.lineStyle, 
          width: 4,
          shadowBlur: 6,
          shadowColor: s.lineStyle.color + '40'
        },
        itemStyle: { 
          ...s.itemStyle, 
          borderWidth: 3,
          shadowBlur: 6,
          shadowColor: s.itemStyle.color + '40'
        },
        areaStyle: {
          ...s.areaStyle,
          color: {
            ...s.areaStyle.color,
            colorStops: [
              { offset: 0, color: s.itemStyle.color + '60' },
              { offset: 1, color: s.itemStyle.color + '05' }
            ]
          }
        }
      })),
      responsive: true,
      legend: {
        type: "scroll",
        orient: "horizontal",
        right: 0,
        top: 10,
        itemWidth: 25,
        itemHeight: 14,
        textStyle: { 
          fontSize: 12, 
          fontFamily: 'Inter, Arial', 
          color: '#374151',
          fontWeight: 500 
        },
        itemGap: 15,
      },
    };
  }, [chartData, selectedMetric, selectedGroupBy]);

  // Dropdown change handler
  const handleDropdownChange = useCallback((setter) => (e) => {
    setter(e.value);
    setDropdownChanged(true);
  }, []);

  // MultiSelect onHide handler
  const handleMultiSelectHide = useCallback(() => {
    if (dropdownChanged) {
      setRefreshCount2((prev) => prev + 1);
      setDropdownChanged(false);
    }
  }, [dropdownChanged]);

  return (
    <div className="p-6">
      <div className="relative">
        <InsetSpinner loading={fetchingChartData} />
        
        {/* Modern Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-xl">
              <FaUsers className="text-2xl text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Cohort Analytics</h3>
              <p className="text-sm text-gray-500">User behavior and lifetime value analysis</p>
            </div>
          </div>
          <Tooltip text="Analyze user cohorts by LTV and retention metrics across different segments and time periods.">
            <div className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors cursor-help">
              <i className="pi pi-info-circle text-gray-500" />
            </div>
          </Tooltip>
        </div>

        {/* Enhanced Controls */}
        <div className="space-y-4 mb-6">
          {/* Primary Controls */}
          <div className="flex flex-wrap items-center gap-4 p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center space-x-2">
              <FaFilter className="text-purple-500" />
              <span className="text-sm font-medium text-gray-700">Breakdown by:</span>
              <Dropdown
                value={selectedGroupBy}
                options={groupByOptions}
                onChange={e => setSelectedGroupBy(e.value)}
                optionLabel="label"
                optionValue="value"
                className="modern-dropdown"
                style={{ minWidth: '120px' }}
                panelClassName="rounded-xl shadow-lg border-0"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <IoAnalytics className="text-indigo-500" />
              <span className="text-sm font-medium text-gray-700">Metric:</span>
              <Dropdown
                value={selectedMetric}
                options={metricOptions}
                onChange={e => setSelectedMetric(e.value)}
                optionLabel="label"
                optionValue="value"
                className="modern-dropdown"
                style={{ minWidth: '100px' }}
                panelClassName="rounded-xl shadow-lg border-0"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <FaCalendarDay className="text-blue-500" />
              <span className="text-sm font-medium text-gray-700">Days:</span>
              <Dropdown
                value={selectedDateDiff}
                options={dateDiffOptions}
                onChange={e => setSelectedDateDiff(e.value)}
                className="modern-dropdown"
                style={{ minWidth: '70px' }}
                panelClassName="rounded-xl shadow-lg border-0"
              />
            </div>
          </div>

          {/* LTV Specific Controls */}
          {selectedMetric === "LTV" && (
            <div className="flex flex-wrap items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
              <div className="flex items-center space-x-2">
                <FaCog className="text-blue-500" />
                <span className="text-sm font-medium text-gray-700">Revenue Type:</span>
                <MultiSelect
                  value={selectedFormat}
                  options={formatOptions}
                  onChange={handleDropdownChange(setSelectedFormat)}
                  maxSelectedLabels={2}
                  className="modern-multiselect"
                  style={{ minWidth: '120px' }}
                  panelClassName="rounded-xl shadow-lg border-0"
                  showSelectAll={false}
                  showClear={false}
                  pt={{ header: { style: { display: 'none' } } }}
                  onHide={handleMultiSelectHide}
                />
              </div>
              
              {selectedFormat.includes("IAA") && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-700">Ad Format:</span>
                  <MultiSelect
                    value={selectedAdFormat}
                    options={adFormatOptions}
                    onChange={handleDropdownChange(setSelectedAdFormat)}
                    maxSelectedLabels={2}
                    className="modern-multiselect"
                    style={{ minWidth: '120px' }}
                    panelClassName="rounded-xl shadow-lg border-0"
                    showSelectAll={false}
                    showClear={false}
                    pt={{ header: { style: { display: 'none' } } }}
                    onHide={handleMultiSelectHide}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <ReactECharts
            option={chartOptions}
            style={{ width: "100%", height: 420 }}
            notMerge={true}
            lazyUpdate={true}
          />
        </div>
      </div>
    </div>
  );
}

export default CohortMetricChart;
