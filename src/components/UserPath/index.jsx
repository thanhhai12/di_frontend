import { useState, useEffect, useRef } from 'react';
import ErrorMessage from '../ErrorMessage';
import { Button } from "primereact/button";
import './user-path.css'
import UserPathSelector from './UserPathSelector';
import InsetSpinner from '../InsetSpinner'
import { useSelector, useDispatch } from "react-redux";
import Plot from "react-plotly.js";
import UserPathEventSelector from './EventSelector';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { Tooltip } from 'primereact/tooltip';
import { Badge } from 'primereact/badge';
import { ProgressBar } from 'primereact/progressbar';
import { InputNumber } from 'primereact/inputnumber';
import TimelineSelector from './TimelineSelector';
import { useNavigate } from 'react-router-dom';


const saveHasCompare = "userPath__HasCompare"
const saveFilterKeyPrimary = {
  filterValue: "userPath__PrimaryCohortFilterVal",
  filterId: "userPath__PrimaryCohortFilterId"
}
const saveFilterKeyComparative = {
  filterValue: "userPath__SecondaryCohortFilterVal",
  filterId: "userPath__SecondaryCohortFilterId"
}
const saveEventsKey = "userPath__savedEvents"
const saveCustomEventsKey = "userPath__savedCEvents"
const saveTimelineKey = "userPath__savedTimeline"
const saveChartData = "userPath__ChartData"


