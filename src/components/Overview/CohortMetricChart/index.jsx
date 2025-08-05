import InsetSpinner from "../../InsetSpinner";
import { useState, useEffect, useMemo, useCallback } from "react";
import ReactECharts from "echarts-for-react";
import ErrorMessage from "../../ErrorMessage";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";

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
      tooltip: {
        trigger: "axis",
        backgroundColor: "#fff",
        borderWidth: 1,
        textStyle: { color: "#222", fontSize: 13 },
        formatter: (params) => {
          let str = `<b>Date: ${formatShortDate(allDatesRaw[params[0].dataIndex])}</b><br/>`;
          params.forEach((p) => {
            let val = p.data;
            if (selectedMetric === "pay_rate") val = val + "%";
            else if (selectedMetric === "LTV") val = formatUSD(val);
            else if (selectedMetric === "Retention") val = (Number(val) * 100).toFixed(2) + "%";
            else val = Number(val).toLocaleString(undefined, { maximumFractionDigits: 2 });
            str += `<span style=\"color:${p.color}\">●</span> ${p.seriesName}: <b>${val}</b><br/>`;
          });
          return str;
        },
      },
      grid: { left: 50, right: 20, top: 20, bottom: 30 },
      xAxis: {
        type: "category",
        data: allDates,
        axisLabel: {
          color: "#555",
          fontWeight: 500,
          formatter: value => !isNaN(Number(value)) ? Math.round(Number(value)) : value,
        },
        axisLine: { lineStyle: { color: "#555" } },
      },
      yAxis: {
        type: "value",
        axisLabel: {
          color: "#555",
          formatter: value => {
            if (selectedMetric === "pay_rate") return value + "%";
            if (selectedMetric === "LTV") return `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            if (selectedMetric === "Retention") return (Number(value) * 100).toFixed(0) + "%";
            return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
          },
        },
        splitLine: { lineStyle: { color: "#e5e7eb" } },
      },
      series,
      backgroundColor: "#fff",
      responsive: true,
      legend: {
        type: "scroll",
        orient: "horizontal",
        right: 0,
        top: 0,
        itemWidth: 20,
        itemHeight: 10,
        textStyle: { fontSize: 10 },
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
    <div className="w-full lg:w-1/2 flex flex-col">
      <div className="relative flex flex-col bg-white dark:bg-gray-900 rounded-sm p-4 ring-1 ring-indigo-100 dark:ring-gray-700 shadow-md min-w-0 max-w-full transition-all duration-300">
        <InsetSpinner loading={fetchingChartData} />
        <div className="mb-2">
          <div className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2 text-base text-sm">
            Cohort metrics
            <Tooltip text="Cohort metrics chart.">
              <i className="pi pi-info-circle text-gray-400" />
            </Tooltip>
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs">
            <div className="flex gap-2">
              <label className="flex items-center gap-1">
                Breakdown by:
                <Dropdown
                  value={selectedGroupBy}
                  options={groupByOptions}
                  onChange={e => setSelectedGroupBy(e.value)}
                  optionLabel="label"
                  optionValue="value"
                  className="w-auto text-xs font-medium border border-gray-300 rounded-md"
                  style={{ borderRadius: 4, border: "0px solid #d1d5db", fontSize: 12 }}
                  panelClassName="rounded-md shadow-lg border border-gray-300 text-xs compact-dropdown-panel"
                  dropdownIcon="pi pi-chevron-down"
                />
              </label>
              <label className="flex items-center gap-1">
                Metric:
                <Dropdown
                  value={selectedMetric}
                  options={metricOptions}
                  onChange={e => setSelectedMetric(e.value)}
                  optionLabel="label"
                  optionValue="value"
                  className="w-auto text-xs font-medium border border-gray-300 rounded-md"
                  style={{ borderRadius: 4, border: "0px solid #d1d5db", fontSize: 12 }}
                  panelClassName="rounded-md shadow-lg border border-gray-300 text-xs compact-dropdown-panel"
                  dropdownIcon="pi pi-chevron-down"
                />
              </label>
              <label className="flex items-center gap-1">
                Date diff:
                <Dropdown
                  value={selectedDateDiff}
                  options={dateDiffOptions}
                  onChange={e => setSelectedDateDiff(e.value)}
                  className="w-auto text-xs font-medium border border-gray-300 rounded-md"
                  style={{ borderRadius: 4, border: "0px solid #d1d5db", fontSize: 12 }}
                  panelClassName="rounded-md shadow-lg border border-gray-300 text-xs compact-dropdown-panel"
                  dropdownIcon="pi pi-chevron-down"
                />
              </label>
              {selectedMetric === "LTV" && (
                <>
                  <label className="flex items-center gap-1">
                    Ad type:
                    <MultiSelect
                      value={selectedFormat}
                      options={formatOptions}
                      onChange={handleDropdownChange(setSelectedFormat)}
                      maxSelectedLabels={2}
                      className="w-auto text-xs font-medium border border-gray-300 rounded-md"
                      style={{ borderRadius: 4, border: "0px solid #d1d5db", fontSize: 12 }}
                      panelClassName="rounded-md shadow-lg border border-gray-300 text-xs compact-dropdown-panel"
                      dropdownIcon="pi pi-chevron-down"
                      showSelectAll={false}
                      showClear={false}
                      pt={{ header: { style: { display: 'none' } }, clearIcon: { style: { display: 'none' } } }}
                      onHide={handleMultiSelectHide}
                    />
                  </label>
                  {selectedFormat.includes("IAA") && (
                    <label className="flex items-center gap-1">
                      Ad format:
                      <MultiSelect
                        value={selectedAdFormat}
                        options={adFormatOptions}
                        onChange={handleDropdownChange(setSelectedAdFormat)}
                        maxSelectedLabels={1}
                        className="w-auto max-w-20 text-xs font-medium border border-gray-300 rounded-md"
                        style={{ borderRadius: 4, border: "0px solid #d1d5db", fontSize: 12 }}
                        panelClassName="rounded-md shadow-lg border border-gray-300 text-xs compact-dropdown-panel"
                        dropdownIcon="pi pi-chevron-down"
                        showSelectAll={false}
                        showClear={false}
                        pt={{ header: { style: { display: 'none' } }, clearIcon: { style: { display: 'none' } } }}
                        onHide={handleMultiSelectHide}
                        panelHeaderTemplate={null}
                      />
                    </label>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        <ReactECharts
          option={chartOptions}
          style={{ width: "100%", height: 420 }}
          notMerge={true}
          lazyUpdate={true}
        />
      </div>
    </div>
  );
}

export default CohortMetricChart;
