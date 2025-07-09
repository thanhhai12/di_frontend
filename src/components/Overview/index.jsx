import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { useState, useEffect, useMemo } from "react";
import Plot from "react-plotly.js";
import { Checkbox } from "primereact/checkbox";
import InsetSpinner from "../InsetSpinner";
import OverviewFilterPanel from "./OverviewFilterPanel";
import ErrorMessage from '../ErrorMessage';
import MyFilterBoard from "../MyFilterBoard";
import { FaCalendarAlt, FaFilter } from "react-icons/fa";
import { MdOutlineSegment } from "react-icons/md";
import { group } from "d3";

function Overview() {
  const savedKey = {
    filterValue: "overview__FilterValues",
    filterId: "overview__FilterId",
    chartData: "overview__ChartData",
  }

  const savedChartData = JSON.parse(
    localStorage.getItem(savedKey.chartData)
  );
  const [chartData, setChartData] = useState(savedChartData);
  const [firstLoad, setFirstLoad] = useState(true);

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
  }, []);
  const savedValues = JSON.parse(
    localStorage.getItem(savedKey.filterValue)
  );
  const selectedGroupBy = savedValues?.groupBy || "app_full_name";

  function getDefaultDateRange() {
    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() - 1); // hôm qua
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
    return { start, end };
  }
  const getFilterValues = () => {
    const formatLocalDate = (date) => {
      const d = new Date(date);
      return d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
    };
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

    // if (firstLoad && chartData) {
    //   setFirstLoad(false);
    // } else {
    //   fetchChartData();
    // }
    fetchChartData();
  }, [refreshCount]);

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

  const chartDataGroupBy = useMemo(() => {
    const chart = chartData?.active_users_and_installs || [];
    const groupedData = {};
    chart.forEach(item => {
      if (!groupedData[item[selectedGroupBy]]) {
        groupedData[item[selectedGroupBy]] = [item];
      } else {
        groupedData[item[selectedGroupBy]].push(item);
      }
    })
    return groupedData;
  }, [chartData, selectedGroupBy]);

  const calculateByDateChartData = (valueField) => {
    return {
      data: Object.keys(chartDataGroupBy).map(key => {
        const x = chartDataGroupBy[key].map((item) => item["date"]);
        const y = chartDataGroupBy[key].map((item) => item[valueField])
        return {
          x,
          y,
          name: key == baseline ? "Baseline" : `${key}`,
          type: "scatter",
          mode: "lines+markers",
          marker: { size: 7, symbol: key == baseline ? "diamond" : "circle" },
          line: {
            dash: "solid", 
            width: 2,
            shape: "spline",
            color: key === baseline ? "#6366f1" : undefined,
          },
          hovertemplate: `<b>%{text}</b><br>Date: %{x}<br>Value: %{y:.3f}<extra></extra>`,
          text: x.map(() => (key === baseline ? "Baseline" : `${key}`)),
        };
      }),
      layout: layout,
    };
  };

  // Use enhanced chart data
  const installsChartData = calculateByDateChartData("installs")
  const activeUsersChartData = calculateByDateChartData("active_users")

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
    advancedKeys.forEach(key => {
      const val = saved[key];
      if (Array.isArray(val) && val.length > 0) count++;
      else if (val && !Array.isArray(val)) count++;
    });
    return count;
  };
  const appliedAdvancedFilterCount = getAppliedAdvancedFilterCount();

  const annotations = chartData?.annotations || [];

  return (
    <div>

      {/* Controls */}
      <div className="mt-3 sm:mt-4">
        <div className="flex flex-col md:flex-row mb-2 md:mb-3 items-center w-full relative gap-2 md:gap-0">
          {/* Date range filter và Source filter */}
          <OverviewFilterPanel
            onClose={handleOnFilterBoardClose}
            localKey={savedKey}
            chartData={chartData}
            appliedAdvancedFilterCount={appliedAdvancedFilterCount}
            projectList={chartData?.project_list || []}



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
      <div className="mt-4 sm:mt-6">
        <div className="w-full flex flex-col lg:flex-row gap-4 md:gap-5 justify-center">
          <div className="w-full lg:w-1/2 flex flex-col">
            <div className="relative flex flex-col bg-white dark:bg-gray-800 rounded-xl p-2 sm:p-4 ring-2 ring-indigo-100 dark:ring-gray-700 shadow min-w-0 max-w-full">
              <InsetSpinner loading={fetchingChartData} />
              <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center gap-2 text-base sm:text-lg">
                Active users by date
                <Tooltip text="Shows active users change by days.">
                  <i className="pi pi-info-circle text-gray-400" />
                </Tooltip>
              </div>
              <Plot
                data={activeUsersChartData.data}
                layout={{
                  ...activeUsersChartData.layout,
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
                className="w-full h-[420px]"
                config={{ displaylogo: false, responsive: true }}
              />
            </div>
          </div>
          <div className="w-full lg:w-1/2 flex flex-col">
            <div className="relative flex flex-col bg-white dark:bg-gray-800 rounded-xl p-2 sm:p-4 ring-2 ring-indigo-100 dark:ring-gray-700 shadow min-w-0 max-w-full">
              <InsetSpinner loading={fetchingChartData} />
              <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center gap-2 text-base sm:text-lg">
                Installs by date
                <Tooltip text="Shows number of installs by date.">
                  <i className="pi pi-info-circle text-gray-400" />
                </Tooltip>
              </div>
              <Plot
                data={installsChartData.data}
                layout={{
                  ...installsChartData.layout,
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
                className="w-full h-[420px]"
                config={{ displaylogo: false, responsive: true }}
              />
            </div>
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
