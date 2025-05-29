import { useEffect, useState } from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import Plot from 'react-plotly.js';
import ErrorMessage from '../../../ErrorMessage';
import ZoomInChart from './ZoomInChart';
import InsetSpinner from '../../../InsetSpinner'

function AbTestChart({ ticketInfo, refreshCount }) {
  const placeholderChartData = [
    "date_metrics",
    "avg_action_metrics",
    "cohort_metrics",
    "custom_metrics",
    "conversion_metrics"
  ].reduce((o, item) => {
    const metric_ls = ticketInfo[item].split(",")
    o[item] = metric_ls.reduce((o, metric) => {
      const a = ticketInfo.variant.split(",")
      o[metric] = {
        metric_name: metric,
        variants: a.slice(0, a.length - 1).map(item => ({}))
      }
      return o
    }, {});
    return o
  }, {});

  const [chartData, setChartData] = useState(placeholderChartData);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const [selectedChartZoomIn, setSelectedChartZoomIn] = useState(null);

  // Calculate chart data for Plotly
  const calculatedChartData = () => {
    const calculatedData = {};
    for (const metricType in chartData) {
      calculatedData[metricType] = {};
      for (const metricName in chartData[metricType]) {
        const variants = chartData[metricType][metricName].variants;
        if (!variants) {
          calculatedData[metricType][metricName] = chartData[metricType][metricName];
          continue;
        }
        const diffs = variants.map((item) => item.diff);
        const labels = variants.map(item => item.variant + "‎");
        const left_values = variants.map(item => (item.ci_95_pct || [null, null])[0]);
        const center_values = diffs;
        const right_values = variants.map(item => (item.ci_95_pct || [null, null])[1]);
        const p_values = variants.map(item => item.is_significant);

        const maxValue = Math.max(...[...left_values, ...right_values].map(Math.abs));
        const maxValueLittle = maxValue / 2;

        const bar_left = {
          type: 'bar',
          orientation: 'h',
          y: labels,
          x: [],
          base: [],
          marker: { color: [] },
          name: 'Left',
          hoverinfo: 'none',
          showlegend: false,
        };

        const bar_right = {
          type: 'bar',
          orientation: 'h',
          y: labels,
          x: [],
          base: [],
          marker: { color: [] },
          name: 'Right',
          hoverinfo: 'none',
          showlegend: false,
        };

        const annotations = [];

        for (let i = 0; i < labels.length; i++) {
          const lv = left_values[i];
          const cv = center_values[i];
          const rv = right_values[i];
          const p = p_values[i];

          // Color palette
          let light = '#EEEEEE', dark = '#DDDDDD'; // blue for modern look
          if (p) {
            if (cv >= 0) {
              light = '#bbf7d0';
              dark = '#22c55e';
            } else {
              light = '#fecaca';
              dark = '#ef4444';
            }
          }

          // Left bar
          bar_left.x.push(Math.abs(cv - lv));
          bar_left.base.push(Math.min(lv, cv));
          bar_left.marker.color.push(light);

          // Right bar
          bar_right.x.push(Math.abs(rv - cv));
          bar_right.base.push(Math.min(cv, rv));
          bar_right.marker.color.push(dark);

          // Text
          annotations.push({
            x: lv, y: labels[i], text: (lv * 100).toFixed(2) + "%",
            showarrow: false, font: { color: '#64748b', size: 11 }, xanchor: 'right'
          });
          annotations.push({
            x: cv, y: labels[i], text: (cv * 100).toFixed(2) + "%",
            showarrow: false, font: { color: '#0f172a', size: 13, weight: 'bold' }, xanchor: 'center', yanchor: 'top'
          });
          annotations.push({
            x: rv, y: labels[i], text: (rv * 100).toFixed(2) + "%",
            showarrow: false, font: { color: '#64748b', size: 11 }, xanchor: 'left'
          });
        }

        calculatedData[metricType][metricName] = {
          raw_data: chartData[metricType][metricName],
          metric_name: chartData[metricType][metricName].metric_name,
          labels: labels,
          data: [bar_left, bar_right],
          layout: {
            barmode: 'overlay',
            xaxis: {
              zeroline: false,
              showgrid: true,
              tickformat: ',.0%',
              constraintoward: 'center',
              range: [-maxValue - maxValueLittle, maxValue + maxValueLittle],
              title: 'Difference (%)',
              gridcolor: '#e5e7eb',
              linecolor: '#6366f1',
              tickfont: { color: '#64748b', size: 12 }
            },
            yaxis: {
              automargin: true,
              tickfont: { color: '#64748b', size: 13 }
            },
            shapes: [{
              type: 'line',
              x0: 0, x1: 0,
              y0: -0.5, y1: labels.length - 0.5,
              line: { color: '#6366f1', width: 2, dash: 'dash' }
            }],
            annotations: annotations,
            margin: { l: 60, r: 20, t: 20, b: 40 },
            // width removed for responsive
            height: labels.length * 70,
            paper_bgcolor: '#f8fafc',
            plot_bgcolor: '#f8fafc',
            font: { family: 'Inter, sans-serif' }
          }
        };
      }
    }
    return calculatedData;
  };

  useEffect(() => {
    const fetchChartData = async () => {
      if (fetchingChartData) return;
      try {
        setFetchingChartData(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report/metrics-variant-comparision_v2`;
        url_builder += `?id=${ticketInfo.id}`
        if (refreshCount != 0) {
          url_builder += "&refresh=true"
        }
        const response = await fetch(url_builder);
        const data = await response.json();
        if (!response.ok) {
          setError(data);
          setFetchingChartData(false)
          return;
        } else {
          setChartData(data.charts);
        }
        setFetchingChartData(false);
      } catch (error) {
        setError('Error fetching chart data');
        setFetchingChartData(false);
      }
    };
    fetchChartData();
    // eslint-disable-next-line
  }, [ticketInfo, refreshCount]);

  return (
    <div className="flex flex-col gap-y-4 animate-fade">
      <Accordion multiple activeIndex={[0, 1, 2, 3, 4]}>
        {Object.entries(calculatedChartData()).map(([metricType, value]) => (
          <AccordionTab
            key={metricType}
            header={
              <span className="flex items-center gap-2 text-lg font-semibold text-indigo-700 dark:text-indigo-300">
                <i className="pi pi-chart-bar" /> {metricType}
              </span>
            }
          >
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {Object.entries(value).map(([metricName, value]) => (
                <div
                  key={metricName}
                  className="bg-white dark:bg-gray-900 shadow-xl rounded-2xl border border-gray-200 
                  dark:border-gray-700 p-5 transition-transform duration-200 hover:scale-105 
                  hover:shadow-2xl relative flex flex-col items-center overflow-hidden"
                >
                  <InsetSpinner loading={fetchingChartData}/>
                  <div className="flex justify-between items-center mb-3 w-full">
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-white">{value.metric_name}</h3>
                    <button
                      className="p-2 rounded-full transition-all duration-200 hover:bg-indigo-100 dark:hover:bg-indigo-900 hover:scale-125 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                      onClick={() => setSelectedChartZoomIn({
                        label: metricType + " > " + metricName,
                        rawData: value.raw_data,
                        metricType: metricType,
                        metricId: metricName,
                      })}
                      title="Zoom In"
                      style={{ display: 'flex', alignItems: 'center', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <circle cx="11" cy="11" r="7" strokeWidth="2" />
                        <line x1="16.5" y1="16.5" x2="21" y2="21" strokeWidth="2" strokeLinecap="round" />
                        <line x1="11" y1="8" x2="11" y2="14" strokeWidth="2" strokeLinecap="round" />
                        <line x1="8" y1="11" x2="14" y2="11" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                  {value.error ? (
                    <div className="text-red-500">{value.error}<br />{value.message}</div>
                  ) : (
                    <div className="flex justify-center items-center w-full" style={{ minHeight: value.layout.height }}>
                      <div
                        style={{
                          width: '100%',
                          maxWidth: 380,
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
                          layout={{
                            ...value.layout,
                            autosize: true,
                            width: undefined,
                            height: value.layout.height,
                            // Move bold diff value to center of the bar
                            annotations: value.layout.annotations.map(a => {
                              // Only adjust the bold diff value (center value)
                              if (
                                a.font &&
                                a.font.weight === 'bold'
                              ) {
                                // Find left and right annotation for this y
                                const left = value.layout.annotations.find(
                                  an => an.y === a.y && an.x !== a.x && an.xanchor === 'right'
                                );
                                const right = value.layout.annotations.find(
                                  an => an.y === a.y && an.x !== a.x && an.xanchor === 'left'
                                );
                                if (left && right) {
                                  // Place at the center between left.x and right.x
                                  return {
                                    ...a,
                                    x: (left.x + right.x) / 2,
                                    y: a.y,
                                    xanchor: 'center',
                                    yanchor: 'middle'
                                  };
                                }
                              }
                              return a;
                            }),
                          }}
                          useResizeHandler={true}
                          config={{
                            displaylogo: false,
                            responsive: true,
                            modeBarButtonsToRemove: [
                              'sendDataToCloud', 'autoScale2d', 'resetScale2d', 'select2d', 'lasso2d'
                            ]
                          }}
                          style={{ width: '100%', height: value.layout.height, minWidth: 0 }}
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

      <Dialog
        header={selectedChartZoomIn?.label}
        visible={!!selectedChartZoomIn}
        onHide={() => setSelectedChartZoomIn(null)}
        style={{ width: '90vw', maxWidth: 1400 }}
        className="rounded-2xl"
        draggable={false}
        resizable={false}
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