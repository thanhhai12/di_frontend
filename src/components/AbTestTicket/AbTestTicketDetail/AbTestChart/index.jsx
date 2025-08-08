import { useEffect, useState, useMemo, useCallback } from 'react';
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
      acc[type] = metrics.reduce((obj, metric) => {
        const variants = (ticketInfo.variant || '').split(',').filter(Boolean);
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

  // Calculate chart data for Plotly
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
        const bar_left = {
          type: 'bar', orientation: 'h', y: labels, x: [], base: [], marker: { color: [] }, name: 'Left', hoverinfo: 'none', showlegend: false,
        };
        const bar_right = {
          type: 'bar', orientation: 'h', y: labels, x: [], base: [], marker: { color: [] }, name: 'Right', hoverinfo: 'none', showlegend: false,
        };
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
          annotations.push({ x: lv, y: labels[i], text: (lv * 100).toFixed(2) + '%', showarrow: false, font: { color: '#64748b', size: 11 }, xanchor: 'right' });
          annotations.push({ x: cv, y: labels[i], text: (cv * 100).toFixed(2) + '%', showarrow: false, font: { color: '#0f172a', size: 13, weight: 'bold' }, xanchor: 'center', yanchor: 'middle' });
          annotations.push({ x: rv, y: labels[i], text: (rv * 100).toFixed(2) + '%', showarrow: false, font: { color: '#64748b', size: 11 }, xanchor: 'left' });
        }
        // Format for table
        const formatted = variants.map(item => {
          try {
            return {
              variant: item.variant,
              treatment_mean: item.treatment_mean?.toFixed(4),
              baseline_mean: item.baseline_mean?.toFixed(4),
              diff: item.diff?.toFixed(4),
              t_stat: item.t_stat?.toFixed(4),
              p_value: item.p_value?.toFixed(4),
              ci_95_pct: item.ci_95_pct?.map(x => x?.toFixed(4)),
              ci_99_pct: item.ci_99_pct?.map(x => x?.toFixed(4)),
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
        const response = await fetch(url);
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
    switch (metricType) {
      case 'activity_metric': return 'Activity Metric';
      case 'cohort_metric': return 'Cohort Metric';
      case 'avg_event_metric': return 'Average Event Metric';
      case 'cvr_event_metric': return 'CVR Event Metric';
      case 'custom_metric': return 'Custom Metric';
      default: return metricType;
    }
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
                        <div className="w-[25
                        0px] flex mb-3 items-center justify-between">
                          <h3 className="text-sm font-semibold text-gray-800 dark:text-white overflow-hidden">{value.metric_name}</h3>
                          <button
                            className="pi pi-search-plus mr-2 rounded-full transition-all duration-200 hover:bg-indigo-100 dark:hover:bg-indigo-900 hover:scale-125 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-400"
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
                    <table className="min-w-max w-fit border border-gray-200 dark:border-gray-700 rounded-xl shadow bg-white dark:bg-gray-900">
                      <thead>
                        <tr>
                          <th className="min-w-[200px] px-3 py-2 border-b border-gray-200 dark:border-gray-700 text-left bg-gray-50 dark:bg-gray-800">Metric</th>
                          <th className="min-w-[200px] px-3 py-2 border-b border-gray-200 dark:border-gray-700 text-center bg-gray-50 dark:bg-gray-800">Baseline</th>
                          {allVariants.map(variant => (
                            <th key={variant} className=" min-w-[200px] px-3 py-2 border-b border-gray-200 dark:border-gray-700 text-center bg-gray-50 dark:bg-gray-800">Variant {variant}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(value).map(([metricName, metricValue]) => {
                          // retention metrics: metricName startsWith 'retention'
                          // cvr_event_metric: metricType === 'cvr_event_metric'
                          // app_remove: metricName === 'app_remove'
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
                            <tr key={metricName}>
                              <td className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 font-medium text-gray-800 dark:text-white whitespace-nowrap">{metricValue.metric_name}</td>
                              <td className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 text-center text-blue-700 dark:text-blue-300 font-semibold bg-blue-50 dark:bg-blue-900">{baselineMean}</td>
                              {allVariants.map(variant => {
                                const v = (metricValue.raw_data?.variants || []).find(x => x.variant === variant);
                                let color = '#d1d5db'; // gray
                                let bg = 'bg-gray-100 dark:bg-gray-800';
                                if (v?.is_significant) {
                                  if (parseFloat(v.diff) >= 0) {
                                    color = '#22c55e'; bg = 'bg-green-100 dark:bg-green-900';
                                  } else {
                                    color = '#ef4444'; bg = 'bg-red-100 dark:bg-red-900';
                                  }
                                }
                                // Tooltip content (HTML)
                                let tooltip = '';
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
                                  tooltip = `
                                    <div style='text-align:left;'>
                                      <div style='margin-bottom:2px'><b>Diff:</b> ${(parseFloat(v.diff) * 100).toFixed(2)}%</div>
                                      <div style='margin-bottom:2px'><b>Treatment mean:</b> ${treatmentTooltip}</div>
                                      <div style='margin-bottom:2px'><b>Baseline mean:</b> ${baselineTooltip}</div>
                                      <div style='margin-bottom:2px'><b>T Stat:</b> ${v.t_stat}</div>
                                      <div style='margin-bottom:2px'><b>P Value:</b> ${v.p_value}</div>
                                      <div style='margin-bottom:2px'><b>CI 95%:</b> [${ci95Tooltip[0]}, ${ci95Tooltip[1]}]</div>
                                      <div style='margin-bottom:2px'><b>CI 99%:</b> [${ci99Tooltip[0]}, ${ci99Tooltip[1]}]</div>
                                      <div><b>Significant:</b> ${v.is_significant ? 'Yes' : 'No'}</div>
                                    </div>
                                  `;
                                }
                                return (
                                  <td
                                    key={variant}
                                    className={`px-3 py-2 border-b border-gray-100 dark:border-gray-800 text-center font-semibold ${styles.tooltipCell} ${bg}`}
                                    style={{ color, position: 'relative', cursor: v ? 'pointer' : 'default' }}
                                  >
                                    {v ? (parseFloat(v.diff) * 100).toFixed(2) + '%' : '-'}
                                    {v && (
                                      <span
                                        className={styles.customTooltip}
                                        dangerouslySetInnerHTML={{ __html: tooltip }}
                                      />
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {Object.entries(value).length === 0 && (
                      <div className="text-center text-gray-400 py-4">No data.</div>
                    )}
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