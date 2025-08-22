// FunnelChartPage.jsx
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import FunnelFilterPanel from './FunnelFilterPanel';
import { useSelector, useDispatch } from "react-redux";
import InsetSpinner from '../../InsetSpinner';
import ErrorMessage from '../../ErrorMessage';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { ColumnGroup } from 'primereact/columngroup';
import { Row } from 'primereact/row';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { useNavigate, useParams } from 'react-router-dom';
import './funnel-detail.css'
import ComparativeFilterSelector from '../../Common/ComparativeFilterSelector';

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
  { label: 'is one of', value: 'ioo' }, // value is multiple selection
];

export default function FunnelChart() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [chartData, setChartData] = useState(null);
  const [comparativeChartData, setComparativeChartData] = useState(null);

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters

  const [ticketDetail, setTicketDetail] = useState({})
  const ticketFilters = ticketDetail.filters || {}
  const [ticketNewData, setTicketNewData] = useState({})
  const hasUpdates = Object.keys(ticketNewData).length > 0
  const [fetchingTicket, setFetchingTicket] = useState(false)

  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/funnel-chart/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setChartData(data.primary_funnel_chart_data);
        setComparativeChartData(data.comparative_funnel_chart_data)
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
  const fetchTicketDetail = async () => {
    try {
      setFetchingTicket(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/reports/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        if (data.filters?.event) {
          fetchChartData()
        }
      } else {
        setError(data);
      }
    } catch (error) {
      setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingTicket(false);
    }
  };
  const updateTicket = async () => {
    try {
      setFetchingTicket(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/reports/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: ticketDetail.name,
          project_id: ticketDetail.project.id,
          filters: {
            report_type: "funnel",
            ...ticketNewData
          }
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        setTicketNewData({})
        if (data.filters?.event) {
          fetchChartData()
        }
      } else {
        setError(data);
      }
    } catch (error) {
      setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingTicket(false);
    }
  };
  useEffect(() => {
    if (refreshCount > 0) {
      updateTicket()
    } else {
      fetchTicketDetail()
    }
  }, [refreshCount]);

  // ===== NEW: build combined line chart option (UI only; data giữ nguyên) =====
  const buildCombinedOption = useCallback((primaryRaw = [], compRaw = []) => {
    // labels theo event_name
    const categories = (primaryRaw.length ? primaryRaw : compRaw).map(it => it.event_name);

    // Primary: dùng user_rate (%), fallback theo user_count nếu cần
    const primaryRate = primaryRaw.map(it => Number((it.user_rate ?? 0) * 100));
    const compRate = compRaw.map(it => Number((it.user_rate ?? 0) * 100));

    // Vùng overlap = min của 2 đường (nếu có comparative)
    const overlap = compRate.length
      ? primaryRate.map((v, i) => Math.min(v ?? 0, compRate[i] ?? v ?? 0))
      : [];

    // Tạo nền step xen kẽ
    const markAreas = [];
    for (let i = 0; i < categories.length; i++) {
      if (i % 2 === 1) markAreas.push([{ xAxis: i - 0.5 }, { xAxis: i + 0.5 }]);
    }

    return {
      backgroundColor: "#fff",
      grid: { left: 24, right: 24, top: 16, bottom: 24 },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "line" },
        valueFormatter: v => `${v}%`,
      },
      xAxis: {
        type: "category",
        data: categories,
        axisLabel: { color: "#5F6368" },
        axisLine: { lineStyle: { color: "#E0E3EB" } },
        axisTick: { show: false },
        boundaryGap: true,
      },
      yAxis: {
        type: "value",
        min: 0, max: 100,
        axisLabel: { formatter: val => `${val}%`, color: "#5F6368" },
        splitLine: { lineStyle: { color: "#EEF2F7" } },
      },
      // nền step xen kẽ
      markArea: {
        silent: true,
        itemStyle: { color: "#F6F8FC" },
        data: markAreas,
        z: -1,
      },
      legend: {
        bottom: 0,
        left: 24,
        itemWidth: 18,
        itemHeight: 10,
        textStyle: { color: "#202124" },
        data: [
          ...(primaryRate.length ? ["Primary"] : []),
          ...(compRate.length ? ["Comparative"] : []),
        ],
      },
      series: [
        // vùng overlap tím (chỉ hiển thị khi có comparative)
        ...(overlap.length ? [{
          name: "Overlap",
          type: "line",
          data: overlap,
          smooth: true,
          symbol: "none",
          areaStyle: { opacity: 0.35 },
          lineStyle: { width: 0 },
          color: "rgba(128, 90, 213, 0.6)",
          z: 1,
        }] : []),

        // Primary (xanh)
        {
          name: "Primary",
          type: "line",
          data: primaryRate,
          smooth: true,
          symbol: "circle",
          symbolSize: 6,
          lineStyle: { width: 2 },
          areaStyle: { opacity: 0.08 },
          color: "#006effff",
          z: 3,
        },

        // Comparative (đỏ)
        ...(compRate.length ? [{
          name: "Comparative",
          type: "line",
          data: compRate,
          smooth: true,
          symbol: "circle",
          symbolSize: 6,
          lineStyle: { width: 2 },
          areaStyle: { opacity: 0.06 },
          color: "#fa1500ff",
          z: 2,
        }] : []),
      ],
    };
  }, []);

  // Option cuối cùng cho chart (kết hợp primary + comparative)
  const combinedOption = useMemo(() => {
    return buildCombinedOption(chartData || [], comparativeChartData || []);
  }, [chartData, comparativeChartData, buildCombinedOption]);

  const bottomTableData = useMemo(() => {
    return (chartData || []).map((item, idx) => ({
      ...item,
      user_count_compare: (comparativeChartData || [])[idx]?.user_count,
      user_rate_compare: (comparativeChartData || [])[idx]?.user_rate
    }))
  }, [chartData, comparativeChartData])

  const updateTicketData = (data) => {
    setTicketNewData({
      ...ticketNewData,
      ...data
    })
  }

  return (
    <div className="">
      <div className='flex items-center gap-4 mb-4'>
        <Button
          icon="pi pi-arrow-left"
          label='Back'
          outlined
          onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)}
        />
        <div className='font-bold text-sm'>
          {ticketDetail.name}
        </div>
      </div>

      <ComparativeFilterSelector
        ticketDetail={ticketDetail}
        ticketNewData={ticketNewData}
        callbackUpdate={updateTicketData}
      />

      <div className='flex justify-end mt-2 mb-2'>
        <div className='bg-white rounded-xl'>
          <Button
            label="Apply"
            severity={hasUpdates ? 'danger' : ''}
            icon="pi pi-refresh"
            onClick={() => setRefreshCount(refreshCount + 1)}
          />
        </div>
      </div>

      <div className="flex gap-4 w-full shadow-2xl rounded-3xl p-6 transition-all duration-300">
        <div className='relative w-[35%]'>
          {/* <InsetSpinner loading={fetchingTicket} />  */}
          <FunnelFilterPanel
            filters={filters}
            localKey={savedKey}
            ticketDetail={ticketDetail}
            callbackUpdate={updateTicketData}
          />
        </div>

        <div className="hidden md:block border-l border-gray-200 mx-4"></div>

        <div className="flex-1 flex flex-col relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <InsetSpinner loading={fetchingChartData} />
          </div>

          {(chartData || []).length === 0
            ? "Select at least one event to view the funnel chart."
            : (
              <>
                <div className="rounded-2xl bg-white/90 shadow-lg border border-gray-100 p-4 md:p-8 transition-all duration-300 hover:shadow-2xl">
                  <ReactECharts
                    option={combinedOption}
                    style={{ height: '70vh', width: '100%' }}
                  />
                </div>

                <div className="funnel-table flex rounded-xl shadow max-w-screen overflow-x-auto justify-center bg-white mt-5">
                  <DataTable
                    value={bottomTableData}
                    size="small"
                    className='w-full'
                    headerColumnGroup={
                      comparativeChartData?.length > 0 ?
                        <ColumnGroup>
                          <Row>
                            <Column header="Name" rowSpan={2} />
                            <Column header="Primary" colSpan={2} />
                            <Column header="Comparative" colSpan={2} />
                          </Row>
                          <Row>
                            <Column header="User Count" />
                            <Column header="User Rate" />
                            <Column header="User Count" />
                            <Column header="User Rate" />
                          </Row>
                        </ColumnGroup>
                        : null
                    }
                  >
                    <Column field="event_name" header="Event Name"
                      body={(rowData) => <span className='flex justify-center'>{rowData.event_name}</span>}
                    />
                    <Column field="user_count" header="User Count" sortable
                      body={(rowData) => <span className='flex justify-center'>{rowData.user_count}</span>}
                    />
                    <Column field="user_rate" header="User Rate" sortable
                      body={(rowData) =>
                        <span className='flex justify-center'>{(rowData.user_rate * 100).toFixed(2)}%</span>}
                    />
                    <Column field="user_count_compare"
                      body={(rowData) => <span className='flex justify-center'>{rowData.user_count_compare}</span>}
                    />
                    <Column field="user_rate_compare"
                      body={(rowData) => {
                        if (!rowData.user_rate_compare) return null
                        return <span className='flex justify-center'>
                          {(rowData.user_rate_compare * 100).toFixed(2)}%
                        </span>
                      }}
                    />
                  </DataTable>
                </div>
              </>
            )
          }

          <div></div>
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
