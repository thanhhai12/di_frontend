import React from "react";
import { useState, useEffect, useMemo, useRef } from "react";
import ReactECharts from "echarts-for-react";
import InsetSpinner from "../InsetSpinner";
import OverviewFilterPanel from "./OverviewFilterPanel";
import ErrorMessage from "../ErrorMessage";
import MyFilterBoard from "../MyFilterBoard";
import {
  FaFilter,
  FaChartLine,
  FaEye,
  FaUsers,
  FaDollarSign,
} from "react-icons/fa";
import { IoAnalytics, IoStatsChart } from "react-icons/io5";
import { HiOutlineRefresh } from "react-icons/hi";
import { BiFullscreen } from "react-icons/bi";
import OverviewPnLChartRaw from "./PnLChart";
import CombinedMetricChartRaw from "./CombinedMetricChart";
import "./overview-dashboard.css";

// Memoize chart components to avoid unnecessary re-renders
const OverviewPnLChart = React.memo(OverviewPnLChartRaw);
const CombinedMetricChart = React.memo(CombinedMetricChartRaw);

const savedKey = {
  filterValue: "overview__FilterValues",
  filterId: "overview__FilterId",
  chartData: "overview__ChartData",
};

const formatLocalDate = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
};

function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1);
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  return { start, end };
}

