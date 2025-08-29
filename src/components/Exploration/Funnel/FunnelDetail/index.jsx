import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import ReactECharts from 'echarts-for-react';
import FunnelFilterPanel from './FunnelFilterPanel';
import { useSelector } from "react-redux";
import InsetSpinner from '../../../InsetSpinner';
import ErrorMessage from '../../../ErrorMessage';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tooltip } from 'primereact/tooltip';
import { useNavigate, useParams } from 'react-router-dom';
import './funnel-detail.css';
import ComparativeFilterSelector from '../../../Common/ComparativeFilterSelector';
import { SingleSelectPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";
import CollapsiblePanel from "@/components/Common/CollapsiblePanel";
import LineChart from "@/components/Common/Charts/LineChart";

// Shared visual baseline height; will be adapted responsively below
const PANEL_HEIGHT = 400; // px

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

// Mapping for condition labels, hoisted to module scope to avoid re-creation
const CONDITION_LABELS = {
  em: 'exactly matches',
  bw: 'begins with',
  ew: 'ends with',
  c: 'contains',
  nem: 'does not exactly match',
  nbw: 'does not begin with',
  new: 'does not end with',
  nc: 'does not contain',
  '=': '=',
  '<': '<',
  '>': '>',
  '>=': '>=',
  '<=': '<=',
  ioo: 'is one of',
};

// Shared API helper to include base URL and Authorization header
async function apiFetch(path, options = {}) {
  const base_url = window.env.API_URL;
  const token = localStorage.getItem("userToken");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...(options.headers || {}),
  };
  const res = await fetch(`${base_url}${path}`, { ...options, headers });
  const data = await res.json().catch(() => null);
  return { res, data };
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
      const cond = parts[2] ?? '=';
      const val = parts.slice(3).join(':'); // value có thể chứa ':'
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
  const [chartType, setChartType] = useState('funnel'); // 'funnel' | 'line'
  const [error, setError] = useState(null);

  const filters = useSelector((s) => s.filter.filters) || {};

  // Responsive panel height (keeps chart and table in sync across viewports)
  const [panelHeight, setPanelHeight] = useState(PANEL_HEIGHT);
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth || 1280;
      // Tuned breakpoints for better mobile/tablet/desktop sizing
      if (w < 480) return 300;      // small phones
      if (w < 640) return 320;      // phones
      if (w < 768) return 340;      // large phones / small tablets
      if (w < 1024) return 360;     // tablets
      if (w < 1280) return 400;     // small desktops
      if (w < 1536) return 440;     // large desktops
      return 480;                   // xl and above
    };
    const apply = () => setPanelHeight(compute());
    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, []);

  const [ticketDetail, setTicketDetail] = useState({});
  const [ticketNewData, setTicketNewData] = useState({});
  const hasUpdates = Object.keys(ticketNewData).length > 0;
  const [fetchingTicket, setFetchingTicket] = useState(false);

  // Whether comparative cohort is enabled (mirror logic from ComparativeFilterSelector)
  const comparativeEnabled = useMemo(() => {
    const v = ticketNewData?.comparative_filter;
    if (v === undefined) return !!ticketDetail?.filters?.comparative_filter;
    return v !== "";
  }, [ticketDetail, ticketNewData]);

  // ====== Fetch ======
  // Remove trailing _[number] from event_name in all chart data arrays
  const stripSuffix = (name) => typeof name === 'string' ? name.replace(/_\d+$/, '') : name;
  const cleanEventNames = (arr) => Array.isArray(arr)
    ? arr.map((d) => ({ ...d, event_name: stripSuffix(d.event_name) }))
    : arr;

  const fetchChartData = async () => {
    try {
      setFetchingChartData(true);
      const { res, data } = await apiFetch(`/api/exploration/funnel-chart/${id}`);
      if (res.ok) {
        setChartData(cleanEventNames(data.primary_funnel_chart_data));
        setComparativeChartData(cleanEventNames(data.comparative_funnel_chart_data));
      } else setError(data);
    } catch (e) { setError(e); } finally { setFetchingChartData(false); }
  };

  const fetchTicketDetail = async () => {
    try {
      setFetchingTicket(true);
      const { res, data } = await apiFetch(`/api/exploration/reports/${id}`);
      if (res.ok) {
        setTicketDetail(data);
        if (data.filters?.event) {
          fetchChartData();
        } else {
          // No steps configured -> clear any existing chart to avoid stale display
          setChartData([]);
          setComparativeChartData([]);
        }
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

      // Only backfill from existing filters when the field is truly undefined.
      // This allows users to clear steps by setting empty strings "" (valid intent).
      if (mergedRaw.event === undefined && ticketDetail?.filters?.event) {
        mergedRaw.event = ticketDetail.filters.event;
      }
      if (mergedRaw.event_param === undefined && ticketDetail?.filters?.event_param) {
        mergedRaw.event_param = ticketDetail.filters.event_param;
      }

      const mergedFilters = deepOmit(mergedRaw);

      const body = {
        name: ticketDetail.name,
        project_id: ticketDetail?.project?.id,
        filters: mergedFilters
      };

      const { res, data } = await apiFetch(`/api/exploration/reports/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setTicketDetail(data);
        setTicketNewData({});
        if (data.filters?.event) {
          fetchChartData();
        } else {
          // Steps cleared -> clear chart data to reflect empty state
          setChartData([]);
          setComparativeChartData([]);
        }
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

  /***** ====== Chart option (Funnel design from back-up + fixed orientation) ====== *****/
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

      // Remove _[number] suffix from event name
      const stripSuffix = (name) => typeof name === 'string' ? name.replace(/_\d+$/, '') : name;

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
            name: stripSuffix(item.event_name),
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
      const compData = toFunnelData(compRaw, false);
      const hasComp = comparativeEnabled && compData.length > 0;

      // Tooltip giống back-up: Users, Rate, Churn, Params
      const tooltip = {
        trigger: 'item',
        backgroundColor: '#fff', // ensure tooltip background is white
        borderColor: '#e0e7ef',
        borderWidth: 1,
        textStyle: { color: '#222', fontSize: 13 },
        extraCssText: 'box-shadow:0 2px 12px rgba(0,0,0,0.08); border-radius:10px;',
        formatter: (p) => {
          const d = p.data || {};
          const paramsHtml = (d.eventParams || []).map(ep => {
            const condText = CONDITION_LABELS[ep.condition] || ep.condition || '';
            return `<span style="color:#2563eb;font-weight:600">${ep.paramName}</span> 
                    <span style="color:#64748b">${condText}</span> 
                    <span style="color:#059669">${ep.value}</span>`;
          }).join('<br/>');

          const churn = d.churnRate != null
            ? `<div style="margin:4px 0">
                 <span style="color:#64748b">💔 Churn Rate:</span>
                 <span style="font-weight:600;color:#ef4444">${(d.churnRate * 100).toFixed(2)}%</span>
               </div>` : '';

          return `
            <div style="padding:8px 0">
              <div style="font-size:16px;font-weight:700;color:#2563eb">${d.name || ''}</div>
              <div style="margin:4px 0"><span style="color:#64748b">👤 Users:</span>
                <span style="font-weight:700">${d.value ?? 0}</span>
              </div>
              <div style="margin:4px 0"><span style="color:#64748b">📊 Rate:</span>
                <span style="font-weight:700">${((d.rate ?? 0) * 100).toFixed(2)}%</span>
              </div>
              ${churn}
              ${paramsHtml ? `<div style="margin-top:8px"><span style="color:#64748b">🔎 Params:</span><br/>${paramsHtml}</div>` : ''}
            </div>
          `;
        }
      };

      // Label rich-text (name, +params, Users, Rate)
      const rich = {
        name: { color: '#111827', fontSize: 12, fontWeight: 'bold', lineHeight: 20 },
        users: { color: '#111827', fontSize: 10, lineHeight: 20, padding: [0, 0, 0, 0] },
        users_v: { color: '#111827', fontSize: 10, fontWeight: 'bold' },
        rate: { color: '#111827', fontSize: 10, padding: [0, 0, 0, 0] },
        rate_v: { color: '#111827', fontSize: 10, fontWeight: 'bold' },
        ep: { color: '#111827', fontSize: 10, padding: [0, 0, 0, 0], fontStyle: 'italic' },
      };
      const labelFmt = (params) => {
        const epCount = (params?.data?.eventParams || []).length;
        const name = params.name?.length > 18 ? params.name.slice(0, 18) + '...' : params.name;
        return `{name|${name}} {ep|+${epCount} param${epCount > 1 ? 's' : ''}}
{users|Users: }{users_v|${params.value}} {rate| | Rate: }{rate_v|${((params.data?.rate ?? 0) * 100).toFixed(2)}%}`;
      };

      // Series layout: Primary on LEFT, Comparative on RIGHT
      const primarySeries = {
        type: 'funnel',
        name: 'Primary',
        left: hasComp ? '16%' : '60%', // increased left margin for labels
        right: hasComp ? '16%' : '10%', // increased right margin for labels
        top: 40,
        bottom: 20,
        width: hasComp ? '32%' : '30%', // slightly reduced width
        sort: 'descending',
        // When only Primary exists, reverse orientation to point leftwards
        funnelAlign: hasComp ? 'right' : 'right',
        gap: 6,
        // Also flip label side accordingly
        label: {
          show: true,
          position: hasComp ? 'left' : 'left',
          align: 'right', // align text to the right, outside
          verticalAlign: 'middle', // center label vertically with step
          fontSize: 14,
          color: '#111827',
          rich,
          formatter: labelFmt,
          overflow: 'break',
          ellipsis: '...'
        },
        itemStyle: {
          borderRadius: 8, borderColor: '#fff', borderWidth: 2,
          shadowColor: 'rgba(0,0,0,0.10)', shadowBlur: 5
        },
        emphasis: { label: { fontSize: 16, fontWeight: 'bold' } },
        data: primaryData,
        z: 2
      };

      const series = [primarySeries];

      if (hasComp) {
        series.push({
          type: 'funnel',
          name: 'Comparative',
          left: '52%',
          right: '16%',
          top: 40,
          bottom: 20,
          width: '32%',
          sort: 'descending',
          funnelAlign: 'left',
          gap: 6,
          label: {
            show: true,
            position: 'right',
            align: 'left', // align text to the left, outside
            verticalAlign: 'middle', // center label vertically with step
            fontSize: 14,
            color: '#111827',
            rich,
            formatter: labelFmt,
            overflow: 'break',
            ellipsis: '...'
          },
          itemStyle: {
            borderRadius: 8, borderColor: '#fff', borderWidth: 2,
            shadowColor: 'rgba(0,0,0,0.10)', shadowBlur: 5
          },
          emphasis: { label: { fontSize: 16, fontWeight: 'bold' } },
          data: compData,
          z: 2
        });
      }

      return {
        backgroundColor: '#fff',
        tooltip,
        legend: hasComp
          ? {
              show: true,
              top: 8,
              left: 'center',
              icon: 'circle',
              itemWidth: 10,
              itemHeight: 10,
              data: [
                { name: 'Primary', icon: 'circle', textStyle: { color: '#2563eb' }, itemStyle: { color: '#2563eb' } },
                { name: 'Comparative', icon: 'circle', textStyle: { color: '#ef4444' }, itemStyle: { color: '#ef4444' } },
              ],
              textStyle: { fontWeight: 500 },
              selectedMode: false,
            }
          : {
              show: true,
              top: 8,
              left: 'center',
              icon: 'circle',
              itemWidth: 10,
              itemHeight: 10,
              data: [
                { name: 'Primary', icon: 'circle', textStyle: { color: '#2563eb' }, itemStyle: { color: '#2563eb' } },
              ],
              textStyle: { fontWeight: 500 },
              selectedMode: false,
            },
        series
      };
    },
    [comparativeEnabled],
  );

  const option = useMemo(
    () => buildFunnelOption(chartData || [], comparativeChartData || [], stepsMeta),
    [chartData, comparativeChartData, stepsMeta, buildFunnelOption]
  );
  /***** ====== END Chart option ====== *****/

  // Icon-only segmented control (styled similar to PnL Segmented)
  const IconSegmented = memo(({ value, onChange }) => {
    const options = [
      {
        key: 'funnel',
        className: 'seg-funnel',
        icon: (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 4h20l-2 4H4L2 4zm2 6h16l-2 4H6l-2-4zm2 6h12l-2 4H8l-2-4z" />
          </svg>
        ),
      },
      {
        key: 'line',
        className: 'seg-line',
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4-4 4 3 6-6" />
          </svg>
        ),
      },
    ];
    return (
      <div
        role="radiogroup"
        aria-label="View"
        className="inline-flex rounded-full bg-gray-100 p-1 shadow-inner"
      >
        {options.map((opt) => {
          const active = value === opt.key;
          return (
            <button
              key={opt.key}
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.key)}
              className={
                `${opt.className} p-2.5 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ` +
                (active ? 'bg-white text-blue-600 shadow' : 'text-gray-600 hover:text-gray-800')
              }
              title={opt.key === 'funnel' ? 'Funnel' : 'Line'}
            >
              {opt.icon}
            </button>
          );
        })}
      </div>
    );
  });

  const bottomTableData = useMemo(() => {
    const stripSuffix = (name) => typeof name === 'string' ? name.replace(/_\d+$/, '') : name;
    const primary = chartData || [];
    const comp = comparativeChartData || [];
    const maxLen = Math.max(primary.length, comp.length);
    const out = [];
    for (let i = 0; i < maxLen; i++) {
      const p = primary[i] || {};
      const c = comp[i] || {};
      out.push({
        event_name: stripSuffix(p.event_name ?? c.event_name ?? ''),
        user_count: p.user_count ?? null,
        user_rate: p.user_rate ?? null,
        user_count_compare: c.user_count ?? null,
        user_rate_compare: c.user_rate ?? null,
        // keep original id if present on primary, else index+1
        id: p.id ?? (c.id ?? (i + 1)),
      });
    }
    return out;
  }, [chartData, comparativeChartData]);

  // Line chart data derived from funnel steps
  const lineChartData = useMemo(() => {
    // Lấy x từ cả primary và comparative để đảm bảo có x cho comparative nếu primary rỗng
    const stripSuffix = (name) => typeof name === 'string' ? name.replace(/_\d+$/, '') : name;
    // Build unique x labels by appending step index if duplicate
    const buildUniqueLabels = (arr) => {
      const counts = {};
      return arr.map((d, i) => {
        const base = stripSuffix(d.event_name);
        counts[base] = (counts[base] || 0) + 1;
        // Only append index if this base name appears more than once
        if (arr.filter(x => stripSuffix(x.event_name) === base).length > 1) {
          return `${base} (${i + 1})`;
        }
        return base;
      });
    };
    let x = (chartData || []).length > 0
      ? buildUniqueLabels(chartData)
      : (comparativeChartData && comparativeChartData.length > 0
        ? buildUniqueLabels(comparativeChartData)
        : []);
    // Convert user_rate to percent (0-100)
    const primaryY = (chartData || []).map((d) => Number(d.user_rate || 0) * 100);
    const compY = (comparativeChartData || []).map((d) => Number(d.user_rate || 0) * 100);
    const series = [];
    if (x.length && primaryY.length > 0) {
      series.push({
        name: 'Primary Users',
        x,
        y: primaryY,
        color: '#2563eb',
        lineStyle: { color: '#2563eb', width: 3 },
        itemStyle: { color: '#2563eb', borderColor: '#2563eb' },
        symbol: 'circle',
        symbolSize: 8,
      });
    }
    if (comparativeEnabled && x.length && compY.length > 0) {
      series.push({
        name: 'Comparative Users',
        x,
        y: compY,
        color: '#ef4444', // red
        lineStyle: { color: '#ef4444', width: 3 },
        itemStyle: { color: '#ef4444', borderColor: '#ef4444' },
        symbol: 'circle',
        symbolSize: 8,
      });
    }
    return { data: series };
  }, [chartData, comparativeChartData, comparativeEnabled]);

  // Map series names -> colors so a lone Comparative series still renders red
  const lineChartColors = useMemo(() => {
    return (lineChartData?.data || []).map((s) => {
      const n = (s?.name || '').toLowerCase();
      if (n.includes('comparative')) return '#ef4444';
      return '#2563eb';
    });
  }, [lineChartData]);

  // ===== Funnel Summary Table (align with FTUE Summary) =====
  const funnelSummaryRows = useMemo(() => {
    return (bottomTableData || []).map((row, index) => {
      const primary_rate = Number(row.user_rate || 0);
      const comparative_rate = Number(row.user_rate_compare || 0);
      const rate_difference = primary_rate !== 0 ? (comparative_rate - primary_rate) / primary_rate : 0;
      return {
        id: index + 1,
        event_name: row.event_name,
        primary_rate,
        primary_count: Number(row.user_count || 0),
        comparative_rate,
        comparative_count: Number(row.user_count_compare || 0),
        rate_difference,
      };
    });
  }, [bottomTableData]);

  // Event name cell (compact with id badge + truncation)
  const eventNameBodyTemplate = useCallback((rowData) => (
    <div className="event-name-cell flex items-center gap-2" title={rowData.event_name}>
      <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs text-gray-600">{rowData.id}</div>
      <div className="min-w-0">
        <div className="font-medium text-xs truncate">{rowData.event_name}</div>
      </div>
    </div>
  ), []);

  // Primary cell (percentage + users + progress bar)
  const primaryBodyTemplate = useCallback((rowData) => {
    const percentage = Number(rowData.primary_rate || 0) * 100;
    const percentageStr = percentage.toFixed(1);
    const userCount = (rowData.primary_count || 0).toLocaleString();
    // Blue gradient: #2563eb (left), #60a5fa (right)
    return (
      <div className="text-left">
        <div className="flex items-center gap-1">
          <div className="font-semibold" style={{ color: '#2563eb' }}>{percentageStr}%</div>
          <div className="text-xs text-gray-400">{userCount} users</div>
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded h-2 mt-2 overflow-hidden">
          <div
            className="h-2 rounded"
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%`, background: 'linear-gradient(90deg,#2563eb,#60a5fa)' }}
            title={`${percentageStr}%`}
          />
        </div>
      </div>
    );
  }, []);

  // Comparative cell (percentage + diff chip + users + progress bar)
  const comparativeBodyTemplate = useCallback((rowData) => {
    const percentage = Number(rowData.comparative_rate || 0) * 100;
    const percentageStr = percentage.toFixed(1);
    const userCount = (rowData.comparative_count || 0).toLocaleString();
    const diff = rowData.rate_difference || 0;
    const diffPercentage = Math.abs(diff * 100).toFixed(1);
    const isPositive = diff > 0;
    const showDiff = Math.abs(diff) >= 0.001;
    // Red gradient: #ef4444 (left), #fca5a5 (right)
    return (
      <div className="text-left">
        <div className="flex items-center justify-between gap-1">
          <div className="font-semibold" style={{ color: '#ef4444' }}>{percentageStr}%</div>
          <div className="flex items-center gap-1">
            {showDiff && (
              <div className={`text-xs font-medium px-0.5 py-0.5 rounded ${isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`} title={`${isPositive ? '+' : '-'}${diffPercentage}%`}>
                {isPositive ? '▲' : '▼'} {diffPercentage}%
              </div>
            )}
            <div className="text-xs text-gray-400">{userCount} users</div>
          </div>
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded h-2 mt-2 overflow-hidden">
          <div
            className="h-2 rounded"
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%`, background: 'linear-gradient(90deg,#ef4444,#fca5a5)' }}
            title={`${percentageStr}%`}
          />
        </div>
      </div>
    );
  }, []);

  const updateTicketData = (d) => setTicketNewData(prev => ({ ...prev, ...d }));

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto px-4 sm:px-4 lg:px-4 py-2">
        {/* Enhanced Header */}
        <div className="mb-4">
          <div className="flex items-center gap-4">
            <Button
              icon="pi pi-arrow-left"
              label='Back to Exploration'
              outlined
              size="small"
              className="text-gray-600 border-gray-300 hover:bg-gray-50 transition-colors duration-150 text-sm"
              onClick={() => navigate(`/${ticketDetail?.project?.app_id}/exploration`)}
            />
          </div>
        </div>

        {/* Enhanced Comparative Filter */}
        <div className="mb-4">
          <ComparativeFilterSelector
            ticketDetail={ticketDetail}
            ticketNewData={ticketNewData}
            callbackUpdate={updateTicketData}
          />
        </div>

        {/* Enhanced Toolbar with Better Mobile Layout */}
        <div className="bg-white border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center shadow-sm">
                  <i className="pi pi-cog text-blue-600"></i>
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-800">Funnel Configuration</span>
                  <p className="text-xs text-gray-500">Choose your analysis type</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-2 ml-0 sm:ml-4">
                <span className="text-sm text-gray-600 font-medium">Type:</span>
                <SingleSelectPicker
                  options={[
                    { label: "Sequential", value: "sequential" },
                    { label: "Non-sequential", value: "non_sequential" },
                  ]}
                  value={ticketNewData.funnel_type ?? ticketDetail?.filters?.funnel_type ?? "non_sequential"}
                  onChange={(v) => setTicketNewData((p) => ({ ...p, funnel_type: v }))}
                  grouping={false}
                  showSearch={false}
                  minWidth={150}
                  maxWidth={150}
                  panelMin={160}
                  panelMax={200}
                />
              </div>
              <Button
                label="Step Editor"
                icon="pi pi-pencil"
                className="bg-white border border-gray-200 hover:bg-gray-50 transition-colors duration-150 text-sm"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("open-funnel-step-editor"))
                }
                outlined
              />
              <Button
                label="Refresh"
                icon="pi pi-refresh"
                className="bg-blue-600 hover:bg-blue-700 border-0 text-white transition-colors duration-150 text-sm"
                onClick={() => setRefreshCount((p) => p + 1)}
                outlined
              />
            </div>
          </div>
        </div>

        {/* Panel headless để giữ logic */}
        <FunnelFilterPanel
          filters={filters}
          localKey={savedKey}
          ticketDetail={ticketDetail}
          callbackUpdate={(data) => { updateTicketData(data); }}
          onSaved={() => setRefreshCount((p) => p + 1)}
          headless
        />

        {/* Enhanced Funnel Analysis Panel */}
        <CollapsiblePanel
          title="Funnel Analysis"
          initiallyCollapsed={false}
          className="shadow-sm border-0 bg-white"
        >
          <div className="space-y-0">
            {/* Responsive layout: Mobile stacked, Desktop side-by-side */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
              {/* Left: Enhanced Detailed Metrics (1/3) */}
              <div className="xl:col-span-1 order-2 xl:order-1">
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  {/* Enhanced Table Header */}
                  <div className="px-2 py-2 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900">Summary</h3>
                    </div>
                  </div>

                  {/* Enhanced Table Content */}
                  <div className="overflow-x-auto bg-white">
                    <InsetSpinner loading={fetchingChartData} />
                    {(chartData || []).length > 0 || (comparativeEnabled && (comparativeChartData || []).length > 0) ? (
                      <DataTable
                        value={funnelSummaryRows}
                        size="small"
                        className="p-datatable-sm funnel-metrics-table border-0"
                        scrollable
                        scrollHeight={`${panelHeight + 50}px`}
                        emptyMessage="No funnel metrics available"
                        style={{ height: `${panelHeight + 50}px` }}
                        sortMode="multiple"
                      // stripedRows
                      >
                        <Column
                          field="event_name"
                          header="Event"
                          body={eventNameBodyTemplate}
                          style={{ maxWidth: '130px' }}
                        />
                        {(chartData || []).length > 0 && (
                          <Column
                            field="primary_rate"
                            header="Primary"
                            body={primaryBodyTemplate}
                            sortable
                          />
                        )}
                        {comparativeEnabled && (comparativeChartData || []).length > 0 && (
                          <Column
                            field="comparative_rate"
                            header="Comparative"
                            body={comparativeBodyTemplate}
                            sortable
                          />
                        )}
                      </DataTable>
                    ) : (
                      <div className="text-center py-16 px-4 h-125">
                        <div className="relative mx-auto mb-6">
                          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
                            <i className="pi pi-table text-indigo-500 text-3xl"></i>
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No Metrics Available</h3>
                        <p className="text-gray-600 mb-6 max-w-sm mx-auto leading-relaxed text-sm">
                          Configure your funnel steps to see detailed conversion metrics and insights.
                        </p>
                        <Button
                          label="Configure Steps"
                          icon="pi pi-plus"
                          className="bg-indigo-600 hover:bg-indigo-700 border-0 text-white transition-colors duration-150 text-sm px-4 py-2"
                          onClick={() => window.dispatchEvent(new CustomEvent("open-funnel-step-editor"))}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Enhanced Funnel Visualization (2/3) */}
              <div className="xl:col-span-2 order-1 xl:order-2">
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  {/* Enhanced Chart Header with Icon-based Toggle */}
                  <div className="px-2 py-2 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">Funnel</h3>
                      </div>

                      {/* Enhanced Chart Type Selector - Icon-only segmented */}
                      <div className="flex items-center gap-3">
                        <Tooltip target=".seg-funnel" content="Funnel Chart" position="top" />
                        <Tooltip target=".seg-line" content="Line Chart" position="top" />
                        <IconSegmented
                          value={chartType}
                          onChange={(next) => {
                            if (next !== chartType) setChartType(next);
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Chart Content with Smooth Transitions */}
                  <div className="relative bg-white funnel-no-inner-border" style={{ minHeight: `${panelHeight}px` }}>
                    <InsetSpinner loading={fetchingChartData} />

                    {((chartType === 'funnel' && (chartData || []).length === 0 && (!comparativeEnabled || (comparativeChartData || []).length === 0))
                      || (chartType === 'line' && (!lineChartData.data || lineChartData.data.length === 0))) ? (
                      <div className="text-center py-20">
                        <div className="relative mx-auto mb-8">
                          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
                            <i className="pi pi-chart-line text-blue-500 text-4xl"></i>
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">No Data Available</h3>
                        <p className="text-gray-600 text-sm mb-8 max-w-lg mx-auto leading-relaxed">
                          Ready to analyze your conversion funnel? Configure your steps to see how users flow through your application.
                        </p>
                        <Button
                          label="Configure Steps"
                          icon="pi pi-plus"
                          className="bg-blue-600 hover:bg-blue-700 border-0 text-white transition-colors duration-150 px-6 py-3"
                          onClick={() => window.dispatchEvent(new CustomEvent("open-funnel-step-editor"))}
                        />
                      </div>
                    ) : (
                      <div >
                        {chartType === 'funnel' ? (
                          <div className='p-4'>
                            <ReactECharts
                              option={option}
                              style={{ height: `${panelHeight}px`, width: '100%' }}
                              opts={{ renderer: 'canvas' }}
                              notMerge
                              lazyUpdate
                              gridMargins={{
                                top: "10%",
                                bottom: "0%",
                                right: "10%",
                                left: "10%"
                              }}
                            />
                          </div>
                        ) : (
                          <LineChart
                            title="User Flow"
                            key={`${comparativeEnabled ? 'comp' : 'primary'}-${lineChartData?.data?.length || 0}`}
                            chartId={`user-flow-${comparativeEnabled ? 'comp' : 'primary'}-${lineChartData?.data?.map?.(d => d.name).join('|') || 'none'}`}
                            chartData={lineChartData}
                            height={panelHeight}
                            showHeader={false}
                            showLegend={true}
                            smoothLines={true}
                            showGrid={true}
                            gridMargins={{
                              top: "10%",
                              bottom: "1%"
                            }}
                            customColors={lineChartColors}
                             tooltipOptions={{
                               backgroundColor: '#fff',
                               borderColor: '#e0e7ef',
                               borderWidth: 1,
                               textStyle: { color: '#222', fontSize: 13 },
                               extraCssText: 'box-shadow:0 2px 12px rgba(0,0,0,0.08); border-radius:10px;'
                             }}
                           />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </CollapsiblePanel>

        <ErrorMessage message={error} onClose={() => setError(null)} duration={10000} />
      </div>
    </div>
  );
}
