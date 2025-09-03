import { useState, useEffect, useMemo, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { selectExperiment } from "../../../../action/ExperimentSelect";
import ErrorMessage from "../../../ErrorMessage";
import {
  getDefaultDateRange,
  formatLocalDate,
} from "../../../../utils/datetime";
import {
  getExperimentMetrics,
  getExperimentByKey,
} from "../../api/abTestExperimentApi";
import {
  getFunnelsByExperiment,
  getExperimentFunnelChart,
  createFunnel,
} from "../../api/abTestFunnelApi";
import AbTestSummaryCard from "./AbTestSummaryCard";
import AbTestOverviewFilterPanel from "./AbTestOverviewFilterPanel";
import MetricsCollapsiblePanel from "./MetricsCollapsiblePanel";
import FunnelCollapsiblePanel from "./FunnelCollapsiblePanel";
import { useFunnelConfig } from "@/components/AbTestExperiment/hooks/useFunnelConfig";

const savedKey = {
  // key is used in another place
  filterValue: "abOverview__FilterValues",
  filterId: "abOverview__FilterId",
};

function AbTestItemOverview() {
  const dispatch = useDispatch();
  const { id: experimentKey } = useParams(); // Get experiment key from URL
  const selectedApp = useSelector((state) => state.game.selectedGame);
  const userProfile = useSelector((state) => state.user.userProfile);
  const pagePermissions = (!Array.isArray(userProfile?.permissions) && userProfile?.permissions) || {};
  const abRole = pagePermissions["ab_experiments"]; // 'viewer' | 'curate' | 'editor' | 'admin'
  const isViewerOnly = abRole === "viewer" && userProfile?.role !== "Administrator";

  // New: store experiment metrics
  const [experimentMetrics, setExperimentMetrics] = useState([]); // [{id, label, ...}]
  const [experimentLoaded, setExperimentLoaded] = useState(false);
  const [experimentId, setExperimentId] = useState(null);
  const [experimentDetails, setExperimentDetails] = useState(null);

  // Funnel data state
  const [funnelData, setFunnelData] = useState([]);
  const [funnelChartData, setFunnelChartData] = useState({});
  const [funnelLoading, setFunnelLoading] = useState(false);
  const [funnelError, setFunnelError] = useState(null);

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
  const fetchExperimentMetrics = useCallback(async () => {
    if (!experimentId) return;

    try {
      const metricsData = await getExperimentMetrics(experimentId);

      // Compose metrics: primary first, then secondary(s)
      const metrics = [];
      const results = metricsData.metrics;

      if (Array.isArray(results)) {
        results.forEach((metric) => {
          metrics.push({
            id: metric.id,
            label: metric.name || metric.id,
            ...metric,
            role: metric.role,
            created_at: metric.created_at,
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
  }, [experimentId]);

  useEffect(() => {
    fetchExperimentMetrics();
  }, [experimentId, fetchExperimentMetrics]);

  const [chartData, setChartData] = useState({});
  const [filtersLoaded, setFiltersLoaded] = useState(false);

  const [retentionDateDiff, setRetentionDateDiff] = useState("1");

  const baseLine = "0";
  const [fetchingChartData, setFetchingChartData] = useState(false);
  // Separate state for each panel
  const [metricsCompareMode, setMetricsCompareMode] = useState(false);
  const [funnelsFocusMode, setFunnelsFocusMode] = useState(false);

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [error, setError] = useState(null);
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [filterRefreshTrigger, setFilterRefreshTrigger] = useState(0);
  const [metricsUpdateTrigger, setMetricsUpdateTrigger] = useState(0);
  // Ensure a filter_id exists for AB test overview view endpoints
  useEffect(() => {
    try {
      let fid = localStorage.getItem(savedKey.filterId);
      if (!fid) {
        fid = String(Date.now());
        localStorage.setItem(savedKey.filterId, fid);
        const params = new URLSearchParams(window.location.search);
        params.set(savedKey.filterId, fid);
        window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
      }
    } catch {}
  }, []);

  // If user has higher privilege, use their user id as shared filter_id seed
  useEffect(() => {
    try {
      if (!userProfile) return;
      if (!isViewerOnly) {
        const seed = String(userProfile.id || "");
        if (seed) {
          const current = localStorage.getItem(savedKey.filterId);
          if (current !== seed) {
            localStorage.setItem(savedKey.filterId, seed);
            const params = new URLSearchParams(window.location.search);
            params.set(savedKey.filterId, seed);
            window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
          }
        }
      }
    } catch {}
  }, [userProfile, isViewerOnly]);

  // Trigger chart data refresh when metrics are updated
  useEffect(() => {
    if (metricsUpdateTrigger > 0 && experimentMetrics.length > 0) {
      setFilterRefreshTrigger((prev) => prev + 1);
    }
  }, [experimentMetrics, metricsUpdateTrigger]);

  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    // Only check for filterValue in URL, not filterId
    // filterId is only for localStorage state management
    const filterValueFromUrl = params.get(savedKey.filterValue);

    if (filterValueFromUrl) {
      // Restore filter values from URL to localStorage
      localStorage.setItem(savedKey.filterValue, filterValueFromUrl);
    } else {
      // Add filter values to URL if not present
      const params = new URLSearchParams(window.location.search);
      params.set(
        savedKey.filterValue,
        localStorage.getItem(savedKey.filterValue)
      );
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params.toString()}`
      );
    }
    setFiltersLoaded(true);
  }, []);

  // Make savedValues reactive to localStorage changes
  const [savedValues, setSavedValues] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(savedKey.filterValue)) || {};
    } catch {
      return {};
    }
  });

  // Update savedValues when filterRefreshTrigger changes
  useEffect(() => {
    try {
      const newValues =
        JSON.parse(localStorage.getItem(savedKey.filterValue)) || {};
      setSavedValues(newValues);
    } catch (error) {
      console.error("Error parsing filter values from localStorage:", error);
    }
  }, [filterRefreshTrigger]);

  // Helper function to safely parse and format dates from localStorage
  const parseAndFormatDate = (dateValue, defaultDate) => {
    if (!dateValue) return formatLocalDate(defaultDate);

    try {
      // If it's an ISO string, parse it
      if (typeof dateValue === "string") {
        const parsed = new Date(dateValue);
        if (!isNaN(parsed.getTime())) {
          return formatLocalDate(parsed);
        }
      }

      // If it's already a Date object
      if (dateValue instanceof Date) {
        return formatLocalDate(dateValue);
      }

      // Try to parse as Date object
      const date = new Date(dateValue);
      if (!isNaN(date.getTime())) {
        return formatLocalDate(date);
      }

      return formatLocalDate(defaultDate);
    } catch (error) {
      console.error("Error parsing date:", error);
      return formatLocalDate(defaultDate);
    }
  };

  // 1. filterPanelFilterValues: all common filter comes from FilterPanel
  const getFilterPanelFilterValues = () => {
    const defaultRange = getDefaultDateRange();

    // Always read the latest values from localStorage to ensure we have the most current data
    let currentSavedValues;
    try {
      const rawData = localStorage.getItem(savedKey.filterValue);
      if (rawData) {
        try {
          currentSavedValues = JSON.parse(rawData);
        } catch {
          // If that fails, try to parse as object (old format)
          currentSavedValues = JSON.parse(rawData);
        }
      } else {
        currentSavedValues = savedValues || {};
      }
    } catch (error) {
      console.error("Error parsing filter values from localStorage:", error);
      currentSavedValues = savedValues || {}; // Fallback to state if localStorage fails
    }

    // Handle both old and new data formats
    const values = {
      source_data: "ingame",
      ab_test: experimentKey,
      app_id: appId,
      start_date: parseAndFormatDate(
        currentSavedValues?.startDate,
        defaultRange.start
      ),
      end_date: parseAndFormatDate(
        currentSavedValues?.endDate,
        defaultRange.end
      ),
      date_diff: Array.isArray(currentSavedValues?.dateDiff)
        ? currentSavedValues.dateDiff.join(",")
        : currentSavedValues?.dateDiff || "",
      session: Array.isArray(currentSavedValues?.session)
        ? currentSavedValues.session.join(",")
        : currentSavedValues?.session || "",
      variant: Array.isArray(currentSavedValues?.variant)
        ? currentSavedValues.variant.join(",")
        : currentSavedValues?.variant || "",
      version: Array.isArray(currentSavedValues?.version)
        ? currentSavedValues.version.join(",")
        : currentSavedValues?.version || "",
      country: Array.isArray(currentSavedValues?.country)
        ? currentSavedValues.country.join(",")
        : currentSavedValues?.country || "",
      channel: Array.isArray(currentSavedValues?.channel)
        ? currentSavedValues.channel.join(",")
        : currentSavedValues?.channel || "",
      campaign: Array.isArray(currentSavedValues?.campaign)
        ? currentSavedValues.campaign.join(",")
        : currentSavedValues?.campaign || "",
      adgroup: Array.isArray(currentSavedValues?.adgroup)
        ? currentSavedValues.adgroup.join(",")
        : currentSavedValues?.adgroup || "",
      creative: Array.isArray(currentSavedValues?.creative)
        ? currentSavedValues.creative.join(",")
        : currentSavedValues?.creative || "",
      include_segment: Array.isArray(currentSavedValues?.includeSegment)
        ? currentSavedValues.includeSegment.join(",")
        : currentSavedValues?.includeSegment || "",
      exclude_segment: Array.isArray(currentSavedValues?.excludeSegment)
        ? currentSavedValues.excludeSegment.join(",")
        : currentSavedValues?.excludeSegment || "",
      segment_date_diff: currentSavedValues?.segmentDateDiff,
      exclude_invalid_users: Array.isArray(
        currentSavedValues?.excludeInvalidUsers
      )
        ? currentSavedValues.excludeInvalidUsers.join(",")
        : currentSavedValues?.excludeInvalidUsers || "",
    };

    return values;
  };

  // 2. experimentResultFilterValues: filterPanelFilterValues + `metric_options` + `significant_interval`
  const getExperimentResultFilterValues = () => {
    const filterPanelValues = getFilterPanelFilterValues();

    // Format metrics as list of objects with required properties
    const metricOptions = experimentMetrics.map((metric) => ({
      name: metric.name || metric.id,
      type: metric.type || "default",
      role: metric.role || "secondary",
    }));

    return {
      ...filterPanelValues,
      metric_options: metricOptions,
      significant_interval: 0.05,
    };
  };

  // 3. funnelFilterValues: filterPanelFilterValues + `funnel_id` + `project`
  const getFunnelFilterValues = (funnelId) => {
    const filterPanelValues = getFilterPanelFilterValues();

    return {
      ...filterPanelValues,
      funnel_id: funnelId,
      app_id: appId,
    };
  };

  const handleOnFilterBoardClose = (e) => {
    if (e.status == "CANCEL") return;
    if (e.status == "PANEL_REFRESH") {
      try {
        const newValues =
          JSON.parse(localStorage.getItem(savedKey.filterValue)) || {};
        setSavedValues(newValues);
      } catch (error) {
        console.error("Error parsing filter values from localStorage:", error);
      }

      // Then increment filterRefreshTrigger to trigger API calls
      setFilterRefreshTrigger((prev) => prev + 1);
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
        const filterId = (localStorage.getItem(savedKey.filterId) || '').replaceAll('"','');
        // Viewer: GET cached view; Curator/Editor/Admin: POST and alias by filter_id
        let url_builder = isViewerOnly
          ? `${base_url}/api/ab-test/overview-charts/view`
          : `${base_url}/api/ab-test/overview-charts`;
        const qp = new URLSearchParams();
        if (filterId) qp.set('filter_id', filterId);
        const url_with_query = qp.toString() ? `${url_builder}?${qp.toString()}` : url_builder;
        // Remove filterId from API call since it's not needed for backend caching
        // The actual filter values are in the request body, not in URL parameters

        const payload = getExperimentResultFilterValues();

        const token = localStorage.getItem("userToken");
        const response = await fetch(url_with_query, {
          method: isViewerOnly ? "GET" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: isViewerOnly ? undefined : JSON.stringify(payload),
        });
        const data = await response.json();

        if (response.ok) {
          setChartData(data);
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
  }, [filtersLoaded, experimentMetrics, appId, filterRefreshTrigger]);

  // Fetch funnel data - separate from metrics
  const fetchFunnelData = useCallback(async () => {
    if (!experimentId || !filtersLoaded) return;

    try {
      setFunnelLoading(true);
      setFunnelError(null);

      // Fetch funnels
      const response = await getFunnelsByExperiment(experimentId);

      // Handle different response formats
      let funnelsData;
      if (Array.isArray(response)) {
        funnelsData = response;
      } else if (response && Array.isArray(response.results)) {
        funnelsData = response.results;
      } else if (response && Array.isArray(response.data)) {
        funnelsData = response.data;
      } else {
        funnelsData = response || [];
      }

      if (!Array.isArray(funnelsData)) {
        throw new Error("Invalid response format from server");
      }

      setFunnelData(funnelsData);

      // Fetch chart data for each funnel with refresh parameter
      const chartDataPromises = funnelsData.map(async (funnel) => {
        try {
          // Get filter values inline to avoid dependency issues
          const filterPanelValues = getFilterPanelFilterValues();
          const funnelFilterValues = {
            ...filterPanelValues,
            funnel_id: funnel.id,
            app_id: appId,
          };

          const chartData = await getExperimentFunnelChart(
            experimentId,
            funnelFilterValues,
            funnel.id,
            false,
            {
              isViewer: isViewerOnly,
              filterId: (localStorage.getItem(savedKey.filterId) || '').replaceAll('"',''),
            }
          );
          return { funnelId: funnel.id, data: chartData };
        } catch (err) {
          console.error(
            `Error fetching chart data for funnel ${funnel.id}:`,
            err
          );
          return { funnelId: funnel.id, data: null };
        }
      });

      const chartResults = await Promise.all(chartDataPromises);
      const chartDataMap = {};
      chartResults.forEach((result) => {
        if (result.data) {
          chartDataMap[result.funnelId] = result.data;
        }
      });
      console.log("Processed funnel chart data:", chartDataMap);
      setFunnelChartData(chartDataMap);
    } catch (err) {
      setFunnelError(err.message);
      console.error("Error fetching funnels:", err);
    } finally {
      setFunnelLoading(false);
    }
  }, [experimentId, filtersLoaded, appId, filterRefreshTrigger]);

  useEffect(() => {
    fetchFunnelData();
  }, [fetchFunnelData, filterRefreshTrigger]);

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
      tickformat: metricsCompareMode ? ".0%" : null,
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

        // Use avg_metric_value instead of metric_value for the new backend format
        const y = metricData.map((item) => item["avg_metric_value"]);
        let pValue = false;
        try {
          pValue = (chartData.variant_compare || {})[metricId]?.filter(
            (x) => x.variant == key
          )[0]?.is_significant;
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

        const y = metricsCompareMode
          ? byDateDiff.map((item, index) => {
              let value = null;
              try {
                value =
                  item["avg_metric_value"] /
                    chart[baseLine][retentionDateDiff][index][
                      "avg_metric_value"
                    ] -
                  1;
              } catch {}
              return value;
            })
          : byDateDiff.map((item) => item["avg_metric_value"]);
        let pValue = false;
        try {
          pValue = chartData.variant_compare_retention[
            retentionDateDiff
          ].filter((x) => x.variant == key)[0].is_significant;
        } catch {}
        return {
          x,
          y,
          name: key == baseLine ? "Baseline" : `Variant ${key}`,
          type: "scatter",
          mode: "lines+markers",
          marker: { size: 7, symbol: key == baseLine ? "diamond" : "circle" },
          line: {
            ...getLineStyle(pValue),
            shape: "spline",
            color: key === baseLine ? "#6366f1" : undefined,
          },
          hovertemplate: `<b>%{text}</b><br>Date: %{x}<br>Value: %{y:.3f}<extra></extra>`,
          text: x.map(() => (key === baseLine ? "Baseline" : `Variant ${key}`)),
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
    const primaryMetric =
      experimentMetrics.find((m) => m.role === "primary") ||
      experimentMetrics[0];
    if (!primaryMetric) {
      return { isSignificant: false, winningVariant: null };
    }

    // Get p-value data for primary metric
    const pValueData = getPvalueDataForMetric(primaryMetric.id);

    // Check if any variant is significant
    const significantVariants = pValueData.filter(
      (item) => item.is_significant
    );
    const isSignificant = significantVariants.length > 0;

    // Get winning variant (first significant one, or highest probability)
    let winningVariant = null;

    if (isSignificant) {
      // Find the variant with highest probability or first significant one
      const bestVariant = pValueData.reduce((best, current) => {
        if (
          current.is_significant &&
          (!best || current.winner_prob > best.winner_prob)
        ) {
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

  // Exclude 'sql' key from chartData when logging
  if (chartData) {
    const { sql, ...chartDataWithoutSql } = chartData;
  }

  // Check both primary metric significance and summary data for winner
  let winner = "0";
  let significance = "INSIGNIFICANT";

  if (primaryMetricSignificance.isSignificant) {
    winner = primaryMetricSignificance.winningVariant;
    significance = "SIGNIFICANT";
  } else if (summary?.winning_variant && summary.winning_variant !== "0") {
    // Use the winning variant from summary even if not statistically significant
    winner = summary.winning_variant;
    significance = "INSIGNIFICANT";
  }

  // If no winner found, show "No winner yet"
  if (winner === "0" || !winner) {
    winner = "No winner yet";
    significance = "INSIGNIFICANT";
  }

  // Use experiment details for more accurate data
  const nVariants = experimentDetails?.variants_count || "0";
  const userCount = experimentDetails?.users_count || "0";

  // Use experiment dates for period
  const startDate = experimentDetails?.start_date || "N/A";
  const endDate = experimentDetails?.end_date || "N/A";
  const experimentStatus =
    experimentDetails?.end_date &&
    new Date(experimentDetails.end_date) <= new Date()
      ? "FINISHED"
      : "NOT FINISHED";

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
    const metricActivityChartData = calculateByDateChartData(
      chartData?.metrics_by_date || {},
      "date",
      metricName
    );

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

          const y = metricsCompareMode
            ? byDateDiff.map((item, index) => {
                let value = null;
                try {
                  value =
                    item["avg_metric_value"] /
                      chart[baseLine][retentionDateDiff][index][
                        "avg_metric_value"
                      ] -
                    1;
                } catch {}
                return value;
              })
            : byDateDiff.map((item) => item["avg_metric_value"]);
          let pValue = false;
          try {
            pValue = chartData.variant_compare_retention[
              retentionDateDiff
            ].filter((x) => x.variant == key)[0].is_significant;
          } catch {}
          return {
            x,
            y,
            name: key == baseLine ? "Baseline" : `Variant ${key}`,
            type: "scatter",
            mode: "lines+markers",
            marker: { size: 7, symbol: key == baseLine ? "diamond" : "circle" },
            line: {
              ...getLineStyle(pValue),
              shape: "spline",
              color: key === baseLine ? "#6366f1" : undefined,
            },
            hovertemplate: `<b>%{text}</b><br>Days: %{x}<br>Value: %{y:.3f}<extra></extra>`,
            text: x.map(() =>
              key === baseLine ? "Baseline" : `Variant ${key}`
            ),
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
      data =
        (chartData?.variant_compare_retention || {})[retentionDateDiff] || [];
    } else {
      // Find the metric name from the experiment metrics
      const metric = experimentMetrics.find((m) => m.id === metricId);
      const metricName = metric?.name || metricId;
      data = (chartData?.variant_compare || {})[metricName] || [];
    }
    data = data?.error ? [] : data;
    return data;
  }

  // Funnel data helper functions
  function getFunnelData() {
    return funnelData;
  }

  function getFunnelChartData(funnelId) {
    return funnelChartData[funnelId] || null;
  }

  function transformFunnelData(funnel, chartData) {
    if (
      !chartData ||
      !chartData.funnel_charts ||
      chartData.funnel_charts.length === 0
    ) {
      return [];
    }

    const funnelData = chartData.funnel_charts.find(
      (fc) => String(fc.funnel_id) === String(funnel.id)
    );
    if (!funnelData || !funnelData.steps) {
      return [];
    }

    // If we have variant data, we can show aggregated data or specific variant data
    // For now, return the main steps data (which is typically the first variant or aggregated)
    return funnelData.steps.map((step, index) => ({
      name: step.event_name,
      value: step.user_count,
      rate: step.user_rate,
      userCount: step.user_count,
      p_value: step.p_value ?? null,
      is_significant: step.is_significant ?? null,
      eventParams: (step.params || []).map((param, paramIndex) => ({
        ...param,
        id: `${funnel.id}-${index}-${paramIndex}`, // Add unique identifier
        param: param.param || param.key || `param_${paramIndex}`, // Ensure param has a value
        value: param.value || "", // Ensure value has a fallback
        operator: param.operator || "=", // Ensure operator has a fallback
      })),
      stepIndex: index,
    }));
  }

  function getFunnelTableData(funnel, chartData) {
    if (!chartData || !chartData.funnel_charts) return [];

    const funnelData = chartData.funnel_charts.find(
      (fc) => String(fc.funnel_id) === String(funnel.id)
    );
    if (!funnelData || !funnelData.steps) return [];

    // If we have variant data, we can show aggregated data or specific variant data
    // For now, return the main steps data (which is typically the first variant or aggregated)
    return funnelData.steps.map((step, index) => ({
      id: `${funnel.id}-step-${index}`, // Add unique identifier for table rows
      step_number: index + 1,
      event_name: step.event_name,
      user_count: step.user_count,
      user_rate: step.user_rate,
      params: step.params || [],
    }));
  }

  // Helper: Sort metrics so primary is first, then secondaries
  const sortedExperimentMetrics = useMemo(() => {
    if (!experimentMetrics || experimentMetrics.length === 0) return [];
    // Find primary metric (role === 'primary')
    const primary =
      experimentMetrics.find((m) => m.role === "primary") ||
      experimentMetrics[0];
    const secondaries = experimentMetrics
      .filter((m) => m.id !== primary.id)
      .sort((a, b) => {
        return new Date(a.created_at) - new Date(b.created_at);
      });
    return [primary, ...secondaries];
  }, [experimentMetrics]);

  // Add funnel config hook
  const { saveFunnels: saveFunnelsToApi } = useFunnelConfig(experimentId);

  // Transform form data to API format for saving funnels
  const transformFormDataToAPI = (funnelFormData, existingFunnels = []) => {
    if (!funnelFormData?.funnels || !Array.isArray(funnelFormData.funnels)) {
      return [];
    }

    return funnelFormData.funnels.map((funnel, index) => {
      // Try to find existing funnel by name or index to preserve ID
      const existingFunnel = existingFunnels.find(
        (ef, efIndex) => ef.id && (ef.name === funnel.name || efIndex === index)
      );

      return {
        id: existingFunnel?.id, // Preserve existing ID if found
        name: funnel.name || `Funnel ${index + 1}`,
        funnel_type: funnel.funnel_type || "S",
        steps: (funnel.steps || []).map((step, stepIndex) => ({
          event_name: step.event_name || "",
          step_index: stepIndex,
          event_params: (step.event_params || []).map((param) => ({
            key: param.key || "",
            value: Array.isArray(param.value)
              ? param.value
              : [param.value].filter(Boolean),
            operator: param.operator || "em",
          })),
        })),
      };
    });
  };

  // Separate handlers for each panel
  const handleMetricsExportCSV = () => {
    if (!chartData?.metrics_by_date) return;
    const rows = [];
    Object.entries(chartData.metrics_by_date).forEach(([variant, metrics]) => {
      // Export data for all metrics
      Object.entries(metrics).forEach(([metricId, metricData]) => {
        (metricData || []).forEach((row, i) => {
          rows.push({
            variant: variant === "0" ? "Baseline" : `Variant ${variant}`,
            date: row.date,
            metric: metricId,
            value: row.avg_metric_value,
            p_value: row.p_value,
          });
        });
      });
    });
    const csv =
      "Variant,Date,Metric,Value,P-Value\n" +
      rows
        .map(
          (r) =>
            `${r.variant},${r.date},${r.metric},${r.value ?? ""},${
              r.p_value ?? ""
            }`
        )
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ab_test_overview_metrics.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFunnelsExportCSV = () => {
    if (!funnelData || funnelData.length === 0) {
      console.warn("No funnel data available for export");
      return;
    }

    const rows = [];

    // Add experiment info as header
    const experimentName = experimentDetails?.name || experimentKey;
    rows.push(["Experiment", experimentName]);
    rows.push(["Export Date", new Date().toISOString().split("T")[0]]);
    rows.push([]); // Empty row for spacing

    // Process each funnel
    funnelData.forEach((funnel) => {
      // Add funnel header
      rows.push([`Funnel: ${funnel.name || `Funnel ${funnel.id}`}`]);
      rows.push([
        "Step",
        "Event Name",
        "User Count",
        "Conversion Rate (%)",
        "Parameters",
      ]);

      // Get funnel performance data
      const funnelTableData = getFunnelTableData(funnel, funnelChartData);

      if (funnelTableData.length > 0) {
        // Add step data
        funnelTableData.forEach((step) => {
          const params =
            step.params
              ?.map(
                (p) => `${p.param || p.key || "param"}: ${p.value || "N/A"}`
              )
              .join("; ") || "N/A";
          rows.push([
            step.step_number,
            step.event_name,
            step.user_count || 0,
            step.user_rate ? (step.user_rate * 100).toFixed(2) : "0.00",
            params,
          ]);
        });
      } else {
        // If no performance data, show funnel definition
        if (funnel.steps && funnel.steps.length > 0) {
          funnel.steps.forEach((step, index) => {
            const params =
              step.event_params
                ?.map(
                  (p) =>
                    `${p.key}: ${
                      Array.isArray(p.value) ? p.value.join(",") : p.value
                    }`
                )
                .join("; ") || "N/A";
            rows.push([
              index + 1,
              step.event_name,
              "N/A", // No performance data
              "N/A",
              params,
            ]);
          });
        } else {
          rows.push(["No steps defined", "", "", "", ""]);
        }
      }

      rows.push([]); // Empty row between funnels
    });

    // Convert to CSV format
    const csv = rows
      .map((row) =>
        row
          .map((cell) => {
            // Escape commas and quotes in cell values
            const cellStr = String(cell || "");
            if (
              cellStr.includes(",") ||
              cellStr.includes('"') ||
              cellStr.includes("\n")
            ) {
              return `"${cellStr.replace(/"/g, '""')}"`;
            }
            return cellStr;
          })
          .join(",")
      )
      .join("\n");

    // Create and download the file
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `funnel_data_${experimentKey}_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Main content
  return (
    <div className="w-full max-w-full overflow-hidden space-y-4">
      {/* Combined Status Cards and Filter Panel */}
      <div className="grid grid-cols-12 gap-4">
        {/* A/B Test Summary Card */}
        <AbTestSummaryCard
          summary={summary}
          experiment={
            experimentDetails
              ? {
                  name: experimentDetails.name || undefined,
                  experiment_key: experimentKey,
                  description: experimentDetails.description || undefined,
                }
              : null
          }
          loading={fetchingChartData}
          primaryMetricSignificance={primaryMetricSignificance}
          winner={winner}
          winnerProb={summary?.winner_prob}
          significance={significance}
          testStatus={experimentStatus}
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
          filters={filters}
          fetchingFilters={fetchingFilters}
        />
      </div>

      {/* Experiment Results Panel */}
      <MetricsCollapsiblePanel
        experimentId={experimentId}
        experimentKey={experimentKey}
        filterData={getExperimentResultFilterValues()}
        title="Experiment Results"
        initiallyCollapsed={isPanelCollapsed}
        experimentLoaded={experimentLoaded}
        sortedExperimentMetrics={sortedExperimentMetrics}
        getMetricActivityChartData={getMetricActivityChartData}
        getMetricCohortChartData={getMetricCohortChartData}
        getPvalueDataForMetric={getPvalueDataForMetric}
        loading={fetchingChartData}
        compareMode={metricsCompareMode}
        onCompareModeChange={setMetricsCompareMode}
        onExportCSV={handleMetricsExportCSV}
        onMetricsUpdated={async () => {
          // Refresh experiment metrics and chart data when metrics are updated
          await fetchExperimentMetrics();
          // Trigger chart data refresh by incrementing metricsUpdateTrigger
          // This will trigger the useEffect that refreshes chart data with updated metrics
          setMetricsUpdateTrigger((prev) => prev + 1);
        }}
        selectedApp={selectedApp}
      />

      {/* Conversion Funnel Panel */}
      {experimentLoaded && experimentId && (
        <FunnelCollapsiblePanel
          experimentId={experimentId}
          experimentKey={experimentKey}
          filterData={getFilterPanelFilterValues()}
          title="Conversion Funnels"
          funnelData={getFunnelData()}
          funnelChartData={funnelChartData}
          funnelLoading={funnelLoading}
          funnelError={funnelError}
          transformFunnelData={transformFunnelData}
          getFunnelTableData={getFunnelTableData}
          formData={{ app: selectedApp }}
          onFunnelsUpdated={async () => {
            // Refresh funnel data when funnels are updated
            await fetchFunnelData();
          }}
          onSaveFunnels={async (funnelFormData) => {
            try {
              console.log("Saving funnels:", funnelFormData);

              // Check if this is Add Mode (creating new funnels)
              if (funnelFormData.isAddMode) {
                // Use CREATE endpoint for new funnels

                // Create each new funnel individually
                for (let i = 0; i < funnelFormData.funnels.length; i++) {
                  const funnel = funnelFormData.funnels[i];
                  const createPayload = {
                    experiment: experimentId,
                    name: funnel.name || "New Funnel",
                    funnel_type: funnel.funnel_type || "S",
                    steps: (funnel.steps || []).map((step, stepIndex) => ({
                      step_index: stepIndex,
                      event_name: step.event_name,
                      event_params: (step.event_params || []).map((param) => ({
                        key: param.key,
                        value: Array.isArray(param.value) ? param.value : [],
                        operator: param.operator,
                      })),
                    })),
                  };

                  console.log("Creating new funnel:", createPayload);
                  await createFunnel(experimentId, createPayload);
                }
              } else {
                // Edit mode: use existing logic
                const existingFunnels = getFunnelData();
                const transformedFunnels = transformFormDataToAPI(
                  funnelFormData,
                  existingFunnels
                );
                console.log("Transformed funnels for API:", transformedFunnels);
                await saveFunnelsToApi(transformedFunnels, experimentId);
              }

              console.log("Funnels saved successfully");
            } catch (error) {
              console.error("Error saving funnels:", error);
              throw new Error(`Failed to save funnels: ${error.message}`);
            }
          }}
          focusMode={funnelsFocusMode}
          onFocusModeChange={setFunnelsFocusMode}
          onExportCSV={handleFunnelsExportCSV}
        />
      )}

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default AbTestItemOverview;
