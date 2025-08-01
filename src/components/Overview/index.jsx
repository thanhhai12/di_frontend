import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { useState, useEffect, useMemo, useRef } from "react";
import ReactECharts from 'echarts-for-react';
import { Checkbox } from "primereact/checkbox";
import InsetSpinner from "../InsetSpinner";
import OverviewFilterPanel from "./OverviewFilterPanel";
import ErrorMessage from '../ErrorMessage';
import MyFilterBoard from "../MyFilterBoard";
import { FaCalendarAlt, FaFilter } from "react-icons/fa";
import { MdOutlineSegment } from "react-icons/md";
import OverviewPnLChart from "./PnLChart";
import OverviewActivityChart from "./ActivityMetricChart";
import CohortMetricChart from "./CohortMetricChart";
import { Card } from 'primereact/card';

const savedKey = {
  filterValue: "overview__FilterValues",
  filterId: "overview__FilterId",
  chartData: "overview__ChartData",
}

const formatLocalDate = (date) => {
  const d = new Date(date);
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
};

function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1); // hôm qua
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
  return { start, end };
}

function Overview() {

  const savedChartData = JSON.parse(
    localStorage.getItem(savedKey.chartData)
  );
  const [chartData, setChartData] = useState(savedChartData);
  const [filtersLoaded, setFiltersLoaded] = useState(false);

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [openFilterBoard, setOpenFilterBoard] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [filters, setFilters] = useState({});

  // State for sunburst hover effect
  const [hoveredId, setHoveredId] = useState(null);
  const plotRef = useRef();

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
  const selectedGroupBy = savedValues?.groupBy || "app_full_name";

  const getFilterValues = () => {
    const defaultRange = getDefaultDateRange();

    const values = {
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),

      country: (savedValues?.country || []).join(","),

      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),

      app_bundle_id: (savedValues?.appBundleIds || []).join(","),

      group_by: selectedGroupBy,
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
    setRefreshCount(refreshCount + 1);
  };

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setFetchingChartData(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/overview/charts`;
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
          localStorage.setItem(savedKey.chartData, JSON.stringify(data));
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

    if (filtersLoaded) {
      fetchChartData();
    }
  }, [refreshCount, filtersLoaded]);

  useEffect(() => {
    const fetchFilterValues = async () => {
      try {
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/filters/general-filters`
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

    fetchFilterValues();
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
  }


  // ECharts sunburst data transform
  const sunburstOption = useMemo(() => {
    const chartData2 = chartData?.sunburst_installs || [];
    // Group by app_full_name > channel_id > country
    const appMap = new Map();
    for (const item of chartData2) {
      if (!appMap.has(item.app_full_name)) appMap.set(item.app_full_name, new Map());
      const channelMap = appMap.get(item.app_full_name);
      if (!channelMap.has(item.channel_id)) channelMap.set(item.channel_id, []);
      channelMap.get(item.channel_id).push({ country: item.country, installs: item.installs });
    }

    // Build ECharts sunburst data
    const sunburstData = [];
    appMap.forEach((channelMap, appName) => {
      const appNode = { name: appName, children: [], value: 0 };
      channelMap.forEach((countriesArr, channelId) => {
        // Sort countries by installs desc, top 10 + 'Others'
        countriesArr.sort((a, b) => b.installs - a.installs);
        const topCountries = countriesArr.slice(0, 10);
        const otherCountries = countriesArr.length > 10 ? countriesArr.slice(10) : [];
        const channelNode = { name: channelId, children: [], value: 0 };
        let channelTotal = 0;
        topCountries.forEach(({ country, installs }) => {
          channelNode.children.push({ name: country, value: installs });
          channelTotal += installs;
        });
        if (otherCountries.length > 0) {
          const othersInstalls = otherCountries.reduce((sum, c) => sum + c.installs, 0);
          channelNode.children.push({ name: 'Others', value: othersInstalls });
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
          type: 'sunburst',
          data: sunburstData,
          radius: [0, '98%'],
          sort: null,
          highlightPolicy: 'ancestor',
          levels: [
            {},
            {
              r0: 0,
              r: 60,
              label: {
                rotate: 0,
                fontSize: 11,
                color: '#222',
                fontWeight: 400,
                overflow: 'truncate',
                minAngle: 10,
                align: 'center',
                padding: [0, 0, 0, 0],
              },
            },
            {
              r0: 60,
              r: 120,
              label: {
                rotate: 'tangential',
                fontSize: 10,
                fontWeight: 400,
                overflow: 'truncate',
                minAngle: 8,
                align: 'center',
                padding: [0, 0, 0, 0],
              },
            },
            {
              r0: 120,
              r: 180,
              label: {
                rotate: 'tangential',
                fontSize: 9,
                fontWeight: 400,
                overflow: 'truncate',
                minAngle: 6,
                align: 'center',
                padding: [0, 0, 0, 0],
                show: true,
              },
            },
          ],
          label: {
            show: true,
            formatter: '{b}',
            fontFamily: 'Inter, Arial',
            fontWeight: 400,
            fontSize: 9,
            overflow: 'truncate',
            minAngle: 6,
            align: 'center',
          },
          itemStyle: {
            borderWidth: 1,
            borderColor: '#fff',
          },
          emphasis: {
            focus: 'ancestor',
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0,0,0,0.2)',
            },
          },
        },
      ],
      tooltip: {
        trigger: 'item',
        backgroundColor: '#fff',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#222', fontFamily: 'Inter, Arial', fontSize: 13 },
        padding: 12,
        extraCssText: 'box-shadow:0 2px 12px rgba(0,0,0,0.12);',
        formatter: function(params) {
          const { data, treePathInfo } = params;
          const path = treePathInfo.map(x => x.name).filter(Boolean).join(' / ');
          let percent = '';
          if (treePathInfo.length > 1) {
            const parent = treePathInfo[treePathInfo.length - 2].value;
            if (parent && parent > 0) {
              percent = ` (${((data.value / parent) * 100).toFixed(1)}% of parent)`;
            }
          }
          let percentRoot = '';
          const root = treePathInfo[0]?.value;
          if (root && root > 0) {
            percentRoot = ` (${((data.value / root) * 100).toFixed(1)}% of total)`;
          }
          // Định dạng số đẹp
          const valStr = data.value != null ? Number(data.value).toLocaleString() : '0';
          return `<div style="min-width:180px;max-width:320px;line-height:0.8;font-size:13px;word-break:break-word;white-space:pre-line;">
            <div style="color:#666;margin-bottom:2px;word-break:break-word;line-height:1.2;white-space:pre-line;">${path}</div>
            <div style="color:#222;">Installs: <span style='font-weight:500;'>${valStr}</span></div>
            <div style="color:#666;">${percent ? '•' + percent : ''}${percentRoot ? ' •' + percentRoot : ''}</div>
          </div>`;
        },
      },
      color: [
        '#636efa', '#ef553b', '#00cc96', '#ab63fa', '#19d3f3', '#e763fa', '#fecb52', '#ffa15a', '#ff6692', '#b6e880', '#ff97ff', '#fECB52', '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf'
      ],
      backgroundColor: '#fff',
      animation: true,
      animationDuration: 600,
      animationEasing: 'cubicOut',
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
  const getAppliedAdvancedFilterCount = () => {
    const saved = JSON.parse(localStorage.getItem(savedKey.filterValue)) || {};
    // Các key filter nâng cao (không tính date, source, metric)
    const advancedKeys = [
      'dateDiff', 'session', 'variant', 'version', 'country',
      'channel', 'campaign', 'adgroup', 'creative',
      'includeSegment', 'excludeSegment', 'segmentDateDiff'
    ];
    let count = 0;
    return count;
  };
  const appliedAdvancedFilterCount = getAppliedAdvancedFilterCount();


  const annotations = chartData?.annotations || [];

  return (
    <div className="w-full min-h-screen bg-gray-50 flex flex-col items-center px-1 sm:px-2 md:px-4 lg:px-2 xl:px-4 2xl:px-4">
      {/* Controls */}
      <div className="w-full max-w-8xl mt-2 sm:mt-4">
        <div className="flex flex-col md:flex-row mb-2 md:mb-3 items-center w-full relative gap-2 md:gap-0">
          {/* Date range filter và Source filter */}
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
                { key: "country", label: "Country", icon: <FaFilter className="text-yellow-400" /> }
              ],
              [
                { key: "channel", label: "Channel", icon: <FaFilter className="text-pink-400" /> },
                { key: "campaign", label: "Campaign", icon: <FaFilter className="text-indigo-400" /> },
                { key: "adgroup", label: "Adgroup", icon: <FaFilter className="text-teal-400" /> },
                { key: "creative", label: "Creative", icon: <FaFilter className="text-orange-400" /> }
              ]
            ]}
          />
        )}
      </div>

      {/* Chart Controls */}
      <div className="w-full max-w-8xl mt-2 sm:mt-4 overview-dashboard text-sm">
        <div className="p-card-body p-card w-full flex flex-col lg:flex-row gap-4 md:gap-5 justify-center bg-white p-5 text-xs">
          <div className="flex flex-row w-full gap-4">
            <div className="flex-[2] min-w-0 max-w-full flex flex-col">
              <OverviewPnLChart
                refreshCount={refreshCount}
                filtersLoaded={filtersLoaded}
                localKey={savedKey}
              />
            </div>
            <div className="flex-[1] min-w-[350px] max-w-[900px] flex flex-col">
              <div className="relative flex flex-col bg-white dark:bg-gray-900 rounded-sm p-4 ring-1 ring-indigo-100 dark:ring-gray-700 shadow-md min-w-0 max-w-full transition-all duration-300">
                <InsetSpinner loading={fetchingChartData} />
                <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center gap-2 text-base text-sm">
                  Installs by project,channel,country
                  <Tooltip text="Shows installs by Project,Channel,Country.">
                    <i className="pi pi-info-circle text-gray-400" />
                  </Tooltip>
                </div>
                <ReactECharts
                  option={sunburstOption}
                  style={{ width: '100%', height: 430 }}
                  notMerge={true}
                  lazyUpdate={true}
                  theme={undefined}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="p-card-body p-card w-full flex bg-white p-5 rounded-sm gap-4 md:gap-5 justify-center mt-4">
          <OverviewActivityChart
            refreshCount={refreshCount}
            filtersLoaded={filtersLoaded}
            localKey={savedKey}
          />
          <CohortMetricChart
            refreshCount={refreshCount}
            filtersLoaded={filtersLoaded}
            localKey={savedKey}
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

export default Overview;
