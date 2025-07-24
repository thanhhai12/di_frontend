import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { useState, useEffect, useMemo } from "react";
import Plot from "react-plotly.js";
import { MultiSelect } from "primereact/multiselect";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { selectExperiment } from "../../../action/ExperimentSelect";
import AbTestOverviewFilterBoard from "./AbTestOverviewFilterBoard";
import { Checkbox } from "primereact/checkbox";
import InsetSpinner from "../../InsetSpinner";
import AbTestOverviewFilterPanel from "./AbTestOverviewFilterPanel";
import PvalueViewer from "./PValueTable";
import ErrorMessage from '../../ErrorMessage';
import { useNavigate } from 'react-router-dom';
import MyFilterBoard from "../../MyFilterBoard";
import { FaCalendarAlt, FaFilter } from "react-icons/fa";
import { MdOutlineSegment } from "react-icons/md";
import { getDefaultDateRange, formatLocalDate } from '../../../utils/datetime'

const savedKey = {
  // key is used in another place
  filterValue: "abOverview__FilterValues",
  filterId: "abOverview__FilterId"
}

function AbTestItemOverview() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams(); // Get ticket ID from URL
  const selectedGame = useSelector((state) => state.game.selectedGame);

  const [chartData, setChartData] = useState({});
  const [filtersLoaded, setFiltersLoaded] = useState(false);

  const [retentionDateDiff, setRetentionDateDiff] = useState('1');


  const baseline = "0";
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [openFilterBoard, setOpenFilterBoard] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const settingLs = [
      savedKey.filterValue,
      savedKey.filterId,
    ]
    let settingsFromUrl = false
    for (const settingKey of settingLs) {
      const settingVal = params.get(settingKey)
      if (settingVal) {
        settingsFromUrl = true
      }
    }
    if (settingsFromUrl) {
      for (const settingKey of settingLs) {
        const settingVal = params.get(settingKey)
        if (settingVal) {
          localStorage.setItem(settingKey, settingVal);
        }
      }
    } else {
      const params = new URLSearchParams(window.location.search);
      for (const settingKey of settingLs) {
        params.set(settingKey, localStorage.getItem(settingKey));
      }
      window.history.replaceState(
        {},
        '',
        `${window.location.pathname}?${params.toString()}`
      );
    }
    setFiltersLoaded(true)
  }, []);
  const savedValues = JSON.parse(
    localStorage.getItem(savedKey.filterValue)
  );

  const getFilterValues = () => {

    const defaultRange = getDefaultDateRange();

    const values = {
      source_data: savedValues?.sourceData || "mmp",
      ab_test: id,
      project: gameId,

      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),

      date_diff: (savedValues?.dateDiff || []).join(","),
      session: (savedValues?.session || []).join(","),

      variant: (savedValues?.variant || []).join(","),
      version: (savedValues?.version || []).join(","),
      country: (savedValues?.country || []).join(","),

      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),

      include_segment: (savedValues?.includeSegment || []).join(","),
      exclude_segment: (savedValues?.excludeSegment || []).join(","),
      segment_date_diff: savedValues?.segmentDateDiff,

      selected_activity_metric: savedValues?.selectedActivityMetric || "retention",
      metric_options: (savedValues?.metricOptions || []).join(",") || "retention"
    };
    return values;
  };
  const handleOnFilterBoardClose = (e) => {
    console.log(e);
    if (e.status === "MORE_FILTERS") {
      setOpenFilterBoard(true);
      return;
    }
    setOpenFilterBoard(false);
    if (e.status == "CANCEL") return;
    if (e.status == "PANEL_REFRESH") {
      setRefreshCount(refreshCount + 1);
    }
  };

  const [gameId, setGameId] = useState(null)
  useEffect(() => {
    if (gameId == null && selectedGame != null) {
      setGameId(selectedGame.id);
    }
  }, [selectedGame]);
  useEffect(() => {
    if (gameId && filtersLoaded) {
      setRefreshCount(refreshCount + 1)
    }
  }, [gameId, filtersLoaded]);
  useEffect(() => {
    const fetchChartData = async () => {
      if (!gameId) return
      try {
        setFetchingChartData(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/overview-charts?`;
        const filterId = localStorage.getItem("overviewFilterValuesID");
        if (filterId) {
          url_builder += `filter_id=${filterId}`;
        }
        if (refreshCount != 0) {
          url_builder += "&refresh=true";
        }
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
        if (response.ok) {
          setChartData(data);
          console.log("AB test overview sql:");
          console.log(data.sql);
        } else {
          setError(data);
        }
      } catch (error) {
        setError(error);
        console.error("Error fetching projects:", error);
      } finally {
        setFetchingChartData(false);
      }
    };
    const fetchFilterValues = async () => {
      try {
        if (!gameId) return
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/filters/general-filter-with-custom-events`
        url_builder += `?project_id=${gameId}`;
        const response = await fetch(url_builder);
        if (response.ok) {
          const data = await response.json();
          setFilters(data);
          setFetchingFilters(false);
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };

    if (filtersLoaded) {
      fetchChartData();
    }
    if (Object.keys(filters).length == 0) {
      fetchFilterValues();
    }
    dispatch(selectExperiment(id));
  }, [refreshCount]);


  // Helper: get line style based on p-value
  const getLineStyle = (pValue) => {
    if (pValue == null) return { dash: "dot", width: 3 };
    return pValue
      ? { dash: "solid", width: 4 }
      : { dash: "dot", width: 3 };
  };


  const layout = {
    yaxis: {
      tickformat: compareMode ? ".0%" : null,
      title: compareMode ? "Relative Change" : "Metric Value",
      gridcolor: "#e5e7eb",
    },
    legend: {
      x: 0.5,
      xanchor: "center",
      y: -0.1,
      orientation: "h",
      font: { size: 14 },
    },
    margin: { l: 40, r: 20, t: 10, b: 1 },
    plot_bgcolor: "#f9fafb",
    paper_bgcolor: "#f9fafb",
    hovermode: "x unified",
  }
  const sam = savedValues?.selectedActivityMetric
  const metric_name = sam == "ads_impression" ? "total_imp" :
    sam == "revenue" ? "total_rev" :
      sam == "retention" ? "retention" :
        sam == "iap" ? "iap_count" : ""

  // Enhanced: calculateByDateChartData with p-value based line style
  const calculateByDateChartDataEnhanced = (chart, x_value) => {
    return {
      data: Object.keys(chart).map(key => {
        let x = [];
        try {
          x = chart[key][metric_name].map((item) => item[x_value]);
        } catch { }
        const y = compareMode ?
          (chart[key][metric_name] || []).map((item, index) => {
            let value = null
            try {
              value = item["metric_value"] / chart[baseline][metric_name][index]["metric_value"] - 1
            } catch { }
            return value
          })
          : (chart[key][metric_name] || []).map((item) => item["metric_value"])
        let pValue = false
        try {
          pValue = chartData.variant_compare[metric_name].filter(x => x.variant == key)[0].is_significant
        } catch { }

        return {
          x,
          y,
          name: key == baseline ? "Baseline" : `Variant ${key}`,
          type: "scatter",
          mode: "lines+markers",
          marker: { size: 7, symbol: key == baseline ? "diamond" : "circle" },
          line: {
            ...getLineStyle(pValue),
            shape: "spline",
            color: key === baseline ? "#6366f1" : undefined,
          },
          hovertemplate: `<b>%{text}</b><br>Date: %{x}<br>Value: %{y:.3f}<extra></extra>`,
          text: x.map(() => (key === baseline ? "Baseline" : `Variant ${key}`)),
        };
      }),
      layout: layout,
    };
  };
  const calculateMetricByDateRetention = () => {
    const chart = chartData?.metric_by_date_retention || {}
    return {
      data: Object.keys(chart).map(key => {
        const byDateDiff = chart[key][retentionDateDiff] || []
        let x = [];
        try {
          x = byDateDiff.map((item) => item["date"]);
        } catch { }

        const y = compareMode ?
          byDateDiff.map((item, index) => {
            let value = null
            try {
              value = item["metric_value"] / chart[baseline][retentionDateDiff][index]["metric_value"] - 1
            } catch { }
            return value
          })
          : byDateDiff.map((item) => item["metric_value"])
        let pValue = false
        try {
          pValue = chartData.variant_compare_retention[retentionDateDiff].filter(x => x.variant == key)[0].is_significant
        } catch { }
        return {
          x,
          y,
          name: key == baseline ? "Baseline" : `Variant ${key}`,
          type: "scatter",
          mode: "lines+markers",
          marker: { size: 7, symbol: key == baseline ? "diamond" : "circle" },
          line: {
            ...getLineStyle(pValue),
            shape: "spline",
            color: key === baseline ? "#6366f1" : undefined,
          },
          hovertemplate: `<b>%{text}</b><br>Date: %{x}<br>Value: %{y:.3f}<extra></extra>`,
          text: x.map(() => (key === baseline ? "Baseline" : `Variant ${key}`)),
        };
      }),
      layout: layout,
    };
  };

  // Use enhanced chart data
  const metricByDateChartData = savedValues?.selectedActivityMetric == "retention" ?
    calculateMetricByDateRetention() : calculateByDateChartDataEnhanced(
      chartData?.metrics_by_date || {},
      "date"
    );
  const metricByDateDiffChartData = calculateByDateChartDataEnhanced(
    chartData?.metrics_by_date_diff || {},
    "date_diff"
  );

  // Smart summary
  const summary = chartData?.summary || {};
  const winner = summary?.is_significant ? summary?.winning_variant : "N/A";
  const winnerProb = summary?.winner_prob
    ? (summary.winner_prob * 100).toFixed(2)
    : null;
  const testStatus = summary?.finished ? "FINISHED" : "NOT FINISHED";
  const significance = summary?.is_significant ? "SIGNIFICANT" : "INSIGNIFICANT";
  const nVariants = summary?.n_variant - 1 || "N/A";
  const userCount = summary?.user_count?.toLocaleString() || "N/A";
  const startDate = summary?.start_date || "N/A";
  const endDate = summary?.end_date || "Ongoing";

  // Helper: Tooltip component
  const Tooltip = ({ text, children }) => (
    <span className="relative group cursor-help">
      {children}
      <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
        {text}
      </span>
    </span>
  );

  // Export CSV
  const handleExportCSV = () => {
    if (!chartData?.metrics_by_date) return;
    const rows = [];
    Object.entries(chartData.metrics_by_date).forEach(([variant, metrics]) => {
      (metrics[selectedMetricOptions[0]] || []).forEach((row, i) => {
        rows.push({
          variant: variant === "0" ? "Baseline" : `Variant ${variant}`,
          date: row.date,
          metric: selectedMetricOptions[0],
          value: row.metric_value,
          p_value: row.p_value,
        });
      });
    });
    const csv =
      "Variant,Date,Metric,Value,P-Value\n" +
      rows
        .map(
          (r) =>
            `${r.variant},${r.date},${r.metric},${r.value ?? ""},${r.p_value ?? ""}`
        )
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ab_test_metrics.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Topline metric summary cards
  const metricSummaries = summary?.metric_summaries || [];
  const topVariant = summary?.top_variant;
  const topVariantName =
    topVariant === "0" ? "Baseline" : topVariant ? `Variant ${topVariant}` : "";

  // Confidence interval helper
  const renderCI = (ci) =>
    ci
      ? `(${ci[0]?.toFixed(3)} – ${ci[1]?.toFixed(3)})`
      : <span className="text-gray-400">N/A</span>;

  // Alert for significance
  const showSignificanceAlert =
    summary?.significant && !summary?.finished && summary?.winner;

  // Annotation example (stretch)
  const annotations = chartData?.annotations || [];

  // Đếm số filter nâng cao được áp dụng
  const getAppliedAdvancedFilterCount = () => {
    const saved = JSON.parse(localStorage.getItem(savedKey.filterValue)) || {};
    // Các key filter nâng cao (không tính date, source, metric)
    const advancedKeys = [
      'dateDiff', 'session', 'variant', 'version', 'country',
      'channel', 'campaign', 'adgroup', 'creative',
      'includeSegment', 'excludeSegment', 'segmentDateDiff'
    ];
    let count = 0;
    advancedKeys.forEach(key => {
      const val = saved[key];
      if (Array.isArray(val) && val.length > 0) count++;
      else if (val && !Array.isArray(val)) count++;
    });
    return count;
  };
  const appliedAdvancedFilterCount = getAppliedAdvancedFilterCount();

  const getPvalueData = () => {
    let data = []
    if (sam == "retention") {
      data = ((chartData?.variant_compare_retention || {})[retentionDateDiff] || [])
    } else {
      data = ((chartData?.variant_compare || {})[metric_name] || [])
    }
    data = data?.error ? [] : data
    return data
  }

  return (
    <div>
      {/* Alerts */}
      {showSignificanceAlert && (
        <div className="mb-4 p-3 rounded bg-green-50 border border-green-200 text-green-800 flex items-center gap-2">
          <i className="pi pi-bell text-lg" />
          <span>
            <b>Statistical significance reached!</b> {winner} is likely the best variant.
          </span>
        </div>
      )}

      {/* Topline Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
        {metricSummaries.map((m) => (
          <div
            key={m.metric}
            className={`rounded-xl shadow bg-white dark:bg-gray-800 border ${m.top_variant === "0"
              ? "border-indigo-300"
              : m.top_variant
                ? "border-green-300"
                : "border-gray-200"
              } p-3 sm:p-4 flex flex-col gap-1`}
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-700 dark:text-gray-200">
                {m.metric_display || m.metric}
              </span>
              <Tooltip text="Metric definition and calculation details.">
                <i className="pi pi-info-circle text-gray-400" />
              </Tooltip>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                {m.top_value?.toLocaleString(undefined, { maximumFractionDigits: 3 })}
              </span>
              <span className="text-xs text-gray-500">
                {renderCI(m.top_ci)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded text-xs font-semibold ${m.top_variant === "0"
                  ? "bg-indigo-100 text-indigo-800"
                  : "bg-green-100 text-green-800"
                  }`}
              >
                {m.top_variant === "0" ? "Baseline" : `Variant ${m.top_variant}`}
              </span>
              {m.uplift != null && (
                <span
                  className={`text-xs font-semibold ${m.uplift > 0
                    ? "text-green-600"
                    : m.uplift < 0
                      ? "text-red-600"
                      : "text-gray-500"
                    }`}
                >
                  {m.uplift > 0 && "+"}
                  {(m.uplift * 100).toFixed(2)}% uplift
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
              <Tooltip text="P-value: probability observed difference is due to chance. <0.05 is typically significant.">
                <span>
                  p-value:{" "}
                  <span
                    className={
                      m.p_value < 0.05
                        ? "text-green-700 font-semibold"
                        : "text-gray-700"
                    }
                  >
                    {m.p_value?.toExponential(2) ?? "N/A"}
                  </span>
                </span>
              </Tooltip>
              {m.ci && (
                <Tooltip text="95% confidence interval for the metric.">
                  <span>CI: {renderCI(m.ci)}</span>
                </Tooltip>
              )}
              <Tooltip text="Sample size for this metric.">
                <span>n={m.n?.toLocaleString() ?? "N/A"}</span>
              </Tooltip>
            </div>
          </div>
        ))}
      </div>

      {/* Main Cards */}
      <div className="p-2 sm:p-4 md:p-6 xl:p-8 bg-gradient-to-br from-indigo-50 via-white to-blue-50 dark:from-gray-900 dark:to-gray-800 rounded-xl shadow-xl">
        <div className="flex flex-col xl:flex-row gap-4 md:gap-6">
          {/* Test Status Card */}
          <div className="w-full space-y-3 sm:space-y-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 sm:p-4 md:p-5 shadow border border-indigo-100 dark:border-gray-700">
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-600 dark:text-gray-300 font-medium">
                  Test Status
                </span>
                <div className="flex items-center gap-2">
                  {/* <Tooltip text="Test is finished when minimum sample size and duration are met.">
                    <span
                      className={`px-2 py-1 rounded text-sm font-semibold ${testStatus === "FINISHED"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                        }`}
                    >
                      {testStatus}
                    </span>
                  </Tooltip> */}
                  <Tooltip text="Significant: p-value < 0.05. Insignificant: not enough evidence to declare a winner.">
                    <span
                      className={`px-2 py-1 rounded text-sm font-semibold ${significance === "SIGNIFICANT"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                        }`}
                    >
                      {significance}
                    </span>
                  </Tooltip>
                </div>
              </div>
              <p className="text-gray-700 dark:text-gray-200">
                {winner !== "N/A" ? (
                  <>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      Variant {winner}
                    </span>{" "}
                    is the winner.
                    {winnerProb && (
                      <span className="font-semibold text-green-600 ml-1">
                        {winnerProb}% probability to be best
                      </span>
                    )}
                  </>
                ) : (
                  <span className="italic text-gray-400">No winner yet.</span>
                )}
              </p>
              {summary?.remaining_samples && (
                <div className="mt-2 text-xs text-gray-500">
                  <Tooltip text="Estimated users needed to reach significance.">
                    <span>
                      Est. users to finish:{" "}
                      <span className="font-semibold text-indigo-700">
                        {summary.remaining_samples.toLocaleString()}
                      </span>
                    </span>
                  </Tooltip>
                </div>
              )}
              {summary?.est_days_left && (
                <div className="text-xs text-gray-500">
                  <Tooltip text="Estimated days remaining to finish the test.">
                    <span>
                      Est. days left:{" "}
                      <span className="font-semibold text-indigo-700">
                        {summary.est_days_left}
                      </span>
                    </span>
                  </Tooltip>
                </div>
              )}
            </div>
          </div>

          {/* Experiment Stats Card */}
          <div className="w-full bg-white dark:bg-gray-800 rounded-lg p-3 sm:p-4 md:p-5 shadow border border-indigo-100 dark:border-gray-700 mt-3 xl:mt-0">
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">
                  Number of Variations
                </span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {nVariants}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">
                  User Count
                </span>
                <Tooltip text="Total unique users included in this test.">
                  <span className="font-semibold text-gray-900 dark:text-gray-100 underline decoration-dotted cursor-help">
                    {userCount}
                  </span>
                </Tooltip>
              </div>
              {summary?.confidence_level && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-300">
                    Confidence Level
                  </span>
                  <Tooltip text="Statistical confidence level (e.g., 95%).">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {summary.confidence_level * 100}%
                    </span>
                  </Tooltip>
                </div>
              )}
            </div>
          </div>

          {/* Date Range Card */}
          <div className="w-full bg-white dark:bg-gray-800 rounded-lg p-3 sm:p-4 md:p-5 shadow border border-indigo-100 dark:border-gray-700 mt-3 xl:mt-0">
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">
                  Start Date
                </span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {startDate}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">
                  End Date
                </span>
                <span
                  className={`px-2 py-1 rounded text-sm font-semibold ${endDate === "Ongoing"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-green-100 text-green-800"
                    }`}
                >
                  {endDate}
                </span>
              </div>
              {summary?.duration_days && (
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>Duration</span>
                  <span>{summary.duration_days} days</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-3 sm:mt-4">
        <div className="flex flex-col md:flex-row mb-2 md:mb-3 items-center w-full relative gap-2 md:gap-0">
          {/* Date range filter và Source filter */}
          <AbTestOverviewFilterPanel
            onClose={handleOnFilterBoardClose}
            localKey={savedKey}
            chartData={chartData}
            filtersLoaded={filtersLoaded}
            appliedAdvancedFilterCount={appliedAdvancedFilterCount}
            retentionDateDiff={retentionDateDiff}
            setRetentionDateDiff={setRetentionDateDiff}
          />
        </div>
        {/* Filter Board Modal */}
        {openFilterBoard && (
          <MyFilterBoard
            onClose={handleOnFilterBoardClose}
            filters={filters}
            fetchingFilters={fetchingFilters}
            localKey={savedKey}
            showDatePicker={false}
            keepFilterKeys={["startDate", "endDate", "sourceData", "selectedActivityMetric", "metricOptions"]}
            tabFilterGroups_={[
              [
                { key: "dateDiff", label: "Date diff", icon: <FaCalendarAlt className="text-blue-400" /> },
                { key: "session", label: "Session", icon: <FaCalendarAlt className="text-blue-400" /> },
                { key: "variant", label: "Variant", icon: <FaFilter className="text-green-400" /> },
                { key: "version", label: "Version", icon: <FaFilter className="text-purple-400" /> },
                { key: "country", label: "Country", icon: <FaFilter className="text-yellow-400" /> }
              ],
              [
                { key: "channel", label: "Channel", icon: <FaFilter className="text-pink-400" /> },
                { key: "campaign", label: "Campaign", icon: <FaFilter className="text-indigo-400" /> },
                { key: "adgroup", label: "Adgroup", icon: <FaFilter className="text-teal-400" /> },
                { key: "creative", label: "Creative", icon: <FaFilter className="text-orange-400" /> }
              ],
              [
                { key: "includeSegment", label: "Include event", icon: <MdOutlineSegment className="text-blue-400" /> },
                { key: "excludeSegment", label: "Exclude event", icon: <MdOutlineSegment className="text-red-400" /> },
                { key: "segmentDateDiff", label: "Segment date diff", icon: <FaCalendarAlt className="text-gray-400" /> }
              ]
            ]}
          />
        )}

        <div className="flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4">
          {/* Đã gộp Date diff vào filter panel, không render menu Date diff ở ngoài nữa */}
          <div></div>
          <div className="flex items-center gap-2 sm:w-auto justify-end">
            <Checkbox
              inputId="compare-mode"
              onChange={() => setCompareMode(!compareMode)}
              checked={compareMode}
            />
            <label
              htmlFor="compare-mode"
              className="ml-2 font-medium text-gray-700 dark:text-gray-200 text-base sm:text-base md:text-lg"
            >
              Compare mode
            </label>
            <Button
              icon="pi pi-download"
              label="Export CSV"
              className="p-button-sm p-button-text"
              onClick={handleExportCSV}
              tooltip="Export current metrics as CSV"
              tooltipOptions={{ position: "top" }}
            />
          </div>
        </div>
      </div>

      {/* Chart Controls */}
      <div className="mt-4 sm:mt-6">
        <div className="w-full flex flex-col lg:flex-row gap-4 md:gap-5 justify-center">
          <div className="w-full lg:w-1/2 flex flex-col">
            <div className="relative flex flex-col bg-white dark:bg-gray-800 rounded-l p-2 sm:p-4 ring-2 ring-indigo-100 dark:ring-gray-700 shadow min-w-0 max-w-full">
              <InsetSpinner loading={fetchingChartData} />
              <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center gap-2 text-base sm:text-lg">
                Metric cohort
                <Tooltip text="Shows metric change by days since user entered test.">
                  <i className="pi pi-info-circle text-gray-400" />
                </Tooltip>
              </div>
              <Plot
                data={metricByDateDiffChartData.data}
                layout={{
                  ...metricByDateDiffChartData.layout,
                  annotations: annotations
                    .filter((a) => a.type === "date_diff")
                    .map((a) => ({
                      x: a.x,
                      y: a.y,
                      text: a.text,
                      showarrow: true,
                      arrowhead: 2,
                      ax: 0,
                      ay: -30,
                      bgcolor: "#fef08a",
                      bordercolor: "#facc15",
                    })),
                }}
                className="w-full h-[400px]"
                config={{ displaylogo: false, responsive: true }}
              />
            </div>
          </div>
          <div className="w-full lg:w-1/2 flex flex-col">
            <div className="relative flex flex-col bg-white dark:bg-gray-800 rounded-l p-2 sm:p-4 ring-2 ring-indigo-100 dark:ring-gray-700 shadow min-w-0 max-w-full">
              <InsetSpinner loading={fetchingChartData} />
              <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center gap-2 text-base sm:text-lg">
                Metric activitiy
                <Tooltip text="Shows metric trend by calendar date.">
                  <i className="pi pi-info-circle text-gray-400" />
                </Tooltip>
              </div>
              <Plot
                data={metricByDateChartData.data}
                layout={{
                  ...metricByDateChartData.layout,
                  annotations: annotations
                    .filter((a) => a.type === "date")
                    .map((a) => ({
                      x: a.x,
                      y: a.y,
                      text: a.text,
                      showarrow: true,
                      arrowhead: 2,
                      ax: 0,
                      ay: -30,
                      bgcolor: "#fef08a",
                      bordercolor: "#facc15",
                    })),
                }}
                className="w-full h-[400px]"
                config={{ displaylogo: false, responsive: true }}
              />
            </div>
          </div>
        </div>
        <div className="relative">
          <InsetSpinner loading={fetchingChartData} />
          <PvalueViewer
            pValueData={getPvalueData()}
          />
        </div>
      </div>
      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default AbTestItemOverview;
