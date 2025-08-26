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
import { SingleSelectPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";


const savedKey = { filterValue: "funnel__FilterValues", chartData: "funnel__ChartData" };

/* ===== Helpers ===== */
const OMIT_KEYS = new Set([
  'id', 'pk', 'project', 'user',
  'created_at', 'updated_at', 'createdAt', 'updatedAt',
  '__typename'
]);
function deepOmit(obj) {
  if (Array.isArray(obj)) return obj.map(deepOmit);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj)) {
      if (OMIT_KEYS.has(k)) continue;
      const v = obj[k];
      out[k] = (v && typeof v === 'object') ? deepOmit(v) : v;
    }
    return out;
  }
  return obj;
}

// Parse step/params giống Panel (filters.event + filters.event_param)
function parseStepsFromFilters(ticketDetail, ticketNewData) {
  const src = {
    ...(ticketDetail?.filters || {}),
    ...(ticketNewData || {}),
    ...(ticketNewData?.filters || {}),
  };
  const evStr = String(src.event || '').trim();
  const epStr = String(src.event_param || '').trim();

  const evIds = evStr.split(',').map(s => s.trim()).filter(Boolean);
  const steps = evIds.map((id) => ({ eventId: id, params: [] }));

  if (epStr) {
    epStr.split(';').map(s => s.trim()).filter(Boolean).forEach(seg => {
      const parts = seg.split(':'); // "i:param:cond:value"
      const i1 = parseInt(parts[0], 10);
      if (!Number.isFinite(i1)) return;
      const idx = i1 - 1;
      const pName = parts[1] ?? '';
      const cond  = parts[2] ?? '=';
      const val   = parts.slice(3).join(':'); // value có thể chứa ':'
      if (!steps[idx]) steps[idx] = { eventId: evIds[idx] || '', params: [] };
      steps[idx].params.push({ key: pName, operator: cond, value: val });
    });
  }
  return steps;
}

