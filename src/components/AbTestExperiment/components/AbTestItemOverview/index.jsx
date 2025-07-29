import { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { selectExperiment } from "../../../../action/ExperimentSelect";
import ErrorMessage from "../../../ErrorMessage";
import { useNavigate } from "react-router-dom";
import MyFilterBoard from "../../../MyFilterBoard";
import { getDefaultDateRange, formatLocalDate } from "../../../../utils/datetime";
import { getMetricsByExperimentId, getExperimentByKey } from "../../api/experimentApi";
import AbTestSummaryCard from "../AbTestSummaryCard";
import AbTestOverviewFilterPanel from "../AbTestOverviewFilterPanel";
import MetricsList from "../MetricsList";
import ExperimentFunnelCharts from "../ExperimentFunnelCharts";
import { Panel } from "primereact/panel";

const savedKey = {
  // key is used in another place
  filterValue: "abOverview__FilterValues",
  filterId: "abOverview__FilterId",
};

function AbTestItemOverview() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id: experimentKey } = useParams(); // Get experiment key from URL
  const selectedApp = useSelector((state) => state.game.selectedGame);

  // New: store experiment metrics
  const [experimentMetrics, setExperimentMetrics] = useState([]); // [{id, label, ...}]
  const [experimentLoaded, setExperimentLoaded] = useState(false);
  const [experimentId, setExperimentId] = useState(null); // Store numeric experiment ID
  const [experimentDetails, setExperimentDetails] = useState(null); // Store experiment details

  // Fetch experiment details first to get numeric ID
  useEffect(() => {
    async function fetchExperimentDetails() {
      try {
        const experiment = await getExperimentByKey(experimentKey);
        setExperimentId(experiment.id);
        setExperimentDetails(experiment);
      } catch (err) {
        setExperimentLoaded(true);
      }
    }
    fetchExperimentDetails();
  }, [experimentKey]);

  // Fetch experiment metrics using numeric ID
  useEffect(() => {
    async function fetchExperimentMetrics() {
      if (!experimentId) return;

      try {
        const metricsData = await getMetricsByExperimentId(experimentId);

        // Compose metrics: primary first, then secondary
        const metrics = [];
        // Handle paginated response format: {count, next, previous, results: [...]}
        const results = metricsData.results || metricsData;

        if (Array.isArray(results)) {
          results.forEach((config) => {
            metrics.push({
              id: config.metric.id,
              label: config.metric.name || config.metric.id,
              ...config.metric,
              role: config.role,
            });
          });
        }
        setExperimentMetrics(metrics);
        setExperimentLoaded(true);
      } catch (err) {
        console.error("Error fetching experiment metrics:", err);
        setExperimentMetrics([]);
        setExperimentLoaded(true);
      }
    }
    fetchExperimentMetrics();
  }, [experimentId]);

  const [chartData, setChartData] = useState({});
  const [filtersLoaded, setFiltersLoaded] = useState(false);

  const [retentionDateDiff, setRetentionDateDiff] = useState("1");

  const baseline = "0";
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [openFilterBoard, setOpenFilterBoard] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState(null);
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [isFunnelPanelCollapsed, setIsFunnelPanelCollapsed] = useState(false);

  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const settingLs = [savedKey.filterValue, savedKey.filterId];
    let settingsFromUrl = false;
    for (const settingKey of settingLs) {
      const settingVal = params.get(settingKey);
      if (settingVal) {
        settingsFromUrl = true;
      }
    }
    if (settingsFromUrl) {
      for (const settingKey of settingLs) {
        const settingVal = params.get(settingKey);
        if (settingVal) {
          localStorage.setItem(settingKey, settingVal);
        }
      }
    } else {
      const params = new URLSearchParams(window.location.search);
      for (const settingKey of settingLs) {
        params.set(settingKey, localStorage.getItem(settingKey));
      }
      window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
    }
    setFiltersLoaded(true);
  }, []);
  const savedValues = JSON.parse(localStorage.getItem(savedKey.filterValue));

  const getFilterValues = () => {
    const defaultRange = getDefaultDateRange();

    const values = {
      source_data: "ingame", // Set source filter to 'ingame' as requested
      ab_test: experimentKey,
      project: appId,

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

      // Set default activity metric - will be overridden for each specific metric
      selected_activity_metric: "retention",
    };
    return values;
  };

  // Get filter values for a specific metric
  const getFilterValuesForMetric = (metricId) => {
    const baseValues = getFilterValues();

    // Determine the activity metric type based on the metric ID
    let activityMetric = "retention"; // default

    // Convert metricId to string to safely use .includes()
    const metricIdStr = String(metricId);

    if (metricIdStr === "retention") {
      activityMetric = "retention";
    } else if (metricIdStr.includes("imp") || metricIdStr.includes("impression")) {
      activityMetric = "ads_impression";
    } else if (metricIdStr.includes("rev") || metricIdStr.includes("revenue")) {
      activityMetric = "revenue";
    } else if (metricIdStr.includes("iap")) {
      activityMetric = "iap";
    }

    return {
      ...baseValues,
      selected_activity_metric: activityMetric,
    };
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

  const [appId, setAppId] = useState(null);
  useEffect(() => {
    if (selectedApp != null) {
      setAppId(selectedApp.id);
    }
  }, [selectedApp]);

  // Only triggered by refresh button or initial load
  useEffect(() => {
    const fetchChartData = async () => {
      if (!appId || experimentMetrics.length === 0) return;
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
        // Use the correct activity metric based on the primary metric
        const primaryMetric = experimentMetrics.find((m) => m.role === "primary") || experimentMetrics[0];
        const payload = primaryMetric ? getFilterValuesForMetric(primaryMetric.id) : getFilterValues();

        // DEBUG: Log the API payload being sent
        console.log("API Payload being sent:", payload);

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
          console.log("SQL Query for debugging:", data.sql);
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

    // Fetch data when all required dependencies are available
    if (filtersLoaded && experimentMetrics.length > 0 && appId) {
      fetchChartData();
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    }
    dispatch(selectExperiment(experimentKey));
  }, [refreshCount, filtersLoaded, experimentMetrics, appId]);

  // Reset initial load state when experiment changes
  useEffect(() => {
    setIsInitialLoad(true);
  }, [experimentKey]);

  // Helper: get line style based on p-value
  const getLineStyle = (pValue) => {
    if (pValue == null) return { dash: "dot", width: 3 };
    return pValue ? { dash: "solid", width: 4 } : { dash: "dot", width: 3 };
  };

  const layout = {
    yaxis: {
      tickformat: compareMode ? ".0%" : null,
      title: "Metric Value",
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
  };

  // Calculate chart data for metric by date
  const calculateByDateChartData = (chart, x_value, metricId) => {
    if (!chart || !metricId) return { data: [], layout: {} };

    return {
      data: Object.keys(chart).map((key) => {
        let x = [];
        const metricData = chart[key][metricId] || [];

        try {
          x = metricData.map((item) => item[x_value]);
        } catch (error) {
          console.error(`Error extracting x values for ${metricId}:`, error);
        }

        const y = metricData.map((item) => item["metric_value"]);
        let pValue = false;
        try {
          pValue = (chartData.variant_compare || {})[metricId]?.filter((x) => x.variant == key)[0]?.is_significant;
        } catch {}

        return {
          x,
          y,
          name: key == "0" ? "Baseline" : `Variant ${key}`,
          type: "scatter",
          mode: "lines+markers",
          marker: { size: 7, symbol: key == "0" ? "diamond" : "circle" },
          line: {
            ...getLineStyle(pValue),
            shape: "spline",
            color: key === "0" ? "#6366f1" : undefined,
          },
          hovertemplate: `<b>%{text}</b><br>Date: %{x}<br>Value: %{y:.3f}<extra></extra>`,
          text: x.map(() => (key === "0" ? "Baseline" : `Variant ${key}`)),
        };
      }),
      layout: layout,
    };
  };

  // Calculate chart data for metric by date retention
  const calculateMetricByDateRetention = () => {
    const chart = chartData?.metric_by_date_retention || {};
    return {
      data: Object.keys(chart).map((key) => {
        const byDateDiff = chart[key][retentionDateDiff] || [];
        let x = [];
        try {
          x = byDateDiff.map((item) => item["date"]);
        } catch {}

        const y = compareMode
          ? byDateDiff.map((item, index) => {
              let value = null;
              try {
                value = item["metric_value"] / chart[baseline][retentionDateDiff][index]["metric_value"] - 1;
              } catch {}
              return value;
            })
          : byDateDiff.map((item) => item["metric_value"]);
        let pValue = false;
        try {
          pValue = chartData.variant_compare_retention[retentionDateDiff].filter((x) => x.variant == key)[0]
            .is_significant;
        } catch {}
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

  // Helper function to get primary metric significance
  const getPrimaryMetricSignificance = () => {
    if (!experimentMetrics || experimentMetrics.length === 0) {
      return { isSignificant: false, winningVariant: null };
    }

    // Find primary metric
    const primaryMetric = experimentMetrics.find((m) => m.role === "primary") || experimentMetrics[0];
    if (!primaryMetric) {
      return { isSignificant: false, winningVariant: null };
    }

    // Get p-value data for primary metric
    const pValueData = getPvalueDataForMetric(primaryMetric.id);

    // Check if any variant is significant
    const significantVariants = pValueData.filter((item) => item.is_significant);
    const isSignificant = significantVariants.length > 0;

    // Get winning variant (first significant one, or highest probability)
    let winningVariant = null;

    if (isSignificant) {
      // Find the variant with highest probability or first significant one
      const bestVariant = pValueData.reduce((best, current) => {
        if (current.is_significant && (!best || current.winner_prob > best.winner_prob)) {
          return current;
        }
        return best;
      }, null);

      if (bestVariant) {
        winningVariant = bestVariant.variant;
      }
    }
    return { isSignificant, winningVariant };
  };

  // Smart summary with primary metric significance
  const summary = chartData?.summary || {};
  const primaryMetricSignificance = getPrimaryMetricSignificance();
  
  // Console log summary data for debugging
  console.log("Summary Data:", summary);
  // Exclude 'sql' key from chartData when logging
  if (chartData) {
    const { sql, ...chartDataWithoutSql } = chartData;
    console.log("Full Chart Data (excluding sql):", chartDataWithoutSql);
  }

  let winner = primaryMetricSignificance.isSignificant ? primaryMetricSignificance.winningVariant : "0";
  const testStatus = summary?.finished ? "FINISHED" : "NOT FINISHED";
  let significance = primaryMetricSignificance.isSignificant ? "SIGNIFICANT" : "NOT SIGNIFICANT";

  // If winning_variant is "0", override display
  if (winner === "0") {
    winner = "No winner yet";
    significance = "INSIGNIFICANT";
  }

  // Use experiment details for more accurate data
  const nVariants = experimentDetails?.variants_count || summary?.n_variant - 1 || "0";
  const userCount = summary?.user_count?.toLocaleString() || "0";

  // Use experiment dates for period
  const startDate = experimentDetails?.start_date || summary?.start_date || "0";
  const endDate = experimentDetails?.end_date || summary?.end_date || "Ongoing";

  // Calculate days left (today - end_date)
  const getDaysLeft = () => {
    if (fetchingChartData) return "0";
    if (!endDate || endDate === "Ongoing") return "Ongoing";
    try {
      const endDateObj = new Date(endDate);
      const today = new Date();
      const diffTime = endDateObj - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays.toString() : "0";
    } catch (error) {
      return "0";
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (!chartData?.metrics_by_date) return;
    const rows = [];
    Object.entries(chartData.metrics_by_date).forEach(([variant, metrics]) => {
      // Use the first available metric for export
      const firstMetric = Object.keys(metrics)[0];
      (metrics[firstMetric] || []).forEach((row, i) => {
        rows.push({
          variant: variant === "0" ? "Baseline" : `Variant ${variant}`,
          date: row.date,
          metric: firstMetric,
          value: row.metric_value,
          p_value: row.p_value,
        });
      });
    });
    const csv =
      "Variant,Date,Metric,Value,P-Value\n" +
      rows.map((r) => `${r.variant},${r.date},${r.metric},${r.value ?? ""},${r.p_value ?? ""}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ab_test_metrics.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Đếm số filter nâng cao được áp dụng
  const getAppliedAdvancedFilterCount = () => {
    const saved = JSON.parse(localStorage.getItem(savedKey.filterValue)) || {};
    // Các key filter nâng cao (không tính date, source, metric)
    const advancedKeys = [
      "dateDiff",
      "session",
      "variant",
      "version",
      "country",
      "channel",
      "campaign",
      "adgroup",
      "creative",
      "includeSegment",
      "excludeSegment",
      "segmentDateDiff",
    ];
    let count = 0;
    advancedKeys.forEach((key) => {
      const val = saved[key];
      if (Array.isArray(val) && val.length > 0) count++;
      else if (val && !Array.isArray(val)) count++;
    });
    return count;
  };
  const appliedAdvancedFilterCount = getAppliedAdvancedFilterCount();

  // Helper functions to extract chart data for a given metricId
  function getMetricActivityChartData(metricId) {
    // Check if this is a retention metric
    if (metricId === "retention") {
      return calculateMetricByDateRetention();
    }

    // Find the metric name from the experiment metrics
    const metric = experimentMetrics.find((m) => m.id === metricId);
    const metricName = metric?.name || metricId;

    // For other metrics, use the enhanced function with metric name
    const metricActivityChartData = calculateByDateChartData(chartData?.metrics_by_date || {}, "date", metricName);

    return metricActivityChartData;
  }

  function getMetricCohortChartData(metricId) {
    // Check if this is a retention metric
    if (metricId === "retention") {
      // For retention, use the retention-specific cohort data
      const chart = chartData?.metric_by_date_retention || {};
      return {
        data: Object.keys(chart).map((key) => {
          const byDateDiff = chart[key][retentionDateDiff] || [];
          let x = [];
          try {
            x = byDateDiff.map((item) => item["date_diff"]);
          } catch {}

          const y = compareMode
            ? byDateDiff.map((item, index) => {
                let value = null;
                try {
                  value = item["metric_value"] / chart[baseline][retentionDateDiff][index]["metric_value"] - 1;
                } catch {}
                return value;
              })
            : byDateDiff.map((item) => item["metric_value"]);
          let pValue = false;
          try {
            pValue = chartData.variant_compare_retention[retentionDateDiff].filter((x) => x.variant == key)[0]
              .is_significant;
          } catch {}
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
            hovertemplate: `<b>%{text}</b><br>Days: %{x}<br>Value: %{y:.3f}<extra></extra>`,
            text: x.map(() => (key === baseline ? "Baseline" : `Variant ${key}`)),
          };
        }),
        layout: layout,
      };
    }

    // Find the metric name from the experiment metrics
    const metric = experimentMetrics.find((m) => m.id === metricId);
    const metricName = metric?.name || metricId;

    // For other metrics, use the enhanced function with metric name
    const metricCohortChartData = calculateByDateChartData(
      chartData?.metrics_by_date_diff || {},
      "date_diff",
      metricName
    );
    return metricCohortChartData;
  }

  function getPvalueDataForMetric(metricId) {
    let data = [];
    if (metricId === "retention") {
      data = (chartData?.variant_compare_retention || {})[retentionDateDiff] || [];
    } else {
      // Find the metric name from the experiment metrics
      const metric = experimentMetrics.find((m) => m.id === metricId);
      const metricName = metric?.name || metricId;
      data = (chartData?.variant_compare || {})[metricName] || [];
    }
    data = data?.error ? [] : data;
    return data;
  }

  // Helper function to get metric-specific filter values for API calls
  function getMetricFilterValues(metricId) {
    return getFilterValuesForMetric(metricId);
  }

  // Helper: Sort metrics so primary is first, then secondaries
  const sortedExperimentMetrics = useMemo(() => {
    if (!experimentMetrics || experimentMetrics.length === 0) return [];
    // Find primary metric (role === 'primary')
    const primary = experimentMetrics.find((m) => m.role === "primary") || experimentMetrics[0];
    const secondaries = experimentMetrics.filter((m) => m.id !== primary.id);
    return [primary, ...secondaries];
  }, [experimentMetrics]);

  // Main content redesign: use smaller components
  return (
    <div className="w-full max-w-full overflow-hidden space-y-6">
      {/* Combined Status Cards and Filter Panel */}
      <div className="grid grid-cols-12 gap-4 mb-4">
        {/* A/B Test Summary Card */}
        <AbTestSummaryCard
          summary={summary}
          experiment={
            experimentDetails
              ? {
                  name: experimentDetails.name || undefined,
                  experiment_key: experimentKey,
                }
              : null
          }
          loading={fetchingChartData}
          primaryMetricSignificance={primaryMetricSignificance}
          winner={winner}
          significance={significance}
          testStatus={testStatus}
          nVariants={nVariants}
          userCount={userCount}
          experimentStartDate={startDate}
          experimentEndDate={endDate}
          getDaysLeft={getDaysLeft}
        />

        {/* Filter Panel */}
        <AbTestOverviewFilterPanel
          onClose={handleOnFilterBoardClose}
          filtersLoaded={filtersLoaded}
          chartData={chartData}
          localKey={savedKey}
          appliedAdvancedFilterCount={appliedAdvancedFilterCount}
          compareMode={compareMode}
          onCompareModeChange={setCompareMode}
          onExportCSV={handleExportCSV}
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
        />
      )}

      {/* Experiment Results Panel */}
      <Panel
        header={
          <div
            onClick={() => setIsPanelCollapsed((prev) => !prev)}
            className="flex items-center gap-2 w-full cursor-pointer select-none"
          >
            <i
              className={`pi ${
                isPanelCollapsed ? "pi-chevron-right" : "pi-chevron-down"
              } text-gray-500 dark:text-gray-400 transition-transform duration-200`}
            ></i>
            <span className="text-lg font-semibold text-gray-900 dark:text-white">Experiment Results</span>
          </div>
        }
        collapsed={isPanelCollapsed}
        toggleable
        onToggle={(e) => setIsPanelCollapsed(e.value)}
        className="shadow-sm"
      >
        <MetricsList
          experimentLoaded={experimentLoaded}
          sortedExperimentMetrics={sortedExperimentMetrics}
          getMetricActivityChartData={getMetricActivityChartData}
          getMetricCohortChartData={getMetricCohortChartData}
          getPvalueDataForMetric={getPvalueDataForMetric}
          getMetricFilterValues={getMetricFilterValues}
          loading={fetchingChartData}
          compareMode={compareMode}
          experimentId={experimentId}
          experimentKey={experimentKey}
          selectedApp={selectedApp}
          onMetricsUpdated={() => {
            // Trigger reload of experiment data
            setRefreshCount(prev => prev + 1);
          }}
        />
      </Panel>

      {/* Conversion Funnel Panel */}
      {/* <Panel
        header={
          <div
            onClick={() => setIsFunnelPanelCollapsed((prev) => !prev)}
            className="flex items-center gap-2 w-full cursor-pointer select-none"
          >
            <i
              className={`pi ${
                isFunnelPanelCollapsed ? "pi-chevron-right" : "pi-chevron-down"
              } text-gray-500 dark:text-gray-400 transition-transform duration-200`}
            ></i>
            <span className="text-lg font-semibold text-gray-900 dark:text-white">Conversion Funnel</span>
          </div>
        }
        collapsed={isFunnelPanelCollapsed}
        toggleable
        onToggle={(e) => setIsFunnelPanelCollapsed(e.value)}
        className="shadow-sm"
      >
        <ExperimentFunnelCharts chartId="ab-test-funnel" experimentId={experimentId} filterData={getFilterValues()} />
      </Panel> */}

      <ErrorMessage message={error} onClose={() => setError(null)} duration={10000} />
    </div>
  );
}

export default AbTestItemOverview;
