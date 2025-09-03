import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Dialog } from 'primereact/dialog';
import { BreadCrumb } from 'primereact/breadcrumb';
import Plot from 'react-plotly.js';
import ErrorMessage from '../../../ErrorMessage';
import ZoomInChart from './ZoomInChart';
import InsetSpinner from '../../../InsetSpinner'
import { Checkbox } from "primereact/checkbox";
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import styles from './AbTestChart.module.css';

// Tooltip component dùng portal, hiện đại, tối giản, trực quan
function PortalTooltip({ visible, content, anchorRect, onClose }) {
  const tooltipRef = useRef();
  const [style, setStyle] = useState({});

  useEffect(() => {
    if (visible && anchorRect && tooltipRef.current) {
      const tooltip = tooltipRef.current;
      const { innerHeight, innerWidth } = window;
      let top = anchorRect.bottom + 10;
      let left = anchorRect.left + anchorRect.width / 2;
      tooltip.style.visibility = 'hidden';
      tooltip.style.display = 'block';
      const tooltipRect = tooltip.getBoundingClientRect();
      tooltip.style.visibility = '';
      tooltip.style.display = '';
      if (top + tooltipRect.height > innerHeight) {
        top = anchorRect.top - tooltipRect.height - 10;
      }
      if (left + tooltipRect.width / 2 > innerWidth) {
        left = innerWidth - tooltipRect.width - 8;
      } else if (left - tooltipRect.width / 2 < 0) {
        left = 8 + tooltipRect.width / 2;
      }
      setStyle({
        position: 'fixed',
        top: Math.max(top, 8),
        left: left - tooltipRect.width / 2,
        zIndex: 9999,
        pointerEvents: 'auto',
        transition: 'opacity 0.18s cubic-bezier(.4,0,.2,1)',
      });
    }
  }, [visible, anchorRect, content]);

  useEffect(() => {
    if (!visible) return;
    const handleScroll = () => onClose && onClose();
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [visible, onClose]);

  if (!visible || !anchorRect) return null;
  return ReactDOM.createPortal(
    <div
      ref={tooltipRef}
      style={{
        ...style,
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 10,
        // boxShadow removed
        padding: 0,
        minWidth: 240,
        maxWidth: 340,
        color: '#222',
        fontSize: 15,
        lineHeight: 1.6,
        pointerEvents: 'auto',
        opacity: visible ? 1 : 0,
      }}
      onMouseLeave={onClose}
      onClick={onClose}
    >
      {content}
    </div>,
    document.body
  );
}

function AbTestChart({ ticketInfo, refreshCount }) {
  // Generate placeholder chart data for loading state
  const placeholderChartData = useMemo(() => {
    const metricTypes = [
      'date_metrics',
      'cohort_metrics',
      'avg_action_metrics',
      'conversion_metrics',
      'custom_metrics',
    ];
    return metricTypes.reduce((acc, type) => {
      const metrics = (ticketInfo[type] || '').split(',').filter(Boolean);
      const variants = (ticketInfo.variant || '').split(',').filter(Boolean);
      acc[type] = metrics.reduce((obj, metric) => {
        obj[metric] = {
          metric_name: metric,
          variants: variants.map(() => ({})),
        };
        return obj;
      }, {});
      return acc;
    }, {});
  }, [ticketInfo]);

  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const [selectedChartZoomIn, setSelectedChartZoomIn] = useState(null);
  const [tableMode, setTableMode] = useState(false);

  // Tooltip state (chỉ 1 tooltip duy nhất)
  const [tooltipState, setTooltipState] = useState({
    visible: false,
    content: '',
    anchorRect: null,
    key: '',
  });

  // Calculate chart data for Plotly and table
  const calculatedChartData = useMemo(() => {
    const result = {};
    for (const metricType in chartData) {
      result[metricType] = {};
      const sortedMetricIds = Object.keys(chartData[metricType] || {}).sort((a, b) => {
        const nameA = (chartData[metricType][a]?.metric_name || '').toLowerCase();
        const nameB = (chartData[metricType][b]?.metric_name || '').toLowerCase();
        return nameA.localeCompare(nameB);
      });
      for (const metricId of sortedMetricIds) {
        const metricObj = chartData[metricType][metricId];
        const variants = metricObj.variants;
        if (!variants) {
          result[metricType][metricId] = metricObj;
          continue;
        }
        // Prepare data for chart
        const diffs = variants.map(item => item.diff);
        const labels = variants.map(item => item.variant + '\u200e');
        const left_values = variants.map(item => (item.ci_95_pct || [null, null])[0]);
        const right_values = variants.map(item => (item.ci_95_pct || [null, null])[1]);
        const p_values = variants.map(item => item.is_significant);
        const maxValue = Math.max(...[...left_values, ...right_values].map(Math.abs));
        const maxValueLittle = maxValue / 2;
        // Bar chart traces
        const makeBar = (name, colorArr) => ({
          type: 'bar', orientation: 'h', y: labels, x: [], base: [], marker: { color: [] }, name, hoverinfo: 'none', showlegend: false,
        });
        const bar_left = makeBar('Left');
        const bar_right = makeBar('Right');
        const annotations = [];
        for (let i = 0; i < labels.length; i++) {
          const lv = left_values[i], cv = diffs[i], rv = right_values[i], p = p_values[i];
          // Color palette
          let light = '#EEEEEE', dark = '#DDDDDD';
          if (p) {
            if (cv >= 0) { light = '#bbf7d0'; dark = '#22c55e'; }
            else { light = '#fecaca'; dark = '#ef4444'; }
          }
          bar_left.x.push(Math.abs(cv - lv));
          bar_left.base.push(Math.min(lv, cv));
          bar_left.marker.color.push(light);
          bar_right.x.push(Math.abs(rv - cv));
          bar_right.base.push(Math.min(cv, rv));
          bar_right.marker.color.push(dark);
          // Annotations
          const percent = v => (v * 100).toFixed(2) + '%';
          annotations.push({ x: lv, y: labels[i], text: percent(lv), showarrow: false, font: { color: '#64748b', size: 11 }, xanchor: 'right' });
          annotations.push({ x: cv, y: labels[i], text: percent(cv), showarrow: false, font: { color: '#0f172a', size: 13, weight: 'bold' }, xanchor: 'center', yanchor: 'middle' });
          annotations.push({ x: rv, y: labels[i], text: percent(rv), showarrow: false, font: { color: '#64748b', size: 11 }, xanchor: 'left' });
        }
        // Format for table
        const formatted = variants.map(item => {
          try {
            const formatArr = arr => arr?.map(x => x?.toFixed(4));
            return {
              variant: item.variant,
              total_installs: item.total_installs,
              metric_value: item.metric_value,
              treatment_mean: item.treatment_mean?.toFixed(4),
              baseline_mean: item.baseline_mean?.toFixed(4),
              diff: item.diff?.toFixed(4),
              t_stat: item.t_stat?.toFixed(4),
              p_value: item.p_value?.toFixed(4),
              ci_95_pct: formatArr(item.ci_95_pct),
              ci_99_pct: formatArr(item.ci_99_pct),
              is_significant: item.is_significant,
            };
          } catch {
            return {};
          }
        });
        result[metricType][metricId] = {
          raw_data: { variants: formatted },
          metric_name: metricObj.metric_name,
          labels,
          data: [bar_left, bar_right],
          layout: {
            barmode: 'overlay',
            xaxis: {
              zeroline: false, showgrid: true, tickformat: ',.0%', constraintoward: 'center',
              range: [-maxValue - maxValueLittle, maxValue + maxValueLittle],
              title: 'Difference (%)', gridcolor: '#e5e7eb', linecolor: '#6366f1', tickfont: { color: '#64748b', size: 12 },
            },
            yaxis: { automargin: true, tickfont: { color: '#64748b', size: 13 } },
            shapes: [{ type: 'line', x0: 0, x1: 0, y0: -0.5, y1: labels.length - 0.5, line: { color: '#6366f1', width: 2, dash: 'dash' } }],
            annotations,
            margin: { l: 20, r: 20, t: 20, b: 40 },
            width: 230,
            height: 80 + labels.length * 30,
            paper_bgcolor: '#f8fafc', plot_bgcolor: '#f8fafc', font: { family: 'Inter, sans-serif' },
          },
        };
      }
    }
    return result;
  }, [chartData]);

  // Fetch chart data from API
  useEffect(() => {
    let ignore = false;
    const fetchChartData = async () => {
      setFetchingChartData(true);
      setChartData(placeholderChartData);
      const base_url = window.env.API_URL;
      let url = `${base_url}/api/ab-test/custom-report/metrics-variant-comparision_v2?id=${ticketInfo.id}`;
      if (refreshCount !== 0) url += '&refresh=true';
      try {
        const token = localStorage.getItem('userToken');
        const response = await fetch(url, {
          headers: token ? { 'Authorization': `Token ${token}` } : {},
        });
        const data = await response.json();
        if (!ignore) {
          if (response.ok) setChartData(data.charts);
          else setError(data);
          setFetchingChartData(false);
        }
      } catch {
        if (!ignore) {
          setError('Error fetching chart data');
          setFetchingChartData(false);
        }
      }
    };
    fetchChartData();
    return () => { ignore = true; };
    // eslint-disable-next-line
  }, [ticketInfo, refreshCount, placeholderChartData]);


  // Format metric type for breadcrumb
  const fmtMetricType = useCallback((metricType) => {
    const map = {
      activity_metric: 'Activity Metric',
      cohort_metric: 'Cohort Metric',
      avg_event_metric: 'Average Event Metric',
      cvr_event_metric: 'CVR Event Metric',
      custom_metric: 'Custom Metric',
    };
    return map[metricType] || metricType;
  }, []);

  return (
    <div className="flex flex-col gap-y-4 animate-fade">
      <div className='flex justify-end items-center'>
        <div className="inline-flex rounded-lg border border-indigo-300 overflow-hidden shadow-sm">
          <button
            className={`w-28 px-2 py-1 text-sm font-semibold flex items-center gap-2 focus:outline-none transition-all duration-350
              ${!tableMode ? 'bg-blue-500 text-white' : 'bg-white text-blue-500 hover:bg-blue-100'}
              rounded-l-lg border-r border-indigo-300`}
            style={{ borderRightWidth: '1px' }}
            onClick={() => setTableMode(false)}
          >
            <i className="pi pi-chart-bar" />
            Chart
          </button>
          <button
            className={`w-28 px-2 py-1 text-sm font-semibold flex items-center gap-2 focus:outline-none transition-all duration-350
              ${tableMode ? 'bg-blue-500 text-white' : 'bg-white text-blue-500 hover:bg-blue-100'}
              rounded-r-lg`}
            onClick={() => setTableMode(true)}
          >
            <i className="pi pi-table" />
            Summary
          </button>
        </div>
      </div>
      <div className="relative min-h-[200px]">
        {/* Only render one tab content at a time, so parent always wraps children */}
        { !tableMode ? (
          <div style={{ minHeight: 200 }}>
            <Accordion multiple activeIndex={[0, 1, 2, 3, 4]}>
              {Object.entries(calculatedChartData).map(([metricType, value]) => (
                <AccordionTab
                  key={metricType}
                  header={
                    <span className="flex items-center gap-2 text-lg font-semibold text-indigo-700 dark:text-indigo-300">
                      <i className="pi pi-chart-bar" /> {metricType}
                    </span>
                  }
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 w-full">
                    <div className='flex justify-center w-full col-span-full'>
                      {Object.entries(value).length == 0 ? "No data." : null}
                    </div>
                    {Object.entries(value).map(([metricName, value]) => (
                      <div
                        key={metricName}
                        className="bg-white dark:bg-gray-900 shadow-xl rounded-2xl border border-gray-200 
                        dark:border-gray-700 p-5 transition-transform duration-200 hover:scale-105 
                        hover:shadow-1xl relative flex flex-col items-center overflow-hidden"
                      >
                        <InsetSpinner loading={fetchingChartData} />
                        <div className="w-full flex mb-3 items-center justify-between">
                          <h3 className="text-sm font-semibold text-gray-800 dark:text-white overflow-hidden text-left flex-1">
                            {value.metric_name}
                          </h3>
                          <button
                            className="pi pi-search-plus ml-2 rounded-full transition-all duration-200 hover:bg-indigo-100 dark:hover:bg-indigo-900 hover:scale-125 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            onClick={() => setSelectedChartZoomIn({
                              label: metricType + " > " + value.metric_name,
                              rawData: value.raw_data,
                              metricType: metricType,
                              metricId: metricName,
                            })}
                            title="Zoom In"
                            style={{ display: 'flex', alignItems: 'center', border: 'none', background: 'none', cursor: 'pointer' }}
                          >
                          </button>
                        </div>
                        {value.error ? (
                          <div className="text-red-500">{value.error}<br />{value.message}</div>
                        ) : (
                          <div className="flex justify-center items-center w-full">
                            <div
                              style={{
                                width: '100%',
                                minWidth: 0,
                                margin: '0 auto',
                                display: 'flex',
                                justifyContent: 'center',
                              }}
                            >
                              <Plot
                                data={value.data.map((trace, idx) => ({
                                  ...trace,
                                  // Add custom hovertemplate for all bars
                                  hoverinfo: 'x+y+text',
                                  hovertemplate:
                                    idx === 0
                                      ? 'Variant: %{y}<br>Left: %{base:.2%} → %{x:.2%}<extra></extra>'
                                      : 'Variant: %{y}<br>Right: %{base:.2%} → %{x:.2%}<extra></extra>',
                                }))}
                                layout={value.layout}
                                useResizeHandler={true}
                                config={{
                                  displaylogo: false,
                                  responsive: true,
                                  modeBarButtonsToRemove: [
                                    'sendDataToCloud', 'autoScale2d', 'resetScale2d', 'select2d', 'lasso2d'
                                  ]
                                }}
                                style={{
                                  width: '100%', height: value.layout.height, minWidth: 0,
                                  minHeight: value.layout.height,
                                  maxHeight: value.layout.height
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </AccordionTab>
              ))}
            </Accordion>
          </div>
        ) : (
          <div style={{ minHeight: 200 }}>
            <Accordion multiple activeIndex={[0, 1, 2, 3, 4]}>
              {Object.entries(calculatedChartData).map(([metricType, value]) => {
                // Lấy tất cả các variant cho metricType này
                const allVariants = Array.from(new Set(
                  Object.values(value).flatMap(v => (v.raw_data?.variants || []).map(x => x.variant))
                ));
                return (
                  <AccordionTab
                    key={metricType}
                    header={
                      <span className="flex items-center gap-2 text-lg font-semibold text-indigo-700 dark:text-indigo-300">
                        <i className="pi pi-chart-bar" /> {metricType}
                      </span>
                    }
                  >
                    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                      <table className="min-w-max w-fit text-sm">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                            <th className="min-w-32 px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap">Metric</th>
                            <th className="min-w-56 px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap">Baseline</th>
                            {allVariants.map(variant => (
                              <th key={variant} className="min-w-56 px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap">Variant {variant}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(value).map(([metricName, metricValue], rowIdx) => {
                            let baselineMean = '-';
                            if (metricValue.raw_data?.variants && metricValue.raw_data.variants.length > 0) {
                              const v0 = metricValue.raw_data.variants[0];
                              if (v0 && v0.baseline_mean !== undefined) {
                                const isPercentMetric = metricName.startsWith('retention') || metricType === 'cvr_event_metric' || metricName === 'app_remove';
                                if (isPercentMetric) {
                                  baselineMean = (parseFloat(v0.baseline_mean) * 100).toFixed(2) + '%';
                                } else {
                                  baselineMean = parseFloat(v0.baseline_mean).toFixed(2);
                                }
                              }
                            }
                            return (
                              <tr key={metricName} className={rowIdx % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800"}>
                                <td className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 font-medium text-gray-900 dark:text-white whitespace-nowrap text-left align-middle">
                                  {metricValue.metric_name}
                                </td>
                                <td className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 text-center font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900 align-middle">
                                  {baselineMean}
                                </td>
                                {allVariants.map(variant => {
                                  const v = (metricValue.raw_data?.variants || []).find(x => x.variant === variant);
                                  let color = 'text-gray-700 dark:text-gray-200';
                                  let bg = '';
                                  let border = '';
                                  if (v?.is_significant) {
                                    if (parseFloat(v.diff) >= 0) {
                                      color = 'text-green-600 dark:text-green-400';
                                      bg = 'bg-green-50 dark:bg-green-900';
                                      border = 'border-green-200 dark:border-green-700';
                                    } else {
                                      color = 'text-red-600 dark:text-red-400';
                                      bg = 'bg-red-50 dark:bg-red-900';
                                      border = 'border-red-200 dark:border-red-700';
                                    }
                                  } else {
                                    bg = 'bg-gray-50 dark:bg-gray-800';
                                    border = 'border-gray-100 dark:border-gray-800';
                                  }
                                  // Tooltip content (JSX, hiện đại, tối giản, trực quan)
                                  let tooltip = null;
                                  if (v) {
                                    let baselineTooltip = '-';
                                    let treatmentTooltip = '-';
                                    let ci95Tooltip = ['-', '-'];
                                    let ci99Tooltip = ['-', '-'];
                                    const isPercentMetric = metricName.startsWith('retention') || metricType === 'cvr_event_metric' || metricName === 'app_remove';
                                    if (v.baseline_mean !== undefined) {
                                      if (isPercentMetric) {
                                        baselineTooltip = (parseFloat(v.baseline_mean) * 100).toFixed(2) + '%';
                                      } else {
                                        baselineTooltip = parseFloat(v.baseline_mean).toFixed(2);
                                      }
                                    }
                                    if (v.treatment_mean !== undefined) {
                                      if (isPercentMetric) {
                                        treatmentTooltip = (parseFloat(v.treatment_mean) * 100).toFixed(2) + '%';
                                      } else {
                                        treatmentTooltip = parseFloat(v.treatment_mean).toFixed(2);
                                      }
                                    }
                                    if (v.ci_95_pct && Array.isArray(v.ci_95_pct)) {
                                      ci95Tooltip = v.ci_95_pct.map(val => (parseFloat(val) * 100).toFixed(2) + '%');
                                    }
                                    if (v.ci_99_pct && Array.isArray(v.ci_99_pct)) {
                                      ci99Tooltip = v.ci_99_pct.map(val => (parseFloat(val) * 100).toFixed(2) + '%');
                                    }
                                    tooltip = (
                                      <div style={{padding: '18px 20px 14px 20px', minWidth: 220, maxWidth: 340, fontFamily: 'Inter, sans-serif'}}>
                                        <div style={{fontWeight: 600, fontSize: 16, color: '#1e293b', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8}}>
                                          <svg width="18" height="18" style={{marginRight: 4}} viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" stroke="#6366f1" strokeWidth="2"/><text x="50%" y="55%" textAnchor="middle" fill="#6366f1" fontSize="11" fontWeight="bold" dy=".3em">i</text></svg>
                                          {metricValue.metric_name}
                                        </div>
                                        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10}}>
                                          <div style={{flex: 1}}>
                                            <div style={{fontSize: 13, color: '#64748b'}}>Baseline</div>
                                            <div style={{fontWeight: 500, color: '#0f172a', fontSize: 15}}>{baselineTooltip}</div>
                                          </div>
                                          <div style={{flex: 1}}>
                                            <div style={{fontSize: 13, color: '#64748b'}}>Treatment</div>
                                            <div style={{fontWeight: 500, color: '#0f172a', fontSize: 15}}>{treatmentTooltip}</div>
                                          </div>
                                        </div>
                                        <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10}}>
                                          <div style={{fontSize: 13, color: '#64748b'}}>Diff</div>
                                          <div style={{fontWeight: 600, fontSize: 16, color: parseFloat(v.diff) > 0 ? '#22c55e' : (parseFloat(v.diff) < 0 ? '#ef4444' : '#64748b')}}>
                                            { (parseFloat(v.diff) * 100).toFixed(2) + '%' }
                                            {v.is_significant && (
                                              parseFloat(v.diff) > 0 ? (
                                                <svg width="16" height="16" style={{marginLeft: 4, display: 'inline'}} viewBox="0 0 20 20" fill="none"><path d="M10 15V5M10 5L5 10M10 5L15 10" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                              ) : (
                                                <svg width="16" height="16" style={{marginLeft: 4, display: 'inline'}} viewBox="0 0 20 20" fill="none"><path d="M10 5v10M10 15l5-5M10 15l-5-5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                              )
                                            )}
                                          </div>
                                          <span style={{fontSize: 12, color: '#64748b', fontWeight: 500, marginLeft: 6, display: 'inline-flex', alignItems: 'center', gap: 4}}>
                                            {v.is_significant ? (
                                              <>
                                                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" style={{marginLeft: 2, display: 'inline'}}><circle cx="10" cy="10" r="9" stroke="#22c55e" strokeWidth="2"/><path d="M6 10.5l2.5 2.5 5-5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                                Significant
                                              </>
                                            ) : (
                                              <>
                                                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" style={{marginLeft: 2, display: 'inline'}}><circle cx="10" cy="10" r="9" stroke="#ef4444" strokeWidth="2"/><path d="M7 7l6 6M13 7l-6 6" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/></svg>
                                                Not significant
                                              </>
                                            )}
                                          </span>
                                        </div>
                                        <div style={{display: 'grid', gridTemplateColumns: 'auto 1fr', rowGap: 4, columnGap: 12, fontSize: 13, color: '#475569'}}>
                                          <div>T Stat</div><div style={{color: '#0f172a'}}>{v.t_stat}</div>
                                          <div>P Value</div><div style={{color: '#0f172a'}}>{v.p_value}</div>
                                          <div>CI 95%</div><div style={{color: '#0f172a'}}>[{ci95Tooltip[0]}, {ci95Tooltip[1]}]</div>
                                          <div>CI 99%</div><div style={{color: '#0f172a'}}>[{ci99Tooltip[0]}, {ci99Tooltip[1]}]</div>
                                        </div>
                                      </div>
                                    );
                                  }
                                  // Format for cell: Treatment mean (Diff) + arrow (arrow to the right, all inline)
                                  let cellContent = '-';
                                  if (v) {
                                    const isPercentMetric = metricName.startsWith('retention') || metricType === 'cvr_event_metric' || metricName === 'app_remove';
                                    let treatment = '-';
                                    let diff = '-';
                                    if (v.treatment_mean !== undefined) {
                                      treatment = isPercentMetric ? (parseFloat(v.treatment_mean) * 100).toFixed(2) + '%' : parseFloat(v.treatment_mean).toFixed(2);
                                    }
                                    if (v.diff !== undefined) {
                                      diff = (parseFloat(v.diff) * 100).toFixed(2) + '%';
                                    }
                                    let arrow = '';
                                    let arrowColor = '#9ca3af'; // gray-400
                                    if (v.is_significant) {
                                      if (parseFloat(v.diff) > 0) arrowColor = '#22c55e'; // green-500
                                      else if (parseFloat(v.diff) < 0) arrowColor = '#ef4444'; // red-500
                                    }
                                    if (v.diff !== undefined && !isNaN(parseFloat(v.diff))) {
                                      if (parseFloat(v.diff) > 0) {
                                        arrow = `<span style='display:inline-flex;align-items:center;margin-left:6px;vertical-align:middle;'><svg width='14' height='14' style='display:inline;vertical-align:middle;' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M10 15V5M10 5L5 10M10 5L15 10' stroke='${arrowColor}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg></span>`;
                                      } else if (parseFloat(v.diff) < 0) {
                                        arrow = `<span style='display:inline-flex;align-items:center;margin-left:6px;vertical-align:middle;'><svg width='14' height='14' style='display:inline;vertical-align:middle;' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M10 5v10M10 15l5-5M10 15l-5-5' stroke='${arrowColor}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg></span>`;
                                      }
                                    }
                                    cellContent = `<span style='display:inline-flex;align-items:center;gap:2px;'>${treatment} <span class='text-gray-400 text-xs' style='margin-left:2px;'>(${diff})</span>${arrow}</span>`;
                                  }

                                  // Key duy nhất cho cell
                                  const cellKey = `${metricType}__${metricName}__${variant}`;

                                  // Sự kiện hover để show/hide tooltip, lấy anchorRect từ event
                                  const handleShowTooltip = (e) => {
                                    setTooltipState({
                                      visible: true,
                                      content: tooltip,
                                      anchorRect: e.currentTarget.getBoundingClientRect(),
                                      key: cellKey,
                                    });
                                  };
                                  const handleHideTooltip = () => {
                                    setTooltipState(prev => prev.visible ? { ...prev, visible: false } : prev);
                                  };

                                  return (
                                    <td
                                      key={variant}
                                      className={`px-4 py-3 border-b text-center font-semibold align-middle relative transition-colors duration-200 ${color} ${bg} ${border} ${styles.tooltipCell}`}
                                      style={{ cursor: v ? 'pointer' : 'default', minWidth: 120 }}
                                      onMouseEnter={v ? handleShowTooltip : undefined}
                                      onMouseLeave={v ? handleHideTooltip : undefined}
                                    >
                                      {v ? (
                                        <span dangerouslySetInnerHTML={{ __html: cellContent }} />
                                      ) : (
                                        '-'
                                      )}
                                    </td>
                                  );
                                })}
            {/* Tooltip portal chỉ render 1 lần ngoài tbody */}
            <PortalTooltip
              visible={tooltipState.visible}
              content={tooltipState.content}
              anchorRect={tooltipState.anchorRect}
              onClose={() => setTooltipState(prev => prev.visible ? { ...prev, visible: false } : prev)}
            />
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      {Object.entries(value).length === 0 && (
                        <div className="text-center text-gray-400 py-4">No data.</div>
                      )}
                    </div>
                  </AccordionTab>
                );
              })}
            </Accordion>
          </div>
        )}
      </div>

      <Dialog
        header={
          <BreadCrumb
            model={[
              { label: fmtMetricType(selectedChartZoomIn?.metricType) },
              { label: selectedChartZoomIn?.metricId }
            ]}
            pt={{
              root: {
                className: "border-none",
              },
            }}
          />
        }
        visible={!!selectedChartZoomIn}
        onHide={() => setSelectedChartZoomIn(null)}
        style={{ width: '90vw', maxWidth: 1400 }}
        className="rounded-xl"
        draggable={false}
        resizable={false}
        dismissableMask
      >
        <ZoomInChart
          ticketInfo={ticketInfo}
          rawChartData={selectedChartZoomIn?.rawData}
          metricType={selectedChartZoomIn?.metricType}
          metricId={selectedChartZoomIn?.metricId}
        />
      </Dialog>

      {error && (
        <ErrorMessage
          message={error}
          onClose={() => setError(null)}
          duration={10000}
        />
      )}
    </div>
  );
}

export default AbTestChart;
