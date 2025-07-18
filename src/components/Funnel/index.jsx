// FunnelChartPage.jsx
import { useState, useEffect, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import FunnelFilterPanel from './FunnelFilterPanel';
import { useSelector, useDispatch } from "react-redux";
import InsetSpinner from '../InsetSpinner';
import ErrorMessage from '../ErrorMessage';
import MyFilterBoard from '../MyFilterBoard';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

const savedKey = {
  filterValue: "funnel__FilterValues",
  chartData: "funnel__ChartData",
}
const conditionOptions = [
  { label: 'exacly matches', value: 'em' },
  { label: 'begins with', value: 'bw' },
  { label: 'ends with', value: 'ew' },
  { label: 'contains', value: 'c' },
  { label: 'does not exacly match', value: 'nem' },
  { label: 'does not begin with', value: 'nbw' },
  { label: 'does not ends with', value: 'new' },
  { label: 'does not contain', value: 'nc' },
  { label: '=', value: '=' },
  { label: '<', value: '<' },
  { label: '>', value: '>' },
  { label: '>=', value: '>=' },
  { label: '<=', value: '<=' },
];

function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1); // hôm qua
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
  return { start, end };
}
const formatLocalDate = (date) => {
  const d = new Date(date);
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
};

export default function FunnelChart() {
  const savedChartData = JSON.parse(
    localStorage.getItem(savedKey.chartData)
  );
  const [chartData, setChartData] = useState(savedChartData || []);
  const [filtersLoaded, setFiltersLoaded] = useState(false);
  const [filterPanelLoadCount, setFilterPanelLoadCount] = useState(0);

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [openFilterBoard, setOpenFilterBoard] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [filters, setFilters] = useState({});

  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const settingLs = [
      savedKey.filterValue,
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
    setFilterPanelLoadCount(filterPanelLoadCount + 1)
  }, []);

  const savedValues = JSON.parse(
    localStorage.getItem(savedKey.filterValue)
  );

  const getFilterValues = () => {
    const defaultRange = getDefaultDateRange();
    const eventParams = []
    const steps = (savedValues?.steps || [])
    for (let index = 0; index < steps.length; index++) {
      const step = steps[index];
      for (const eventParam of step.params) {
        const encodedParam = `${index + 1}:${eventParam.paramName}:${eventParam.condition}:${eventParam.value}`
        eventParams.push(encodedParam)
      }
    }
    const values = {
      project: selectedGame?.id,
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),
      date_diff: (savedValues?.dateDiff || []).join(","),
      session: (savedValues?.session || []).join(","),
      ab_test: savedValues?.experiment,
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

      event: steps.map(item => (item.eventName)).join(","),
      event_param: eventParams.join(","),
      funnel_type: savedValues?.funnelType || "direct"
    };
    return values;
  };

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setFetchingChartData(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/funnel/chart`;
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

    if (filtersLoaded && selectedGame) {
      fetchChartData();
    }
  }, [refreshCount]);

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
        console.error("Error fetching projects:", error);
      }
    };

    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id) {
        fetchFilterValues();
        if (prevGameIdRef.current) {
          localStorage.removeItem(savedKey.filterValue)
          setFilterPanelLoadCount(filterPanelLoadCount + 1)
          setChartData({})
          localStorage.removeItem(savedKey.chartData)
        }
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [selectedGame]);

  const chartDataFinal = useMemo(() => {
    const chartData2 = chartData?.funnel_chart_data || []
    const labels = chartData2.map(item => (item.event_name))
    const savedSteps = savedValues?.steps || []
    const data = chartData2.map((item, itemIndex) => ({
      value: item.user_count,
      name: item.event_name,
      rate: item.user_rate,
      eventParams: savedSteps[itemIndex]?.params || []
    }))
    return {
      tooltip: {
        trigger: 'item',
        formatter: function (params) {
          return `${params.name}<br/>` +
            `User rate: ${(params.data.rate * 100).toFixed(2)}%<br/>`
        }
      },
      legend: {
        data: labels
      },
      series: [
        {
          type: 'funnel',
          left: '10%',
          top: 60,
          bottom: 20,
          width: '80%',
          sort: 'descending',
          gap: 6,
          label: {
            show: true,
            position: 'inside',
            fontSize: 14,
            color: '#fff',
            formatter: function (params) {
              return `${params.name}: ${params.value}\n\n` +
                `User rate: ${(params.data.rate * 100).toFixed(2)}%\n\n` +
                params.data.eventParams.map(ep => {
                  if (!ep.paramName || !ep.value) return '';
                  return `${ep.paramName} ${conditionOptions.find(opt => opt.value === ep.condition)?.label || ''
                    } ${ep.value}`
                }).join('\n');
            },
          },
          itemStyle: {
            borderRadius: 8,
            borderColor: '#fff',
            borderWidth: 2,
            shadowColor: 'rgba(0, 0, 0, 0.1)',
            shadowBlur: 5,
          },
          emphasis: {
            label: {
              fontSize: 16,
              fontWeight: 'bold',
            },
          },
          data: data,
        },
      ],
    }
  }, [chartData])

  const handleFilterPanelCallback = (e) => {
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
  console.log(chartData);


  return (
    <div className="bg-gradient-to-br from-gray-50 to-blue-50 flex justify-center py-10 px-2">
      <div className="flex gap-4 w-full shadow-2xl rounded-3xl p-6 transition-all duration-300">
        <div className="flex-shrink-0 w-[630px]">
          <div className="rounded-2xl bg-white/90 shadow-lg border border-gray-100 p-6 transition-all duration-300 hover:shadow-2xl">
            <FunnelFilterPanel
              filters={filters}
              filtersLoaded={filterPanelLoadCount}
              localKey={savedKey}
              callback={handleFilterPanelCallback}
            />
          </div>
        </div>

        <div className="hidden md:block border-l border-gray-200 mx-4"></div>

        <div className="flex-1 flex flex-col relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <InsetSpinner loading={fetchingChartData} />
          </div>
          <div className="rounded-2xl bg-white/90 shadow-lg border border-gray-100 p-4 md:p-8 flex items-center justify-center transition-all duration-300 hover:shadow-2xl">

            {chartDataFinal?.series[0].data.length == 0 ?
              (
                <div className='font-bold text-xl'>Empty
                </div>
              ) : null}
            <ReactECharts
              option={chartDataFinal}
              style={{ height: '70vh', width: '100%' }}
            />
          </div>

          <div className="flex rounded-xl shadow max-w-screen overflow-x-auto justify-center bg-white mt-5">
            <DataTable
              value={chartData.funnel_chart_data}
              size="small"
              className='w-full'
            >
              <Column field="event_name" header="Event Name" />
              <Column field="user_count" header="User Count" sortable />
              <Column field="user_rate" header="User Rate" sortable
                body={(rowData) => {
                  return (
                    <span>
                      {(rowData.user_rate * 100).toFixed(2)}%
                    </span>
                  )
                }}
              />
              <Column field="user_count" header="Percentage" sortable
                body={(rowData) => {
                  const total = chartData?.funnel_chart_data[0]?.user_count || 0
                  const now = rowData.user_count
                  return (
                    <span>
                      {(now / total * 100).toFixed(2)}%
                    </span>
                  )
                }}
              />
            </DataTable>
          </div>
          <div>

          </div>
        </div>
      </div>
      {openFilterBoard &&
        <MyFilterBoard
          filters={filters}
          fetchingFilters={fetchingFilters}
          localKey={savedKey}
          keepFilterKeys={["steps", "funnelType"]}
          onClose={handleFilterPanelCallback}
        />
      }
      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}
