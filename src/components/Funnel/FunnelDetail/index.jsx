// FunnelChartPage.jsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import FunnelFilterPanel from './FunnelFilterPanel';
import { useSelector } from "react-redux";
import InsetSpinner from '../../InsetSpinner';
import ErrorMessage from '../../ErrorMessage';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { ColumnGroup } from 'primereact/columngroup';
import { Row } from 'primereact/row';
import { useNavigate, useParams } from 'react-router-dom';
import './funnel-detail.css';
import ComparativeFilterSelector from '../../Common/ComparativeFilterSelector';
import { Dialog } from 'primereact/dialog';

const savedKey = { filterValue: "funnel__FilterValues", chartData: "funnel__ChartData" };
const conditionOptions = [
  { label: 'exacly matches', value: 'em' }, { label: 'begins with', value: 'bw' },
  { label: 'ends with', value: 'ew' }, { label: 'contains', value: 'c' },
  { label: 'does not exacly match', value: 'nem' }, { label: 'does not begin with', value: 'nbw' },
  { label: 'does not ends with', value: 'new' }, { label: 'does not contain', value: 'nc' },
  { label: '=', value: '=' }, { label: '<', value: '<' }, { label: '>', value: '>' },
  { label: '>=', value: '>=' }, { label: '<=', value: '<=' }, { label: 'is one of', value: 'ioo' },
];

export default function FunnelChart() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [chartData, setChartData] = useState(null);
  const [comparativeChartData, setComparativeChartData] = useState(null);

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  const [ticketDetail, setTicketDetail] = useState({});
  const ticketFilters = ticketDetail.filters || {};
  const [ticketNewData, setTicketNewData] = useState({});
  const hasUpdates = Object.keys(ticketNewData).length > 0;
  const [fetchingTicket, setFetchingTicket] = useState(false);

  const [openEdit, setOpenEdit] = useState(false);

  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/exploration/funnel-chart/${id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
<<<<<<< HEAD
        setChartData(data.primary_funnel_chart_data);
        setComparativeChartData(data.comparative_funnel_chart_data);
      } else setError(data);
=======
        // Normalize null/undefined to [] so UI can detect empty-state safely
        setChartData(Array.isArray(data.primary_funnel_chart_data) ? data.primary_funnel_chart_data : []);
        setComparativeChartData(Array.isArray(data.comparative_funnel_chart_data) ? data.comparative_funnel_chart_data : [])
      } else {
        setError(data);
      }