function Overview() {
  const [chartData, setChartData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(savedKey.chartData));
    } catch {
      return null;
    }
  });
  const [filtersLoaded, setFiltersLoaded] = useState(false);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [openFilterBoard, setOpenFilterBoard] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const settingLs = [savedKey.filterValue, savedKey.filterId];
    let settingsFromUrl = settingLs.some((key) => params.get(key));
    if (settingsFromUrl) {
      settingLs.forEach((key) => {
        const val = params.get(key);
        if (val) localStorage.setItem(key, val);
      });
    } else {
      settingLs.forEach((key) => {
        params.set(key, localStorage.getItem(key));
      });
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params.toString()}`
      );
    }
    setFiltersLoaded(true);
  }, []);
  const savedValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(savedKey.filterValue));
    } catch {
      return {};
    }
  }, [filtersLoaded, refreshCount]);
  const selectedGroupBy = savedValues?.groupBy || "app_full_name";

  const getFilterValues = useMemo(() => {
    const defaultRange = getDefaultDateRange();
    return () => ({
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),
      country: (savedValues?.country || []).join(","),
      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),
      group_by: selectedGroupBy,
    });
  }, [savedValues, selectedGroupBy]);
  const handleOnFilterBoardClose = (e) => {
    if (e.status === "MORE_FILTERS") {
      setOpenFilterBoard(true);
      return;
    }
    setOpenFilterBoard(false);
    if (e.status === "CANCEL") return;
    setRefreshCount((c) => c + 1);
  };

  useEffect(() => {
    if (!filtersLoaded) return;
    let ignore = false;
    const fetchChartData = async () => {
      setFetchingChartData(true);
      try {
        const base_url = window.env.API_URL;
        const url_builder = `${base_url}/api/overview/charts`;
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
            localStorage.setItem(savedKey.chartData, JSON.stringify(data));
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

  useEffect(() => {
    let ignore = false;
    const fetchFilterValues = async () => {
      setFetchingFilters(true);
      try {
        const base_url = window.env.API_URL;
        const url_builder = `${base_url}/api/filters/general-filters`;
        const response = await fetch(url_builder);
        if (response.ok) {
          const data = await response.json();
          if (!ignore) setFilters(data);
        } else {
          const errorData = await response.json();
          if (!ignore) setError(errorData);
        }
      } catch (error) {
        if (!ignore) setError(error);
      } finally {
        if (!ignore) setFetchingFilters(false);
      }
    };
    fetchFilterValues();
    return () => {
      ignore = true;
    };
  }, []);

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
    margin: { l: 30, r: 20, t: 10, b: 1 },
    plot_bgcolor: "#f9fafb",
    paper_bgcolor: "#f9fafb",
    hovermode: "x unified",
  };

  // ECharts sunburst data transform
  const sunburstOption = useMemo(() => {
    const chartData2 = chartData?.sunburst_installs || [];
    // Group by app_full_name > channel_id > country
    const appMap = new Map();
    for (const item of chartData2) {
      if (!appMap.has(item.app_full_name))
        appMap.set(item.app_full_name, new Map());
      const channelMap = appMap.get(item.app_full_name);
      if (!channelMap.has(item.channel_id)) channelMap.set(item.channel_id, []);
      channelMap
        .get(item.channel_id)
        .push({ country: item.country, installs: item.installs });
    }

    // Build ECharts sunburst data
    const sunburstData = [];
    appMap.forEach((channelMap, appName) => {
      const appNode = { name: appName, children: [], value: 0 };
      channelMap.forEach((countriesArr, channelId) => {
        // Sort countries by installs desc, top 10 + 'Others'
        countriesArr.sort((a, b) => b.installs - a.installs);
        const topCountries = countriesArr.slice(0, 10);
        const otherCountries =
          countriesArr.length > 10 ? countriesArr.slice(10) : [];
        const channelNode = { name: channelId, children: [], value: 0 };
        let channelTotal = 0;
        topCountries.forEach(({ country, installs }) => {
          channelNode.children.push({ name: country, value: installs });
          channelTotal += installs;
        });
        if (otherCountries.length > 0) {
          const othersInstalls = otherCountries.reduce(
            (sum, c) => sum + c.installs,
            0
          );
          channelNode.children.push({ name: "Others", value: othersInstalls });
          channelTotal += othersInstalls;
        }
        channelNode.value = channelTotal;
        appNode.children.push(channelNode);
        appNode.value += channelTotal;
      });
      sunburstData.push(appNode);
    });

    return {
      series: [
        {
          type: "sunburst",
          data: sunburstData,
          radius: [0, "95%"],
          sort: null,
          highlightPolicy: "ancestor",
          levels: [
            {},
            {
              r0: 0,
              r: 65,
              label: {
                rotate: 0,
                fontSize: 12,
                color: "#1f2937",
                fontWeight: 600,
                overflow: "truncate",
                minAngle: 10,
                align: "center",
                fontFamily: "Inter, Arial",
              },
            },
            {
              r0: 65,
              r: 130,
              label: {
                rotate: "tangential",
                fontSize: 11,
                fontWeight: 500,
                overflow: "truncate",
                minAngle: 8,
                align: "center",
                color: "#374151",
                fontFamily: "Inter, Arial",
              },
            },
            {
              r0: 130,
              r: 190,
              label: {
                rotate: "tangential",
                fontSize: 10,
                fontWeight: 400,
                overflow: "truncate",
                minAngle: 6,
                align: "center",
                show: true,
                color: "#6b7280",
                fontFamily: "Inter, Arial",
              },
            },
          ],
          label: {
            show: true,
            formatter: "{b}",
            fontFamily: "Inter, Arial",
            fontWeight: 500,
            fontSize: 10,
            overflow: "truncate",
            minAngle: 6,
            align: "center",
          },
          itemStyle: {
            borderWidth: 2,
            borderColor: "#ffffff",
            shadowBlur: 6,
            shadowColor: "rgba(0, 0, 0, 0.1)",
          },
          emphasis: {
            focus: "ancestor",
            itemStyle: {
              shadowBlur: 15,
              shadowColor: "rgba(0, 0, 0, 0.3)",
              borderWidth: 3,
              borderColor: "#ffffff",
            },
            label: {
              fontSize: 13,
              fontWeight: 700,
            },
          },
        },
      ],
      tooltip: {
        trigger: "item",
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        textStyle: {
          color: "#1f2937",
          fontFamily: "Inter, Arial",
          fontSize: 13,
          fontWeight: 500,
        },
        padding: 16,
        extraCssText:
          "box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-radius: 12px; backdrop-filter: blur(10px);",
        formatter: function (params) {
          const { data, treePathInfo } = params;
          const path = treePathInfo
            .map((x) => x.name)
            .filter(Boolean)
            .join(" → ");
          let percent = "";
          if (treePathInfo.length > 1) {
            const parent = treePathInfo[treePathInfo.length - 2].value;
            if (parent && parent > 0) {
              percent = ` (${((data.value / parent) * 100).toFixed(
                1
              )}% of parent)`;
            }
          }
          let percentRoot = "";
          const root = treePathInfo[0]?.value;
          if (root && root > 0) {
            percentRoot = ` (${((data.value / root) * 100).toFixed(
              1
            )}% of total)`;
          }
          // Format numbers beautifully
          const valStr =
            data.value != null ? Number(data.value).toLocaleString() : "0";
          return `<div style="min-width:200px;max-width:340px;line-height:1.5;font-size:13px;">
            <div style="color:#6b7280;margin-bottom:8px;font-weight:500;border-bottom:1px solid #e5e7eb;padding-bottom:4px;">${path}</div>
            <div style="color:#1f2937;font-size:15px;margin-bottom:4px;">📊 Installs: <span style='font-weight:700;color:#059669;'>${valStr}</span></div>
            <div style="color:#6b7280;font-size:12px;">${
              percent ? "• " + percent : ""
            }${percentRoot ? " • " + percentRoot : ""}</div>
          </div>`;
        },
      },
      color: [
        "#6366f1",
        "#8b5cf6",
        "#ec4899",
        "#f59e0b",
        "#10b981",
        "#3b82f6",
        "#ef4444",
        "#06b6d4",
        "#84cc16",
        "#f97316",
        "#8b5a2b",
        "#64748b",
        "#dc2626",
        "#7c3aed",
        "#059669",
        "#0ea5e9",
        "#ca8a04",
        "#dc2626",
        "#7c2d12",
        "#166534",
        "#1e40af",
        "#be185d",
      ],
      backgroundColor: "transparent",
      animation: true,
      animationDuration: 800,
      animationEasing: "cubicOut",
    };
  }, [chartData, selectedGroupBy]);

  // Helper: Tooltip component
  const Tooltip = ({ text, children }) => (
    <span className="relative group cursor-help">
      {children}
      <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
        {text}
      </span>
    </span>
  );

  // Đếm số filter nâng cao được áp dụng
  const appliedAdvancedFilterCount = useMemo(() => {
    const saved = savedValues || {};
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
    return advancedKeys.reduce((count, key) => {
      const val = saved[key];
      if (Array.isArray(val)) return count + val.length;
      if (val != null && val !== "") return count + 1;
      return count;
    }, 0);
  }, [savedValues]);

  const annotations = chartData?.annotations || [];

  return (
    <div className="overview-dashboard min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 overflow-x-hidden">
      {/* Modern Header with gradient */}
      <div className="bg-blue-500 text-white shadow-xl rounded-sm">
        <div className="w-full max-w-full mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
              <div className="bg-white/20 backdrop-blur-sm p-2 sm:p-3 rounded-xl flex-shrink-0">
                <IoAnalytics className="text-2xl sm:text-3xl text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight truncate">
                  Project Overview
                </h1>
                <p className="text-blue-100 text-xs sm:text-sm">
                  Performance tracking metrics
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-full mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Filters Section */}
        <div className="bg-white/70 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-lg border border-white/20 p-3 sm:p-4 lg:p-6 overflow-hidden">
          <OverviewFilterPanel
            onClose={handleOnFilterBoardClose}
            localKey={savedKey}
            chartData={chartData}
            appliedAdvancedFilterCount={appliedAdvancedFilterCount}
            projectList={chartData?.project_list || []}
            filtersLoaded={filtersLoaded}
            fetchingChartData={fetchingChartData}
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
            keepFilterKeys={["startDate", "endDate", "appBundleIds", "groupBy"]}
            tabs_={["General filters", "MKT filters"]}
            tabFilterGroups_={[
              [
                {
                  key: "country",
                  label: "Country",
                  icon: <FaFilter className="text-yellow-400" />,
                },
              ],
              [
                {
                  key: "channel",
                  label: "Channel",
                  icon: <FaFilter className="text-pink-400" />,
                },
                {
                  key: "campaign",
                  label: "Campaign",
                  icon: <FaFilter className="text-indigo-400" />,
                },
                {
                  key: "adgroup",
                  label: "Adgroup",
                  icon: <FaFilter className="text-teal-400" />,
                },
                {
                  key: "creative",
                  label: "Creative",
                  icon: <FaFilter className="text-orange-400" />,
                },
              ],
            ]}
          />
        )}

        {/* Main Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
          {/* PnL Chart - Takes 2 columns on XL screens, full width on smaller */}
          <div className="xl:col-span-2 min-w-0">
            <div className="bg-white/70 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-lg border border-white/20 overflow-hidden">
              <OverviewPnLChart
                refreshCount={refreshCount}
                filtersLoaded={filtersLoaded}
                localKey={savedKey}
              />
            </div>
          </div>

          {/* Sunburst Chart - Takes 1 column on XL, full width on smaller */}
          <div className="xl:col-span-1 min-w-0">
            <div className="bg-white/70 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-lg border border-white/20 p-3 sm:p-4 lg:p-6 overflow-hidden">
              <div className="relative">
                <InsetSpinner loading={fetchingChartData} />
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 sm:mb-4 gap-3">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-2 rounded-xl flex-shrink-0">
                      <IoStatsChart className="text-lg sm:text-xl text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-800 truncate">
                          Install Distribution
                        </h3>
                        <Tooltip text="Interactive sunburst chart showing install distribution across projects, channels, and countries.">
                          <div className="p-0.5 rounded-full transition-colors cursor-help flex-shrink-0">
                            <i className="pi pi-info-circle text-gray-500 text-sm" />
                          </div>
                        </Tooltip>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-500">
                        By Project • Channel • Country
                      </p>
                    </div>
                  </div>
                </div>
                <div className="relative w-full overflow-hidden">
                  <ReactECharts
                    option={sunburstOption}
                    style={{ width: "100%", height: 500, minHeight: 500 }}
                    notMerge={true}
                    lazyUpdate={true}
                    theme={undefined}
                    opts={{ renderer: "canvas" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Charts Grid */}
        <div className="grid grid-cols-1 gap-4 sm:gap-6">
          <div className="bg-white/70 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-lg border border-white/20 overflow-hidden min-w-0">
            <CombinedMetricChart
              refreshCount={refreshCount}
              filtersLoaded={filtersLoaded}
              localKey={savedKey}
            />
          </div>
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

export default Overview;
