import { Chart } from 'primereact/chart';
import { useEffect, useState, useRef } from 'react';
import { Transition } from 'react-transition-group';
import { Button } from 'primereact/button';
import ErrorMessage from '../../../ErrorMessage';
import { Accordion, AccordionTab } from 'primereact/accordion';
import Plot from 'react-plotly.js';
import { Dialog } from 'primereact/dialog';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

function AbTestChart({ ticketInfo, refreshCount }) {
  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRawData, setSelectedRawData] = useState(null);

  const formatSelectedRawData = (metricName, raw_data) => {
    console.log(raw_data);
    const formattedData = raw_data.variants.map(item => {
      return {
        variant: item.variant,
        treatment_mean: item.treatment_mean.toFixed(4),
        baseline_mean: item.baseline_mean.toFixed(4),
        diff: item.diff.toFixed(4),
        t_stat: item.t_stat.toFixed(4),
        p_value: item.p_value.toFixed(4),
        ci_95_pct: item.ci_95_pct.map(i => i.toFixed(4)).join(", "),
        ci_99_pct: item.ci_99_pct.map(i => i.toFixed(4)).join(", "),
        is_significant: item.is_significant ? "Yes" : "No",
      }
    })
    setSelectedRawData(
      {
        label: metricName,
        data: formattedData,
      }
    );
  }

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
          raw_data: chartData[metricType][metricName],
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
      <Accordion multiple activeIndex={0}>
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
                  <div className='flex justify-between items-center mb-4'>
                    <h3 className="text-lg font-semibold">{metricName}</h3>
                    <svg className='w-[15px] h-[15px] mt-1 ml-2 cursor-pointer'
                      onClick={() => formatSelectedRawData(metricName, value.raw_data)}
                    >
                      <path d="M7.01744 10.398C6.91269 10.3985 6.8089 10.378 6.71215 10.3379C6.61541 10.2977 6.52766 10.2386 6.45405 10.1641L1.13907 4.84913C1.03306 4.69404 0.985221 4.5065 1.00399 4.31958C1.02276 4.13266 1.10693 3.95838 1.24166 3.82747C1.37639 3.69655 1.55301 3.61742 1.74039 3.60402C1.92777 3.59062 2.11386 3.64382 2.26584 3.75424L7.01744 8.47394L11.769 3.75424C11.9189 3.65709 12.097 3.61306 12.2748 3.62921C12.4527 3.64535 12.6199 3.72073 12.7498 3.84328C12.8797 3.96582 12.9647 4.12842 12.9912 4.30502C13.0177 4.48162 12.9841 4.662 12.8958 4.81724L7.58083 10.1322C7.50996 10.2125 7.42344 10.2775 7.32656 10.3232C7.22968 10.3689 7.12449 10.3944 7.01744 10.398Z" fill="currentColor"></path>
                    </svg>
                  </div>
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

      <Dialog
        header={selectedRawData?.label}
        visible={selectedRawData}
        onHide={() => setSelectedRawData(null)}
        style={{ width: '70vw' }}
      >
        <DataTable value={selectedRawData?.data}>
          <Column field="variant" header="variant"></Column>
          <Column field="treatment_mean" header="treatment_mean"></Column>
          <Column field="baseline_mean" header="baseline_mean"></Column>
          <Column field="diff" header="diff"></Column>
          <Column field="t_stat" header="t_stat"></Column>
          <Column field="p_value" header="p_value"></Column>
          <Column field="ci_95_pct" header="ci_95_pct"></Column>
          <Column field="ci_99_pct" header="ci_99_pct"></Column>
          <Column field="is_significant" header="is_significant"></Column>
        </DataTable>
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