function UserPath() {
  const navigate = useNavigate();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();
  const [filters, setFilters] = useState({});
  const [fetchingFilters, setFetchingFilters] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const savedChartData = JSON.parse(
    localStorage.getItem(saveChartData)
  );
  const [chartDataWithTimePrimary, setChartDataWithTimePrimary] = useState(savedChartData?.WithTimePrimary);
  const [chartDataWithTimeComparative, setChartDataWithTimeComparative] = useState(savedChartData?.WithTimeComparative);

  const [chartDataPrimary, setChartDataPrimary] = useState(savedChartData?.Primary);
  const [chartDataComparative, setChartDataComparative] = useState(savedChartData?.Comparative);


  const [refreshCount, setRefreshCount] = useState(0);
  const isFirstRun = useRef(true);

  const [filtersLoaded, setFiltersLoaded] = useState(false);
  const [filterPanelLoadCount, setFilterPanelLoadCount] = useState(0);

  const [topActionCount, setTopActionCount] = useState(3); // Số lượng event hiển thị mỗi phút

  const chartDataPrimaryByMin = (chartDataWithTimePrimary || []).reduce((o, item) => {
    const mins = item.floor_mins;
    if (!o[mins]) {
      o[mins] = [item];
    } else {
      o[mins] = o[mins].concat(item);
      o[mins] = o[mins].sort((a, b) => b.user_rate - a.user_rate)
    }
    return o;
  }, {});
  const chartDataComparativeByMin = (chartDataWithTimeComparative || []).reduce((o, item) => {
    const mins = item.floor_mins;
    if (!o[mins]) {
      o[mins] = [item];
    } else {
      o[mins] = o[mins].concat(item);
      o[mins] = o[mins].sort((a, b) => b.user_rate - a.user_rate)
    }
    return o;
  }, {});

  const allEventNames = Array.from(new Set([
    ...Object.values(chartDataPrimaryByMin).flat().map(e => e.event_name),
    ...Object.values(chartDataComparativeByMin).flat().map(e => e.event_name)
  ]))
    .filter(Boolean);
  const highlightOptions = allEventNames.map(ev => ({ label: ev, value: ev }));

  const [highlightedEvents, setHighlightedEvents] = useState([]);
  const [highlightDropdownOpen, setHighlightDropdownOpen] = useState(false);
  const [highlightSearch, setHighlightSearch] = useState("");
  const highlightFilteredOptions = highlightOptions.filter(opt =>
    opt.label.toLowerCase().includes(highlightSearch.toLowerCase())
  );
  const highlightAllChecked = highlightedEvents.length === highlightOptions.length && highlightOptions.length > 0;
  const highlightIndeterminate = highlightedEvents.length > 0 && highlightedEvents.length < highlightOptions.length;
  const handleHighlightAll = () => {
    if (highlightAllChecked) setHighlightedEvents([]);
    else setHighlightedEvents(highlightOptions.map(opt => opt.value));
  };
  const handleHighlightChange = (val) => {
    if (highlightedEvents.includes(val)) {
      setHighlightedEvents(highlightedEvents.filter(e => e !== val));
    } else {
      setHighlightedEvents([...highlightedEvents, val]);
    }
  };
  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest('.custom-highlight-dropdown')) setHighlightDropdownOpen(false);
    };
    if (highlightDropdownOpen) document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [highlightDropdownOpen]);

  const MAX_VISIBLE_VALUES = 30;

  const sortEventsByPrimaryData = (data, primaryData) => {
    if (!primaryData || !data) return data;

    // Create index map for primary event names
    const primaryEventOrder = {};
    primaryData.forEach((item, index) => {
      if (item.event_name) {
        primaryEventOrder[item.event_name] = index || 0;
      }
    });

    // Sort data array based on event_name ordering
    return data.sort((a, b) => {
      const indexA = primaryEventOrder[a.event_name] ?? Number.MAX_SAFE_INTEGER;
      const indexB = primaryEventOrder[b.event_name] ?? Number.MAX_SAFE_INTEGER;
      return indexA - indexB;
    });
  };
  const processChartData = (data, primaryData) => {
    if (!data || data.length === 0) return { x: [], y: [] };

    if (primaryData) {
      data = sortEventsByPrimaryData(data, primaryData);
    }
    if (data.length <= MAX_VISIBLE_VALUES) {
      return {
        x: data.map(item => item.event_name),
        y: data.map(item => item.user_rate)
      };
    }

    // Split data into visible and hidden parts
    const visibleData = data.slice(0, MAX_VISIBLE_VALUES - 1);
    const hiddenData = data.slice(MAX_VISIBLE_VALUES - 1);

    // Calculate average for hidden data
    const hiddenAverage = hiddenData.reduce((sum, item) => sum + item.user_rate, 0) / hiddenData.length;

    return {
      x: [...visibleData.map(item => item.event_name), '...'],
      y: [...visibleData.map(item => item.user_rate), hiddenAverage]
    };
  };

  const primaryData = processChartData(chartDataPrimary);
  const comparativeData = processChartData(chartDataComparative, chartDataPrimary);

  const trace1 = {
    x: primaryData.x,
    y: primaryData.y,
    name: "Primary Cohort",
    type: 'scatter',
    mode: 'lines+markers',
    line: {
      width: 3,
      color: '#3B82F6',
      shape: 'spline',
    },
    marker: {
      size: 8,
      color: '#3B82F6',
      line: {
        width: 2,
        color: '#FFFFFF'
      }
    },
    fill: 'tonexty',
    fillcolor: 'rgba(59, 130, 246, 0.1)',
    hovertemplate:
      '<b>%{x}</b><br>' +
      'Rate: <b>%{y:.2%}</b><br>' +
      'Cohort: Primary<br>' +
      '<extra></extra>'
  };

  const trace2 = {
    x: comparativeData.x,
    y: comparativeData.y,
    name: "Comparative Cohort",
    type: 'scatter',
    mode: 'lines+markers',
    line: {
      width: 3,
      color: '#EF4444',
      shape: 'spline',
    },
    marker: {
      size: 8,
      color: '#EF4444',
      line: {
        width: 2,
        color: '#FFFFFF'
      }
    },
    fill: 'tonexty',
    fillcolor: 'rgba(239, 68, 68, 0.1)',
    hovertemplate:
      '<b>%{x}</b><br>' +
      'Rate: <b>%{y:.2%}</b><br>' +
      'Cohort: Comparative<br>' +
      '<extra></extra>'
  };

  const plotLayout = {
    margin: { l: 40, r: 40, t: 20, b: 100 },
    hovermode: "x unified",
    hoverlabel: {
      bgcolor: '#FFFFFF',
      font: {
        family: 'Inter, sans-serif',
        size: 13
      },
      bordercolor: '#E5E7EB'
    },
    xaxis: {
      // title: {
      //   text: 'Events',
      //   font: {
      //     size: 14,
      //     family: 'Inter, sans-serif',
      //     color: '#4B5563'
      //   }
      // },
      tickangle: -45,
      tickfont: {
        family: 'Inter, sans-serif',
        size: 12,
        color: '#6B7280'
      },
      gridcolor: '#E5E7EB',
      zerolinecolor: '#E5E7EB'
    },
    yaxis: {
      title: {
        text: 'User Rate',
        font: {
          size: 14,
          family: 'Inter, sans-serif',
          color: '#4B5563'
        }
      },
      tickformat: '.0%',
      tickfont: {
        family: 'Inter, sans-serif',
        size: 12,
        color: '#6B7280'
      },
      gridcolor: '#E5E7EB',
      zerolinecolor: '#E5E7EB'
    },
    legend: {
      orientation: 'h',
      yanchor: 'top',
      y: 1.02,
      xanchor: 'right',
      x: 1,
      font: {
        family: 'Inter, sans-serif',
        size: 12,
        color: '#4B5563'
      }
    },
    plot_bgcolor: '#FFFFFF',
    paper_bgcolor: '#FFFFFF',
    showlegend: true,
    annotations: [{
      text: 'Hover over points to see detailed information',
      showarrow: false,
      xref: 'paper',
      yref: 'paper',
      x: 0,
      y: 1.05,
      font: {
        family: 'Inter, sans-serif',
        size: 12,
        color: '#6B7280'
      }
    }]
  };

  const plotConfig = {
    displaylogo: false,
    responsive: true,
    modeBarButtonsToRemove: ['lasso2d', 'select2d', 'zoom2d', 'pan2d', 'autoScale2d', 'zoomIn2d', 'zoomOut2d', 'toggleHover', 'toggleSpikelines'],
    displayModeBar: true,
    modeBarButtonsToAdd: [
      {
        name: 'Download Plot',
        click: function (gd) {
          Plotly.downloadImage(gd, {
            format: 'png',
            filename: 'ftue-analysis',
            height: 800,
            width: 1200,
            scale: 2
          });
        }
      }
    ]
  };

  const currentAdditionalCohort = JSON.parse(localStorage.getItem(saveHasCompare))
  const [additionalCohort, setAdditionalCohort] = useState(currentAdditionalCohort);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const settingLs = [
      saveFilterKeyPrimary.filterValue,
      saveFilterKeyPrimary.filterId,
      saveFilterKeyComparative.filterValue,
      saveFilterKeyComparative.filterId,
      saveEventsKey,
      saveTimelineKey,
      saveHasCompare,
      saveCustomEventsKey,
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
          if (settingKey == saveHasCompare) {
            setAdditionalCohort(JSON.parse(settingVal))
          }
        } else {
          localStorage.removeItem(settingKey)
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

  useEffect(() => {
    const fetchFilterValues = async () => {
      try {
        if (!selectedGame) return
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/filters/general-filter-with-custom-events`
        url_builder += `?project_id=${selectedGame?.id}`;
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
        setError(error);
        console.error(error);
      }
    };
    // on Game change
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id) {
        fetchFilterValues();
      }
      if (prevGameIdRef.current) {
        const settingLs = [
          saveFilterKeyPrimary.filterValue,
          saveFilterKeyPrimary.filterId,
          saveFilterKeyComparative.filterValue,
          saveFilterKeyComparative.filterId,
          saveEventsKey,
          saveTimelineKey,
          saveHasCompare,
          saveCustomEventsKey,
          saveChartData,
        ]
        for (const settingKey of settingLs) {
          localStorage.removeItem(settingKey)
        }
        setAdditionalCohort(false)
        setChartDataWithTimePrimary(null)
        setChartDataWithTimeComparative(null)
        setChartDataPrimary(null)
        setChartDataComparative(null)
        setFilterPanelLoadCount(filterPanelLoadCount + 1)
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [selectedGame]);

  const getFilterValuesPrimary = () => {
    const savedValues = JSON.parse(
      localStorage.getItem(saveFilterKeyPrimary.filterValue)
    );
    const filterId = JSON.parse(
      localStorage.getItem(saveFilterKeyPrimary.filterId)
    );
    return [getFilterValues(savedValues), filterId, setChartDataWithTimePrimary, setChartDataPrimary]
  }
  const getFilterValuesComparative = () => {
    const savedValues = JSON.parse(
      localStorage.getItem(saveFilterKeyComparative.filterValue)
    );
    const filterId = JSON.parse(
      localStorage.getItem(saveFilterKeyComparative.filterId)
    );
    return [getFilterValues(savedValues), filterId, setChartDataWithTimeComparative, setChartDataComparative]
  }
  const getFilterValues = (savedValues) => {
    const formatLocalDate = (date) => {
      const d = new Date(date);
      return d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
    };

    const savedEvents = JSON.parse(localStorage.getItem(saveEventsKey));
    const savedCustomEvents = JSON.parse(localStorage.getItem(saveCustomEventsKey));
    const saveTimeline = JSON.parse(localStorage.getItem(saveTimelineKey));
    const values = {
      ab_test: savedValues?.experiment,
      project: selectedGame.id,

      start_date: formatLocalDate(savedValues?.startDate || new Date()),
      end_date: formatLocalDate(savedValues?.endDate || new Date()),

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

      event: (savedEvents || []).join(","),
      custom_event: (savedCustomEvents || []).join(","),
      minute_group_by: saveTimeline?.minuteGroupBy || 1,
      time_limit: saveTimeline?.timeLimit ? saveTimeline.timeLimit * 3600 : 3600
    };
    return values;
  };

  useEffect(() => {
    const fetchUserPathChart = async (getFilters, isSetLoading = true) => {
      try {
        if (!selectedGame) return
        setLoading(true)
        const [payload, filterId, setTimeChart, setClassicChart] = getFilters();
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/user-path/chart?`
        if (filterId) {
          url_builder += `filter_id=${filterId}`;
        }
        if (true) {
          url_builder += `&refresh=true`;
        }
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          const data = await response.json();
          setTimeChart(data.chart_data.funnel_with_time);
          setClassicChart(data.chart_data.classic_funnel)

          const savedChartData = JSON.parse(
            localStorage.getItem(saveChartData)
          );
          localStorage.setItem(saveChartData, JSON.stringify({
            ...savedChartData,
            WithTimePrimary: data.chart_data.funnel_with_time,
            Primary: data.chart_data.classic_funnel
          }));
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        setError(error);
        console.error(error);
      } finally {
        if (isSetLoading) {
          setLoading(false)
        }
      }
    };

    if (filtersLoaded) {
      if (additionalCohort) {
        fetchUserPathChart(getFilterValuesPrimary, false);
        fetchUserPathChart(getFilterValuesComparative);
      } else {
        setChartDataWithTimeComparative(null)
        setChartDataComparative(null)
        fetchUserPathChart(getFilterValuesPrimary);
      }
    }
  }, [refreshCount]);

  const test = () => {
    console.log("heree");

  }

  const addComparativeCohort = () => {
    setAdditionalCohort(true)
    localStorage.setItem(saveHasCompare, JSON.stringify(true))
    localStorage.setItem(saveFilterKeyComparative.filterValue, localStorage.getItem(saveFilterKeyPrimary.filterValue))
    const params = new URLSearchParams(window.location.search);
    params.set(saveHasCompare, JSON.stringify(true));
    navigate(`${window.location.pathname}?${params.toString()}`);
  }
  const removeComparativeCohort = () => {
    setAdditionalCohort(false);
    localStorage.setItem(saveHasCompare, JSON.stringify(false));
    const params = new URLSearchParams(window.location.search);
    params.set(saveHasCompare, JSON.stringify(false));
    navigate(`${window.location.pathname}?${params.toString()}`);
  }

  const renderHeader = () => (
    <div className="flex justify-between items-center mb-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">User Path Analysis</h1>
        <p className="text-gray-600">Analyze user behavior and conversion paths across different cohorts</p>
      </div>
    </div>
  );

  const renderCohortSection = () => (
    <Card className="mb-6 shadow-2">
      <div className="flex w-full gap-4 h-[150px]">
        <div className="w-1/2">
          <div className="flex items-center gap-2 mb-3">
            <i className="pi pi-users text-blue-500"></i>
            <h2 className="text-xl font-semibold text-gray-800">Primary path</h2>
          </div>
          <UserPathSelector
            saveFilterKey={saveFilterKeyPrimary}
            filters={filters}
            fetchingFilters={fetchingFilters}
            filterPanelLoadCount={filterPanelLoadCount}
          />
        </div>

        <Divider layout="vertical" />

        <div className="w-1/2">
          <div className="flex items-center gap-2 mb-3 relative">
            <i className="pi pi-chart-line text-red-500"></i>
            <h2 className="text-xl font-semibold text-gray-800">Comparative path</h2>
            {additionalCohort && (
              <div style={{ position: 'relative', width: 0, height: 0 }}>
                <Button
                  icon="pi pi-times"
                  className="p-button-rounded p-button-text p-button-danger"
                  style={{
                    position: 'absolute',
                    right: '-40px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                  }}
                  onClick={removeComparativeCohort}
                  tooltip="Remove Comparative path"
                  tooltipOptions={{ position: 'top' }}
                />
              </div>
            )}
          </div>
          {additionalCohort ? (
            <UserPathSelector
              isSecondary
              saveFilterKey={saveFilterKeyComparative}
              filters={filters}
              fetchingFilters={fetchingFilters}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <i className="pi pi-plus-circle text-4xl text-gray-400 mb-3"></i>
              <Button
                label="Add Comparative Cohort"
                icon="pi pi-plus"
                onClick={addComparativeCohort}
                className="p-button-outlined"
              />
              <p className="text-gray-500 mt-2 text-sm">Compare with another cohort to analyze differences</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );


  const renderEventSelector = () => (
    <Card className="mb-6 shadow-2">
      <div className="flex items-center gap-2 mb-4">
        <i className="pi pi-list text-purple-500"></i>
        <h2 className="text-xl font-semibold text-gray-800">Event Selection</h2>
        <Tooltip target=".event-info" content="Select events to analyze in the user path" />
        <i className="pi pi-info-circle event-info text-gray-400 cursor-help"></i>
      </div>
      <UserPathEventSelector
        filters={{
          firebase: filters.event_metric,
          custom: filters.custom_metric
        }}
        fetchingFilters={fetchingFilters}
        saveEventsKey={saveEventsKey}
        treeMode={true}
      />
    </Card>
  );

  const renderFTUEAnalysis = () => (
    <Card className="relative mb-6 shadow-2">
      <InsetSpinner loading={loading} />
      <div className="flex items-center gap-2 mb-4">
        <i className="pi pi-chart-bar text-green-500"></i>
        <h2 className="text-xl font-semibold text-gray-800">FTUE Analysis</h2>
        <Badge value="Interactive" severity="success" className="ml-2" />
      </div>
      <div className="p-1">
        <Plot
          data={[trace1, trace2]}
          layout={plotLayout}
          responsive={true}
          config={plotConfig}
          className="w-full"
          style={{ minHeight: 400 }}
        />
      </div>
    </Card>
  );

  const renderTimelineAnalysis = () => (
    <Card className="relative mb-6 shadow-2">
      <InsetSpinner loading={loading} />
      <div className="flex flex-col gap-2 md:gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-4">
          <i className="pi pi-clock text-orange-500"></i>
          <h2 className="text-xl font-semibold text-gray-800">Timeline Analysis</h2>
          <Badge value="Detailed" severity="warning" className="ml-2" />
          <div className="flex flex-col sm:flex-row gap-2 md:gap-4 w-full md:w-auto mt-2 md:mt-0 ml-0 md:ml-5">
            <div className="flex items-center gap-1 w-full sm:w-auto">
              <TimelineSelector
                saveKey={saveTimelineKey}
              />
              <span className="text-gray-700 text-sm whitespace-nowrap ml-3">Top Action:</span>
              <InputNumber
                min={1}
                max={30}
                value={topActionCount}
                onValueChange={e => {
                  const val = e.value || 1;
                  if (val > 30) {
                    alert('Chỉ có thể chọn tối đa 30. Giá trị bạn chọn đang vượt quá phạm vi!');
                    setTopActionCount(30);
                  } else {
                    setTopActionCount(val);
                  }
                }}
                showButtons
                buttonLayout="horizontal"
                incrementButtonIcon="pi pi-chevron-up"
                decrementButtonIcon="pi pi-chevron-down"
                style={{ width: 48, background: 'none', border: '1px solid #e5e7eb', borderRadius: 4, fontSize: 13, padding: 0 }}
                inputStyle={{ textAlign: 'center', background: 'none', border: 'none', fontSize: 15, padding: 0, width: 30 }}
                incrementButtonClassName="p-0 bg-transparent border-0 shadow-none text-black custom-inputnumber-no-bg inputnumber-icon-medium"
                decrementButtonClassName="p-0 bg-transparent border-0 shadow-none text-black custom-inputnumber-no-bg inputnumber-icon-medium"
                className="custom-inputnumber-no-bg"
              />
            </div>
            <div className="flex items-center gap-1 w-full sm:w-auto ml-10">
              <span className='mr-3'>|</span>
              <span className="text-gray-700 text-sm whitespace-nowrap">Highlight:</span>
              <div className="relative sm:w-56 md:w-72">
                <button
                  type="button"
                  className={`w-full flex items-center justify-between border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition shadow-sm ${highlightDropdownOpen ? 'ring-2 ring-blue-400' : ''}`}
                  onClick={() => setHighlightDropdownOpen(v => !v)}
                  style={{ boxShadow: '0 1px 4px 0 rgba(0,0,0,0.04)' }}
                >
                  <div className="flex flex-wrap gap-1 items-center min-h-[22px]">
                    {highlightedEvents.length === 0 ? (
                      <span className="text-gray-400 text-sm">Select events</span>
                    ) : (
                      highlightedEvents.slice(0, 2).map(ev => (
                        <span key={ev} className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-medium truncate max-w-[100px]">{ev}</span>
                      ))
                    )}
                    {highlightedEvents.length > 2 && (
                      <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-xs font-medium">+{highlightedEvents.length - 2}</span>
                    )}
                  </div>
                  <svg className="w-4 h-4 ml-2 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                </button>
                {highlightDropdownOpen && (
                  <div className="custom-highlight-dropdown absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg max-h-80 overflow-y-auto animate-fade-in shadow-lg" style={{ minWidth: 200 }}>
                    <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 sticky top-0 bg-white z-10">
                      <input
                        type="checkbox"
                        checked={highlightAllChecked}
                        ref={el => { if (el) el.indeterminate = highlightIndeterminate; }}
                        onChange={handleHighlightAll}
                        className="accent-blue-500 w-4 h-4 cursor-pointer border-gray-300 rounded focus:ring-1 focus:ring-blue-400"
                        style={{ margin: 0 }}
                        aria-label="Select all"
                      />
                      <input
                        type="text"
                        className="flex-1 border border-gray-200 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 bg-gray-50"
                        placeholder="Search events"
                        value={highlightSearch}
                        onChange={e => setHighlightSearch(e.target.value)}
                        autoFocus
                        style={{ minWidth: 0 }}
                      />
                      <button className="ml-1 text-gray-400 hover:text-blue-500 p-1 rounded focus:outline-none focus:bg-gray-100" onClick={() => setHighlightDropdownOpen(false)} aria-label="Close">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {highlightFilteredOptions.length === 0 && (
                        <div className="px-4 py-2 text-gray-400 text-sm">No events found</div>
                      )}
                      {highlightFilteredOptions.map(opt => (
                        <label
                          key={opt.value}
                          className={`flex items-center px-4 py-2 cursor-pointer hover:bg-blue-50 transition ${highlightedEvents.includes(opt.value) ? 'bg-blue-50' : ''}`}
                          style={{ userSelect: 'none', fontSize: 14 }}
                        >
                          <input
                            type="checkbox"
                            checked={highlightedEvents.includes(opt.value)}
                            onChange={() => handleHighlightChange(opt.value)}
                            className="accent-blue-500 w-4 h-4 mr-2 border-gray-300 rounded focus:ring-1 focus:ring-blue-400"
                            style={{ margin: 0 }}
                          />
                          <span className="truncate text-gray-700 text-sm ml-2">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className='w-full flex justify-between'>
          <div></div>
          <span className='text-xl font-bold text-blue-600'>
            <i className="pi pi-chart-bar text-blue-500 mr-3"></i>
            Primary Cohort
          </span>
          {chartDataWithTimeComparative &&
            <>
              <span className='text-xl font-bold text-red-600'>
                <i className="pi pi-chart-line text-red-500 mr-3"></i>
                Comparative Cohort
              </span>
            </>
          }
          <div></div>
        </div>

        <div className="p-0 flex justify-center">
          <div className="flex flex-row gap-4 items-stretch justify-center">
            {/* Primary Cohort Column (Left) */}
            <div className="flex flex-col items-end pr-0 md:pr-2">
              {Object.keys(chartDataPrimaryByMin).map((mins, i) => (
                <div key={mins} className="flex flex-col items-end mb-2">
                  {/* Event + Active User (Primary) */}
                  <div className="relative flex flex-row items-center mb-1">
                    <div className="flex items-center bg-white rounded-lg px-4 py-1 ring-1 ring-blue-200 shadow-sm text-blue-700 font-medium gap-2">
                      <span className="font-semibold text-blue-600">Active:</span>
                      <span>{chartDataPrimaryByMin[mins][0].active_users}</span>
                      <span className="text-xs text-blue-400">
                        ({(chartDataPrimaryByMin[mins][0].pct_active_users * 100).toFixed(2)}%)
                      </span>
                    </div>
                    {/* <div className='absolute right-[-125px] bg-white z-2 shadow rounded p-1'>
                      {i}min
                    </div> */}
                  </div>
                  {[...Array(topActionCount)]
                    .map((event, idx) => (
                      <div
                        key={idx}
                        className={`h-[50px] relative flex flex-col md:flex-row justify-end items-center hover:bg-gray-50 rounded-lg w-full transition ${highlightedEvents.includes(chartDataPrimaryByMin[mins][idx]?.event_name) ? 'ring-2 ring-yellow-400 bg-yellow-50' : ''}`}
                      >
                        {chartDataPrimaryByMin[mins][idx] &&
                          <>
                            <div
                              className="min-w-[280px] mr-0 md:mr-6 flex-0 relative overflow-hidden flex items-center"
                              style={{ marginRight: 'auto', zIndex: 2, fontFamily: 'monospace', fontWeight: 500, color: '#374151', fontSize: 15 }}
                            >
                              <span className="truncate">{chartDataPrimaryByMin[mins][idx]?.event_name}</span>
                              <span className="ml-2 px-2 py-0.5 rounded bg-gray-200 text-gray-600 text-xs font-semibold shadow-sm">
                                {chartDataPrimaryByMin[mins][idx]?.user_triggered} users
                              </span>
                            </div>
                            <div className="flex justify-end items-center w-full gap-0 pointer-events-none mt-1 md:mt-0" style={{ zIndex: 1 }}>
                              <div className="w-[120px] md:w-[300px] flex justify-end items-center pr-0 md:pr-4 pointer-events-auto">
                                <div className="relative h-[18px] bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg shadow-inner" style={{ width: `${(chartDataPrimaryByMin[mins][idx]?.user_rate * 100).toFixed(2)}%`, minWidth: 8 }}>
                                  <div className="absolute left-[100%] ml-2 text-xs font-semibold text-blue-700 drop-shadow">
                                    {(chartDataPrimaryByMin[mins][idx]?.user_rate * 100).toFixed(2)}%
                                  </div>
                                </div>
                              </div>
                            </div>
                          </>
                        }
                      </div>
                    ))}
                </div>
              ))}
            </div>
            {/* Timeline (Center) */}
            <div className="w-full md:w-1/11 flex flex-col items-center gap-2 relative min-w-[60px] md:min-w-[80px]">
              {/* Solid vertical line */}
              <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1.5, background: '#4DA8DA', zIndex: 0, transform: 'translateX(-50%)' }}></div>
              {Object.keys(chartDataPrimaryByMin).map((mins, i) => (
                <div key={mins} className="z-1" style={{ height: `${50 * topActionCount + 36}px` }}>
                  <span className="block text-center px-1 py-1 rounded bg-gray-100 text-gray-700 border border-gray-200 shadow-sm text-xs md:text-base"
                    style={{ minWidth: 40, background: '#fff', position: 'relative', zIndex: 2 }}>
                    {chartDataPrimaryByMin[mins][0].floor_mins}min
                  </span>
                </div>
              ))}
            </div>
            {/* Comparative Cohort Column (Right) */}
            {chartDataWithTimeComparative && (
              <div className="w-full flex flex-col items-start pl-2">
                {Object.keys(chartDataComparativeByMin).map((mins, i) => (
                  <div key={mins} className="w-full flex flex-col items-start mb-2">
                    {/* Event + Active User (Comparative) */}
                    <div className="flex flex-row items-center mb-1">
                      <div className="flex items-center bg-white rounded-lg px-4 py-1 ring-1 ring-red-200 shadow-sm text-red-700 font-medium gap-2">
                        <span className="font-semibold text-red-600">Active:</span>
                        <span>{chartDataComparativeByMin[mins][0].active_users}</span>
                        <span className="text-xs text-red-400">
                          ({(chartDataComparativeByMin[mins][0].pct_active_users * 100).toFixed(2)}%)
                        </span>
                      </div>
                    </div>
                    {[...Array(topActionCount)]
                      .map((event, idx) => (
                        <div
                          key={idx}
                          className={`h-[50px] flex justify-start items-center hover:bg-gray-50 rounded-lg transition ${highlightedEvents.includes(chartDataComparativeByMin[mins][idx]?.event_name) ? 'ring-2 ring-yellow-400 bg-yellow-50' : ''}`}
                        >
                          {chartDataComparativeByMin[mins][idx] &&
                            <>
                              <div className="flex justify-start gap-0 pointer-events-none mt-1 md:mt-0" style={{ zIndex: 1 }}>
                                <div className="w-[300px] flex justify-start items-center pl-0 md:pl-4 pointer-events-auto">
                                  <div className="relative h-[18px] bg-gradient-to-l from-red-400 to-red-600 rounded-lg shadow-inner" style={{ width: `${(chartDataComparativeByMin[mins][idx]?.user_rate * 100).toFixed(2)}%`, minWidth: 8 }}>
                                    <div className="absolute right-[103%] ml-2 text-xs font-semibold text-red-700 drop-shadow">
                                      {(chartDataComparativeByMin[mins][idx]?.user_rate * 100).toFixed(2)}%
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div
                                className="min-w-[250px] ml-6 flex-0 overflow-hidden flex items-center"
                                style={{ zIndex: 2, fontFamily: 'monospace', fontWeight: 500, color: '#374151', fontSize: 15 }}
                              >
                                <span className="truncate">{chartDataComparativeByMin[mins][idx]?.event_name}</span>
                                <span className="ml-2 px-2 py-0.5 rounded bg-gray-200 text-gray-600 text-xs font-semibold shadow-sm">
                                  {chartDataComparativeByMin[mins][idx]?.user_triggered} users
                                </span>
                              </div>
                            </>
                          }
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="relative p-6">
      {renderHeader()}
      {renderCohortSection()}
      {renderEventSelector()}
      <div className="flex justify-end gap-3 mb-4">
        <Button
          icon="pi pi-refresh"
          label="Refresh"
          onClick={() => setRefreshCount(refreshCount + 1)}
          className="p-button-outlined p-button-sm"
        />
        <Button
          icon="pi pi-download"
          label="Export Report"
          className="p-button-primary p-button-sm"
          onClick={() => {
            // Add export functionality here
          }}
        />
      </div>
      {renderFTUEAnalysis()}
      {renderTimelineAnalysis()}
      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default UserPath;