export default function FunnelChart() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [chartData, setChartData] = useState(null);
  const [comparativeChartData, setComparativeChartData] = useState(null);

  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const filters = useSelector((s) => s.filter.filters) || {};

  const [ticketDetail, setTicketDetail] = useState({});
  const [ticketNewData, setTicketNewData] = useState({});
  const hasUpdates = Object.keys(ticketNewData).length > 0;
  const [fetchingTicket, setFetchingTicket] = useState(false);

  // ====== Fetch ======
  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const base_url = window.env.API_URL;
      const token = localStorage.getItem("userToken");
      const res = await fetch(`${base_url}/api/exploration/funnel-chart/${id}`, {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setChartData(data.primary_funnel_chart_data);
        setComparativeChartData(data.comparative_funnel_chart_data);
      } else setError(data);
    } catch (e) { setError(e); } finally { setFetchingChartData(false); }
  };

  const fetchTicketDetail = async () => {
    try {
      setFetchingTicket(true);
      const base_url = window.env.API_URL;
      const token = localStorage.getItem("userToken");
      const res = await fetch(`${base_url}/api/exploration/reports/${id}`, {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setTicketDetail(data);
        if (data.filters?.event) fetchChartData();
      } else setError(data);
    } catch (e) { setError(e); } finally { setFetchingTicket(false); }
  };

  const updateTicket = async () => {
    try {
      setFetchingTicket(true);
      const base_url = window.env.API_URL;
      const token = localStorage.getItem("userToken");

      const mergedRaw = {
        ...(ticketDetail?.filters || {}),
        report_type: "funnel",
        ...(ticketNewData || {}),
      };

      if (!mergedRaw.event && ticketDetail?.filters?.event) {
        mergedRaw.event = ticketDetail.filters.event;
      }
      if (!mergedRaw.event_param && ticketDetail?.filters?.event_param) {
        mergedRaw.event_param = ticketDetail.filters.event_param;
      }

      const mergedFilters = deepOmit(mergedRaw);

      const body = {
        name: ticketDetail.name,
        project_id: ticketDetail?.project?.id,
        filters: mergedFilters
      };

      const res = await fetch(`${base_url}/api/exploration/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        setTicketDetail(data);
        setTicketNewData({});
        if (data.filters?.event) fetchChartData();
      } else {
        setError(data);
      }
    } catch (e) {
      setError(e);
    } finally {
      setFetchingTicket(false);
    }
  };

  useEffect(() => { if (refreshCount > 0) updateTicket(); else fetchTicketDetail(); }, [refreshCount]);

  // Steps meta (đúng nguồn panel)
  const stepsMeta = useMemo(() => parseStepsFromFilters(ticketDetail, ticketNewData),
    [ticketDetail, ticketNewData]);

  // ====== Chart option ======
  const buildCombinedOption = useCallback((primaryRaw = [], compRaw = [], stepsMetaArg = []) => {
    // Auto sizing theo số step
    const calcBoxWidth = (n) => n >= 14 ? 64 : n >= 12 ? 72 : n >= 10 ? 80 : n >= 8 ? 96 : 110;
    const calcMaxChars = (n) => n >= 14 ? 9  : n >= 12 ? 11 : n >= 10 ? 13 : n >= 8 ? 15 : 18;

    const truncate = (s = "", max = 18) => {
      const str = String(s);
      return str.length > max ? str.slice(0, max).trimEnd() + "…" : str;
    };

    const base = (primaryRaw.length ? primaryRaw : compRaw);
    const categories = base.map(it => it.event_name);

    const labelMeta = categories.map((_, i) => ({
      event_name: base[i]?.event_name || '',
      params: stepsMetaArg[i]?.params || [],
    }));

    const primaryRate = primaryRaw.map(it => Number((it.user_rate ?? 0) * 100));
    const compRate    = compRaw.map(it => Number((it.user_rate ?? 0) * 100));
    const overlap     = compRate.length ? primaryRate.map((v, i) => Math.min(v ?? 0, compRate[i] ?? v ?? 0)) : [];

    const N = categories.length;
    const boxWidth = calcBoxWidth(N);
    const maxChars = calcMaxChars(N);

    // Label 2 dòng; dòng 2 gộp name (ellipsis) + hint, có spacer
    const xTop = labelMeta.map((m, i) => {
      const pCount = m.params.length;
      const hint = pCount > 0 ? `+${pCount} parameter${pCount === 1 ? '' : 's'}` : '';
      const shortName = truncate(m.event_name, maxChars);
      return `Step ${i + 1}\n{name|${shortName}}{sp| }{hint|${hint}}`;
    });

    const leftBlocks  = primaryRate.map((r, i) => ({ value: [i, r] }));
    const rightBlocks = primaryRate.map((r, i) => ({ value: [i, r, primaryRate[i + 1] ?? r] }));

    // Chứa label trong chart + chừa top cho 2 dòng label
    const GRID = { left: 28, right: 28, top: 90, bottom: 32, containLabel: true };
    const COLOR_LEFT  = 'rgba(255,255,255,0.95)';
    const COLOR_RIGHT = 'rgba(238,243,250,0.95)';

    return {
      backgroundColor: "#fff",
      grid: GRID,
      dataZoom: [
        { type: 'inside', xAxisIndex: [0, 1], zoomOnMouseWheel: true, moveOnMouseWheel: true, moveOnMouseMove: true, minSpan: 0, minValueSpan: 0 },
        { type: 'slider', xAxisIndex: [0, 1], height: 12, bottom: 6, showDataShadow: false, minSpan: 0, minValueSpan: 0 }
      ],
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "line", snap: true },
        valueFormatter: v => `${v}%`,
        confine: true,
        formatter: (params) => {
          const idx   = params[0]?.dataIndex ?? 0;
          const meta  = labelMeta[idx] || {};
          const lines = params.filter(p => p.seriesType === 'line')
            .map(p => `<div><span style="display:inline-block;width:10px;height:10px;background:${p.color};margin-right:6px;border-radius:2px"></span>${p.seriesName}: <b>${p.value}%</b></div>`)
            .join('');
          const plist = (meta.params || []).map(p =>
            `<div style="font-size:12px;color:#4b5563"><b>${p.key}</b> ${p.operator} ${String(p.value ?? '')}</div>`
          ).join('');
          return `<div style="margin-bottom:6px;font-weight:600">${meta.event_name || ''}</div>${lines}${plist}`;
        }
      },

      xAxis: [
        {
          type: "category",
          data: categories,
          boundaryGap: false,
          axisTick: { show: false, alignWithLabel: true },
          axisLine: { lineStyle: { color: "#C3CCE2" } },
          axisLabel: { show: false },
          splitLine: { show: true, lineStyle: { color: "#D6DEEF" } },
          scale: true,               // cho phép co tự do
          min: 0,
          max: categories.length - 1,
        },
        {
          type: "category",
          position: "top",
          boundaryGap: false,
          data: xTop,
          axisTick: { show: false },
          axisLine: { show: false },
          axisLabel: {
            interval: 0,
            lineHeight: 16,
            align: "left",
            margin: 12,
            padding: [0, 0, 0, 0],
            color: "#374151",
            rich: {
              name: {
                width: boxWidth,           // Ô tên co theo số step
                fontWeight: 600,
                color: "#111827",
                overflow: "truncate",
              },
              hint: {
                color: "#6b7280",
                fontSize: 12,
                fontStyle: "italic",
                padding: [0, 0, 0, 10],    // đẩy xa khỏi name
              },
              sp: { width: 10 },           // spacer giữa name & hint
            },
            formatter: (val) => val
          },
          splitLine: { show: false },
          scale: true,
          min: 0,
          max: categories.length - 1,
        }
      ],

      yAxis: {
        type: "value", min: 0, max: 100, boundaryGap: [0,0],
        axisLabel: { formatter: v => `${v}%`, color: "#4B5563" },
        axisLine: { show: false },
        splitLine: { show: true, lineStyle: { color: "#EDF2FA" } },
      },

      legend: {
        bottom: 0, left: 28, itemWidth: 18, itemHeight: 10,
        textStyle: { color: "#111827" },
        data: [
          ...(primaryRate.length ? ["Primary"] : []),
          ...(compRate.length ? ["Comparative"] : [])
        ],
      },

      series: [
        {
          name: 'User rate (step-left)',
          type: 'custom',
          silent: true, z: 2, xAxisIndex: 0, yAxisIndex: 0, data: leftBlocks,
          renderItem: (p, api) => {
            const i = api.value(0), rate = api.value(1);
            const xL = api.coord([i, 0])[0], xMid = api.coord([i + 0.5, 0])[0];
            const y0 = api.coord([0, 0])[1], yTop = api.coord([0, rate])[1];
            return { type: 'rect', shape: { x: xL, y: Math.min(yTop, y0), width: xMid - xL, height: Math.abs(y0 - yTop) }, style: { fill: COLOR_LEFT } };
          }
        },
        {
          name: 'Churn (step-right)',
          type: 'custom',
          silent: true, z: 2, xAxisIndex: 0, yAxisIndex: 0, data: rightBlocks,
          renderItem: (p, api) => {
            const i = api.value(0), rateL = api.value(1), rateR = api.value(2);
            const xMid = api.coord([i + 0.5, 0])[0], xR = api.coord([i + 1, 0])[0];
            const y0 = api.coord([0, 0])[1], yLT = api.coord([0, rateL])[1], yRT = api.coord([0, rateR])[1];
            return { type: 'polygon', shape: { points: [[xMid, y0],[xMid, yLT],[xR, yRT],[xR, y0]] }, style: { fill: 'rgba(238,243,250,0.95)' } };
          }
        },

        ...(overlap.length ? [{
          name: "Overlap", type: "line", data: overlap, smooth: false, symbol: "none",
          lineStyle: { width: 0 }, areaStyle: { opacity: 0.22 }, color: "rgba(128, 90, 213, 0.65)",
          z: 1, xAxisIndex: 0, connectNulls: true,
        }] : []),

        { name: "Primary", type: "line", data: primaryRate, smooth: false, symbol: "circle", symbolSize: 4,
          showSymbol: true, hoverAnimation: false, lineStyle: { width: 3 }, areaStyle: { opacity: 0.06 },
          color: "#1A73E8", z: 4, xAxisIndex: 0, connectNulls: true },

        ...(compRate.length ? [{
          name: "Comparative", type: "line", data: compRate, smooth: false, symbol: "circle", symbolSize: 4,
          showSymbol: true, hoverAnimation: false, lineStyle: { width: 3 }, areaStyle: { opacity: 0.05 },
          color: "#EA4335", z: 3, xAxisIndex: 0, connectNulls: true
        }] : []),
      ],
    };
  }, []);

  const option = useMemo(
    () => buildCombinedOption(chartData || [], comparativeChartData || [], stepsMeta),
    [chartData, comparativeChartData, stepsMeta, buildCombinedOption]
  );

  const bottomTableData = useMemo(() => (chartData || []).map((item, idx) => ({
    ...item,
    user_count_compare: (comparativeChartData || [])[idx]?.user_count,
    user_rate_compare:  (comparativeChartData || [])[idx]?.user_rate
  })), [chartData, comparativeChartData]);

  const updateTicketData = (d) => setTicketNewData(prev => ({ ...prev, ...d }));

  return (
    <div className="">
      {/* Header */}
      <div className='flex items-center gap-4 mb-4'>
        <Button icon="pi pi-arrow-left" label='Back' outlined
          onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)} />
        <div className='font-bold text-sm'>{ticketDetail.name}</div>
      </div>

      {/* Comparative filter */}
      <ComparativeFilterSelector
        ticketDetail={ticketDetail}
        ticketNewData={ticketNewData}
        callbackUpdate={updateTicketData}
      />

      {/* Toolbar */}
<div className="mt-3 mb-2 rounded-xl border border-gray-200 bg-white px-3 py-2 flex items-center gap-3">
  <div className="flex items-center gap-2">
    <span className="text-sm text-gray-700">Funnel type</span>
            <SingleSelectPicker
                options={[
                  { label: "Sequential", value: "sequential" },
                  { label: "Non-sequential", value: "non_sequential" },
                ]}
                value={ticketNewData.funnel_type ?? ticketDetail?.filters?.funnel_type ?? "non_sequential"}
                onChange={(v) => setTicketNewData((p) => ({ ...p, funnel_type: v }))}
                grouping={false}     // list phẳng, không Ungrouped/+/-
                showSearch={false}   // ẩn search
                minWidth={230}
                maxWidth={200}
                panelMin={160}
                panelMax={200}
              />
          </div>

          {/* các nút bên phải giữ nguyên */}
          <div className="ml-auto flex items-center gap-2">
            <Button
              label="Step editor"
              icon="pi pi-pencil"
              outlined
              onClick={() =>
                window.dispatchEvent(new CustomEvent("open-funnel-step-editor"))
              }
            />
            <Button
              label="Apply"
              severity={hasUpdates ? "danger" : ""}
              icon="pi pi-check"
              onClick={() => setRefreshCount((p) => p + 1)}
            />
          </div>
        </div>


      {/* Panel headless để giữ logic */}
      <FunnelFilterPanel
        filters={filters}
        localKey={savedKey}
        ticketDetail={ticketDetail}
        callbackUpdate={(data) => { updateTicketData(data); }}
        headless
      />

      {/* Chart */}
      <div className="funnel-chart-wrap w-full shadow-2xl rounded-3xl p-6 bg-white/90 border border-gray-100 relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <InsetSpinner loading={fetchingChartData} />
        </div>
        {(chartData || []).length === 0
          ? "Select at least one event to view the funnel chart."
          : <ReactECharts option={option} style={{ height: '70vh', width: '100%' }} opts={{ renderer: 'canvas' }} notMerge lazyUpdate />}
      </div>

        {(chartData || []).length > 0 && (
          <div className="funnel-metrics mt-5 rounded-xl border border-gray-100 bg-white overflow-x-auto">
            {/* PRIMARY */}
            <div className="fm-title">Primary data</div>
            <div className="fm-row">
              {(chartData || []).map((it, idx) => {
                const userRate = ((it.user_rate ?? 0) * 100).toFixed(0);
                const churnRate = (100 - Number(userRate)).toFixed(0);
                return (
                  <div className="fm-cell" key={`p-${idx}`}>
                    <div className="fm-item">
                      <div className="fm-label">User rate</div>
                      <div className="fm-val">{userRate}%</div>
                    </div>
                    <div className="fm-item">
                      <div className="fm-label">Churn rate</div>
                      <div className="fm-val">{churnRate}%</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* COMPARATIVE (nếu có) */}
            {(comparativeChartData || []).length > 0 && (
              <>
                <div className="fm-title fm-title--secondary">Comparative data</div>
                <div className="fm-row">
                  {(comparativeChartData || []).map((it, idx) => {
                    const userRate = ((it.user_rate ?? 0) * 100).toFixed(0);
                    const churnRate = (100 - Number(userRate)).toFixed(0);
                    return (
                      <div className="fm-cell" key={`c-${idx}`}>
                        <div className="fm-item">
                          <div className="fm-label">User rate</div>
                          <div className="fm-val fm-val--secondary">{userRate}%</div>
                        </div>
                        <div className="fm-item">
                          <div className="fm-label">Churn rate</div>
                          <div className="fm-val fm-val--secondary">{churnRate}%</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      <ErrorMessage message={error} onClose={() => setError(null)} duration={10000} />
    </div>
  );
}
