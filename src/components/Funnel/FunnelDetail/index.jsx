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

  /***** ====== Chart option (REPLACE WHOLE BLOCK) ====== *****/
const buildFunnelOption = useCallback(
  (primaryRaw = [], compRaw = [], stepsMetaArg = []) => {
    // Lấy params (từ panel) gắn vào từng step để show trong label/tooltip
    const getStepParams = (i) => (stepsMetaArg[i]?.params || [])
      .filter(p => (p.key ?? p.paramName) && (p.value ?? '') !== '')
      .map(p => ({
        paramName: p.key ?? p.paramName,
        condition: p.operator ?? p.condition,
        value: p.value
      }));

    // Gradient theo back-up
    const gradPrimary = {
      type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
      colorStops: [{ offset: 0, color: '#2563eb' }, { offset: 1, color: '#60a5fa' }]
    };
    const gradComparative = {
      type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
      colorStops: [{ offset: 0, color: '#ef4444' }, { offset: 1, color: '#fca5a5' }]
    };

    // Dữ liệu funnel + churn (so với step trước trong cùng series)
    const toFunnelData = (raw, isPrimary) => {
      const out = raw.map((item, idx) => {
        const value = item.user_count ?? 0;
        const prev = idx > 0 ? (raw[idx - 1]?.user_count ?? null) : null;
        const churnRate = prev && prev > 0 ? 1 - (value / prev) : null;
        return {
          name: item.event_name,
          value,
          rate: item.user_rate ?? 0,
          churnRate,
          eventParams: getStepParams(idx),
          itemStyle: { color: isPrimary ? gradPrimary : gradComparative }
        };
      });
      return out;
    };

    const primaryData = toFunnelData(primaryRaw, true);
    const compData    = toFunnelData(compRaw, false);
    const hasComp     = compData.length > 0;

    // Tooltip giống back-up: Users, Rate, Churn, Params
    const tooltip = {
      trigger: 'item',
      backgroundColor: '#fff',
      borderColor: '#e0e7ef',
      borderWidth: 1,
      textStyle: { color: '#222', fontSize: 13 },
      extraCssText: 'box-shadow:0 2px 12px rgba(0,0,0,0.08); border-radius:10px;',
      formatter: (p) => {
        const d = p.data || {};
        const paramsHtml = (d.eventParams || []).map(ep => {
          // Nhãn điều kiện theo back-up
          const condLabelMap = {
            em: 'exacly matches', bw: 'begins with', ew: 'ends with', c: 'contains',
            nem: 'does not exacly match', nbw: 'does not begin with', new: 'does not ends with',
            nc: 'does not contain', '=': '=', '<': '<', '>': '>', '>=': '>=', '<=': '<=', ioo: 'is one of'
          };
          const condText = condLabelMap[ep.condition] || ep.condition || '';
          return `<span style="color:#2563eb;font-weight:600">${ep.paramName}</span> 
                  <span style="color:#64748b">${condText}</span> 
                  <span style="color:#059669">${ep.value}</span>`;
        }).join('<br/>');

        const churn = d.churnRate != null
          ? `<div style="margin:4px 0">
               <span style="color:#64748b">💔 Churn Rate:</span>
               <span style="font-weight:600;color:#ef4444">${(d.churnRate*100).toFixed(2)}%</span>
             </div>` : '';

        return `
          <div style="padding:8px 0">
            <div style="font-size:16px;font-weight:700;color:#2563eb">${d.name || ''}</div>
            <div style="margin:4px 0"><span style="color:#64748b">👤 Users:</span>
              <span style="font-weight:700">${d.value ?? 0}</span>
            </div>
            <div style="margin:4px 0"><span style="color:#64748b">📊 Rate:</span>
              <span style="font-weight:700">${((d.rate ?? 0)*100).toFixed(2)}%</span>
            </div>
            ${churn}
            ${paramsHtml ? `<div style="margin-top:8px"><span style="color:#64748b">🔎 Params:</span><br/>${paramsHtml}</div>` : ''}
          </div>
        `;
      }
    };

    // Label rich-text (name, +params, Users, Rate) như back-up
    const rich = {
      name:   { color:'#333', fontSize:12, fontWeight:'bold', lineHeight:20 },
      users:  { color:'#666', fontSize:10, lineHeight:20, padding:[0,0,0,0] },
      users_v:{ color:'#666', fontSize:10, fontWeight:'bold' },
      rate:   { color:'#666', fontSize:10, padding:[0,0,0,0] },
      rate_v: { color:'#666', fontSize:10, fontWeight:'bold' },
      ep:     { color:'#666', fontSize:10, padding:[0,0,0,0], fontStyle:'italic' },
    };
    const labelFmt = (params) => {
      const epCount = (params?.data?.eventParams || []).length;
      const name = params.name?.length > 18 ? params.name.slice(0, 18) + '...' : params.name;
      return `{name|${name}} {ep|+${epCount} param${epCount > 1 ? 's' : ''}}
{users|Users: }{users_v|${params.value}} {rate| | Rate: }{rate_v|${((params.data?.rate ?? 0)*100).toFixed(2)}%}`;
    };

    // Khi có comparative: primary bám phải, comparative bám trái (y hệt back-up);
    // Khi KHÔNG có comparative: đặt primary hơi lệch trái cho cân khung hiện tại.
    const primarySeries = {
      type: 'funnel',
      name: 'Primary',
      left: hasComp ? '39%' : '15%',
      top: 40,
      bottom: 20,
      width: hasComp ? '60%' : '70%',
      sort: 'descending',
      funnelAlign: hasComp ? 'right' : 'left',
      gap: 6,
      label: { show: true, position: 'left', fontSize: 14, color: '#fff', rich, formatter: labelFmt },
      itemStyle: {
        borderRadius: 8, borderColor: '#fff', borderWidth: 2,
        shadowColor: 'rgba(0,0,0,0.10)', shadowBlur: 5
      },
      emphasis: { label: { fontSize: 16, fontWeight: 'bold' } },
      data: primaryData
    };

    const series = [primarySeries];

    if (hasComp) {
      series.push({
        type: 'funnel',
        name: 'Comparative',
        left: '0',
        top: 40,
        bottom: 20,
        width: '60%',
        sort: 'descending',
        funnelAlign: 'left',
        gap: 6,
        label: { show: true, position: 'right', fontSize: 14, color: '#fff', rich, formatter: labelFmt },
        itemStyle: {
          borderRadius: 8, borderColor: '#fff', borderWidth: 2,
          shadowColor: 'rgba(0,0,0,0.10)', shadowBlur: 5
        },
        emphasis: { label: { fontSize: 16, fontWeight: 'bold' } },
        data: compData
      });
    }

    return {
      backgroundColor: '#fff',
      tooltip,
      series
    };
  },
  []
);

const option = useMemo(
  () => buildFunnelOption(chartData || [], comparativeChartData || [], stepsMeta),
  [chartData, comparativeChartData, stepsMeta, buildFunnelOption]
);
/***** ====== END Chart option (REPLACE WHOLE BLOCK) ====== *****/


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
