import { Chart } from 'primereact/chart';
import { useEffect, useState, useRef } from 'react';
import { Transition } from 'react-transition-group';
import { Button } from 'primereact/button';
import ErrorMessage from '../../../ErrorMessage';
import { Accordion, AccordionTab } from 'primereact/accordion';
import Plot from 'react-plotly.js';

function AbTestChart({ ticketInfo, refreshCount }) {
  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);

  const calculatedChartData = () => {
    const calculatedData = {}
    for (const metricType in chartData) {
      calculatedData[metricType] = {}
      for (const metricName in chartData[metricType]) {
        const variants = chartData[metricType][metricName].variants
        if (!variants) {
          calculatedData[metricType][metricName] = chartData[metricType][metricName]
          continue
        }
        const diffs = variants.map((item) => {
          return item.diff
        })

        const labels = variants.map(item => item.variant + "‎");
        const left_values = variants.map(item => item.ci_95_pct[0]);

        const center_values = diffs;
        const right_values = variants.map(item => item.ci_95_pct[1]);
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

          // Chọn màu
          let light = '#cccccc', dark = '#999999'; // default gray
          if (p) {
            if (cv >= 0) {
              light = '#b6e3b6';
              dark = '#197d30';
            } else {
              light = '#f5b6b6';
              dark = '#c92b2b';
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
            x: lv, y: labels[i], text: (lv * 100).toFixed(2) + "%", showarrow: false,
            font: { color: 'red', size: 10 }, xanchor: 'right'
          });
          annotations.push({
            x: cv, y: labels[i], text: (cv * 100).toFixed(2) + "%", showarrow: false,
            font: { color: 'black', size: 10 }, xanchor: 'center', yanchor: 'top'
          });
          annotations.push({
            x: rv, y: labels[i], text: (rv * 100).toFixed(2) + "%", showarrow: false,
            font: { color: 'green', size: 10 }, xanchor: 'left'
          });
        }

        calculatedData[metricType][metricName] = {
          labels: labels,
          data: [bar_left, bar_right],
          layout: {
            barmode: 'overlay',
            xaxis: {
              zeroline: false,
              showgrid: true,
              tickformat: ',.0%',
              constraintoward: 'center',
              range: [-maxValue - maxValueLittle, maxValue + maxValueLittle]
            },
            shapes: [{
              type: 'line',
              x0: 0, x1: 0,
              y0: -0.5, y1: labels.length - 0.5,
              line: { color: 'red', width: 2, dash: 'dash' }
            }],
            annotations: annotations,
            margin: { l: 25, r: 0, t: 0, b: 25 }
          }
        }
      }
    }
    return calculatedData
  }

  useEffect(() => {
    const fetchChartData = async () => {
      console.log("refreshCount", refreshCount);
      setChartData([])
      try {
        setFetchingChartData(true)

        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report/metrics-variant-comparision_v2`
        url_builder += `?id=${ticketInfo.id}`

        const response = await fetch(url_builder);
        const data = await response.json();
        if (!response.ok) {
          setError(JSON.stringify(data));
          return;
        } else {
          setChartData(data);
        }

        setFetchingChartData(false)
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchChartData();
  }, [ticketInfo, refreshCount]);

  return (
    <div className='flex flex-col gap-y-2 animate-fade'>
      <div className='text-lg'>
        {fetchingChartData ? "Loading Chart Data..." : Object.keys(chartData).length == 0 ? "No Chart Data." : ""}
      </div>
      <Accordion activeIndex={0}>
        {Object.entries(calculatedChartData()).map(([metricType, value]) => (
          <AccordionTab key={metricType} header={metricType}>
            <div className='flex gap-5 flex-wrap'>
              {Object.entries(value).map(([metricName, value]) => (
                <div
                  key={metricName}
                  className='bg-white dark:bg-gray-800 shadow-lg rounded-xl
                    border border-gray-200 dark:border-gray-700 p-3
                    transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                >
                  <h3 className="text-lg font-semibold mb-4">{metricName}</h3>
                  {value.error ?
                    <div>
                      {value.error}<br />
                      {value.message}
                    </div>
                    : <Plot
                      data={value.data}
                      layout={value.layout}
                      className={`w-[300px] h-[${value.labels.length * 75}px]`}
                    />
                  }
                </div>
              ))}
            </div>
          </AccordionTab>
        ))
        }
      </Accordion>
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