>>>>>>> 8cbcc057307f272aa18861f223563a387e7bb226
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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        if (data.filters?.event) fetchChartData();
      } else setError(data);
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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: ticketDetail.name,
          project_id: ticketDetail.project.id,
          filters: { report_type: "funnel", ...ticketNewData }
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setTicketDetail(data);
        setTicketNewData({});
        if (data.filters?.event) fetchChartData();
      } else setError(data);
    } catch (error) {
      setError(error);
      console.error("Error fetching projects:", error);
    } finally {
      setFetchingTicket(false);
    }
  };
  useEffect(() => { if (refreshCount > 0) updateTicket(); else fetchTicketDetail(); }, [refreshCount]);

  // ===== Combined line chart with per-step User/Churn blocks =====
  const buildCombinedOption = useCallback((primaryRaw = [], compRaw = []) => {
    const categories  = (primaryRaw.length ? primaryRaw : compRaw).map(it => it.event_name);
    const primaryRate = primaryRaw.map(it => Number((it.user_rate ?? 0) * 100));
    const compRate    = compRaw.map(it => Number((it.user_rate ?? 0) * 100));
    const overlap     = compRate.length ? primaryRate.map((v, i) => Math.min(v ?? 0, compRate[i] ?? v ?? 0)) : [];

    // data cho 2 custom-series (nền mỗi step)
    const leftBlocks  = primaryRate.map((r, i) => ({ value: [i, r] }));
    const rightBlocks = primaryRate.map((r, i) => ({ value: [i, r, primaryRate[i + 1] ?? r] }));

    const COLOR_LEFT  = 'rgba(255,255,255,0.95)'; // user rate
    const COLOR_RIGHT = 'rgba(238,243,250,0.95)'; // churn
    const GRID = { left: 28, right: 28, top: 64, bottom: 32 };

    // helper: rút gọn tên event để tránh quá dài
    const clip = (s, n = 18) => (s?.length > n ? s.slice(0, n - 1) + '…' : s || '');

    return {
      backgroundColor: "#fff",
      grid: GRID,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "line", snap: true },
        valueFormatter: v => `${v}%`,
        confine: true,
        formatter: (params) => {
          const idx   = params[0]?.dataIndex ?? 0;
          const ur    = primaryRate[idx] ?? 0;
          const next  = primaryRate[idx + 1] ?? ur;
          const churn = ur - next; // dương = giảm
          const head  = categories[idx] ? `<div style="margin-bottom:6px;font-weight:600">${clip(categories[idx], 32)}</div>` : '';
          const lines = params.filter(p => p.seriesType === 'line')
            .map(p => `<div><span style="display:inline-block;width:10px;height:10px;background:${p.color};margin-right:6px;border-radius:2px"></span>${p.seriesName}: <b>${p.value}%</b></div>`).join('');
          return `${head}${lines}${primaryRate.length ? `<div style="margin-top:6px;color:#6b7280">Churn → next: <b>${Math.abs(churn).toFixed(2)}%</b> ${churn>=0?'↓':'↑'}</div>`:''}`;
        }
      },

      // Hai trục X: dưới (vẽ chart), trên (header Step N + event)
      xAxis: [
        {
          type: "category",
          data: categories,
          boundaryGap: false,                      // bắt đầu đúng biên trái mỗi step
          axisTick: { show: false, alignWithLabel: true },
          axisLine: { lineStyle: { color: "#C3CCE2" } },
          axisLabel: { color: "#4B5563", interval: 0 }, // hiển thị đủ label đáy (nếu cần)
          splitLine: { show: true, lineStyle: { color: "#D6DEEF" } }, // vạch dọc mỗi step
        },
        {
          type: "category",
          data: categories.map((name, i) => `Step ${i + 1}\n${clip(name)}`),
          position: "top",
          boundaryGap: false,
          axisTick: { show: false },
          axisLine: { show: false },
          axisLabel: {
            color: "#374151",
            lineHeight: 16,
            margin: 8,
            interval: 0,          // <-- ép hiện MỌI step
            hideOverlap: false,   // <-- không tự ẩn
          },
          splitLine: { show: false },
        }
      ],

      yAxis: {
        type: "value",
        min: 0, max: 100,
        boundaryGap: [0, 0],
        axisLabel: { formatter: val => `${val}%`, color: "#4B5563" },
        axisLine: { show: false },
        splitLine: { show: true, lineStyle: { color: "#EDF2FA" } },
      },

      legend: {
        bottom: 0, left: GRID.left, itemWidth: 18, itemHeight: 10,
        textStyle: { color: "#111827" },
        data: [...(primaryRate.length ? ["Primary"] : []), ...(compRate.length ? ["Comparative"] : [])],
      },

      series: [
        // NỀN STEP (trên overlap, dưới lines)
        {
          name: 'User rate (step-left)',
          type: 'custom',
          silent: true,
          z: 2,
          xAxisIndex: 0,
          yAxisIndex: 0,
          data: leftBlocks,
          renderItem: (params, api) => {
            const i = api.value(0), rate = api.value(1);
            const xL = api.coord([i, 0])[0], xMid = api.coord([i + 0.5, 0])[0];
            const y0 = api.coord([0, 0])[1], yTop = api.coord([0, rate])[1];
            return { type: 'rect', shape: { x: xL, y: Math.min(yTop, y0), width: xMid - xL, height: Math.abs(y0 - yTop) }, style: { fill: COLOR_LEFT } };
          }
        },
        {
          name: 'Churn (step-right)',
          type: 'custom',
          silent: true,
          z: 2,
          xAxisIndex: 0,
          yAxisIndex: 0,
          data: rightBlocks,
          renderItem: (params, api) => {
            const i = api.value(0), rateL = api.value(1), rateR = api.value(2);
            const xMid = api.coord([i + 0.5, 0])[0], xR = api.coord([i + 1, 0])[0];
            const y0 = api.coord([0, 0])[1], yLT = api.coord([0, rateL])[1], yRT = api.coord([0, rateR])[1];
            return { type: 'polygon', shape: { points: [[xMid, y0], [xMid, yLT], [xR, yRT], [xR, y0]] }, style: { fill: COLOR_RIGHT } };
          }
        },

        // Overlap tím (dưới block để nền rõ)
        ...(overlap.length ? [{
          name: "Overlap", type: "line", data: overlap, smooth: false, symbol: "none",
          lineStyle: { width: 0 }, areaStyle: { opacity: 0.22 }, color: "rgba(128, 90, 213, 0.65)",
          z: 1, xAxisIndex: 0, connectNulls: true,
        }] : []),

        // Lines
        { name: "Primary", type: "line", data: primaryRate, smooth: false, symbol: "circle", symbolSize: 4,
          showSymbol: true, hoverAnimation: false, lineStyle: { width: 3, cap: 'butt', join: 'miter' },
          areaStyle: { opacity: 0.06 }, color: "#1A73E8", z: 4, xAxisIndex: 0, connectNulls: true },
        ...(compRate.length ? [{
          name: "Comparative", type: "line", data: compRate, smooth: false, symbol: "circle", symbolSize: 4,
          showSymbol: true, hoverAnimation: false, lineStyle: { width: 3, cap: 'butt', join: 'miter' },
          areaStyle: { opacity: 0.05 }, color: "#EA4335", z: 3, xAxisIndex: 0, connectNulls: true
        }] : []),
      ],
    };
  }, []);

  const combinedOption = useMemo(() => buildCombinedOption(chartData || [], comparativeChartData || []), [chartData, comparativeChartData, buildCombinedOption]);

  const bottomTableData = useMemo(() => (chartData || []).map((item, idx) => ({
    ...item, user_count_compare: (comparativeChartData || [])[idx]?.user_count,
    user_rate_compare: (comparativeChartData || [])[idx]?.user_rate
  })), [chartData, comparativeChartData]);

  const updateTicketData = (data) => setTicketNewData(prev => ({ ...prev, ...data }));
  const onEditSteps = () => setOpenEdit(true);
  const onCloseEdit = () => setOpenEdit(false);

  return (
    <div className="">
      {/* Header */}
      <div className='flex items-center gap-4 mb-4'>
        <Button icon="pi pi-arrow-left" label='Back' outlined onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)} />
        <div className='font-bold text-sm'>{ticketDetail.name}</div>
      </div>

      {/* Comparative filter strip */}
      <ComparativeFilterSelector ticketDetail={ticketDetail} ticketNewData={ticketNewData} callbackUpdate={updateTicketData} />

      {/* Toolbar */}
      <div className='flex justify-end items-center mt-3 mb-2 gap-2'>
        <Button label="Edit steps" icon="pi pi-pencil" outlined onClick={onEditSteps} />
        <Button label="Apply" severity={hasUpdates ? 'danger' : ''} icon="pi pi-refresh" onClick={() => setRefreshCount(prev => prev + 1)} />
      </div>

<<<<<<< HEAD
      {/* Chart */}
      <div className="w-full shadow-2xl rounded-3xl p-6 bg-white/90 border border-gray-100 transition-all duration-300 hover:shadow-2xl relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <InsetSpinner loading={fetchingChartData} />
=======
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
          {(() => {
            const hasEvent = !!(ticketFilters.event && String(ticketFilters.event).trim());
            const isEmptyAfterFetch = !fetchingChartData && hasEvent && ((chartData?.length ?? 0) === 0);
            const noEventSelected = !hasEvent;
            if (noEventSelected) {
              return "Select at least one event to view the funnel chart.";
            }
            if (isEmptyAfterFetch) {
              return (
                <div className='w-full flex items-center justify-center'>
                  <div className='text-center text-gray-500'>
                    <div className='font-semibold text-base'>No data returned</div>
                    <div className='text-sm'>Try adjusting your filters or time range.</div>
                  </div>
                </div>
              );
            }
            return null;
          })() ||
            <>
              <div className="rounded-2xl bg-white/90 shadow-lg border border-gray-100 p-4 md:p-8 flex items-center justify-center transition-all duration-300 hover:shadow-2xl">
                <ReactECharts
                  option={chartDataFinal}
                  style={{ height: '70vh', width: comparativeChartData?.length ? "50%" : '100%' }}
                />
                {comparativeChartData?.length ?
                  <ReactECharts
                    option={chartDataComparativeFinal}
                    style={{ height: '70vh', width: '50%' }}
                  /> : null
                }

              </div>

              <div className="funnel-table flex rounded-xl shadow max-w-screen overflow-x-auto justify-center bg-white mt-5">
                {bottomTableData?.length > 0 ? (
                  <DataTable
                    value={bottomTableData}
                    size="small"
                    className='w-full'
                    headerColumnGroup={
                      comparativeChartData?.length > 0 ?
                        <ColumnGroup>
                          <Row>
                            <Column
                              header="Name"
                              rowSpan={2}
                            />
                            <Column header="Primary" colSpan={2}
                            />
                            <Column header="Comparative" colSpan={2}
                            />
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
                      body={(rowData) => {
                        return (
                          <span className='flex justify-center'>
                            {rowData.event_name}
                          </span>
                        )
                      }}
                    />
                    <Column field="user_count" header="User Count" sortable
                      body={(rowData) => {
                        return (
                          <span className='flex justify-center'>
                            {rowData.user_count}
                          </span>
                        )
                      }}
                    />
                    <Column field="user_rate" header="User Rate" sortable
                      body={(rowData) => {
                        return (
                          <span className='flex justify-center'>
                            {(rowData.user_rate * 100).toFixed(2)}%
                          </span>
                        )
                      }}
                    />
                    <Column field="user_count_compare"
                      body={(rowData) => {
                        return (
                          <span className='flex justify-center'>
                            {rowData.user_count_compare}
                          </span>
                        )
                      }}
                    />
                    <Column field="user_rate_compare"
                      body={(rowData) => {
                        if (!rowData.user_rate_compare) return null
                        return (
                          <span className='flex justify-center'>
                            {(rowData.user_rate_compare * 100).toFixed(2)}%
                          </span>
                        )
                      }}
                    />
                  </DataTable>
                ) : (
                  <div className='w-full py-6 text-center text-gray-500'>No data to display</div>
                )}
              </div>

            </>
          }

          <div>

          </div>
>>>>>>> 8cbcc057307f272aa18861f223563a387e7bb226
        </div>
        {(chartData || []).length === 0
          ? "Select at least one event to view the funnel chart."
          : <ReactECharts option={combinedOption} style={{ height: '70vh', width: '100%' }} />}
      </div>

      {/* Table */}
      {(chartData || []).length > 0 && (
        <div className="funnel-table flex rounded-xl shadow max-w-screen overflow-x-auto justify-center bg-white mt-5">
          <DataTable value={bottomTableData} size="small" className='w-full'
            headerColumnGroup={
              comparativeChartData?.length > 0 ? (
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
              ) : null
            }>
            <Column field="event_name" header="Event Name" body={(rowData) => <span className='flex justify-center'>{rowData.event_name}</span>} />
            <Column field="user_count" header="User Count" sortable body={(rowData) => <span className='flex justify-center'>{rowData.user_count}</span>} />
            <Column field="user_rate" header="User Rate" sortable body={(rowData) => <span className='flex justify-center'>{(rowData.user_rate * 100).toFixed(2)}%</span>} />
            <Column field="user_count_compare" body={(rowData) => <span className='flex justify-center'>{rowData.user_count_compare}</span>} />
            <Column field="user_rate_compare" body={(rowData) => rowData.user_rate_compare ? <span className='flex justify-center'>{(rowData.user_rate_compare * 100).toFixed(2)}%</span> : null} />
          </DataTable>
        </div>
      )}

      {/* Edit dialog */}
      <Dialog header="Edit steps" visible={openEdit} style={{ width: '70vw', maxWidth: 1000 }} modal draggable={false} onHide={onCloseEdit}>
        <FunnelFilterPanel filters={filters} localKey={savedKey} ticketDetail={ticketDetail} callbackUpdate={(data) => { updateTicketData(data); }} />
        <div className="flex justify-end gap-2 mt-3">
          <Button label="Close" outlined onClick={onCloseEdit} />
          <Button label="Apply" icon="pi pi-check" onClick={() => { onCloseEdit(); setRefreshCount(prev => prev + 1); }} />
        </div>
      </Dialog>

      <ErrorMessage message={error} onClose={() => setError(null)} duration={10000} />
    </div>
  );
}
