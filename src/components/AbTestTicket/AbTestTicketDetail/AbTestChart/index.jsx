import { Chart } from 'primereact/chart';
import { useEffect, useState, useRef } from 'react';
import { Transition } from 'react-transition-group';
import { Button } from 'primereact/button';
import ErrorMessage from '../../../ErrorMessage';
import { Accordion, AccordionTab } from 'primereact/accordion';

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
        const maxValue = Math.max(...diffs.map(Math.abs));
        calculatedData[metricType][metricName] = {
          chartData: {
            labels: [metricName],
            datasets: variants.map((item) => {
              return {
                label: `Variant ${item.variant}`,
                backgroundColor: !item.is_significant ? "#99999999" : item.diff < 0 ? '#FF999999' : '#99FF9999',
                borderColor: item.diff < 0 ? '#FF0000' : '#00FF00',
                data: [item.diff],
                borderWidth: 1,
              }
            }),
          },
          chartOptions: {
            responsive: true,
            plugins: {
              legend: {
                position: 'top',
              },
            },
            indexAxis: 'y',
            scales: {
              x: {
                ticks: {
                  format: {
                    style: 'percent'
                  },
                },
                min: -maxValue || -0.01,
                max: maxValue || 0.01,
              }
            }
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
                  className='max-w-[500px] min-w-[400px] bg-white dark:bg-gray-800 shadow-lg rounded-xl
                    border border-gray-200 dark:border-gray-700 p-6
                    transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                >
                  <h3 className="text-lg font-semibold mb-4">{metricName}</h3>
                  {value.error ?
                    <div>
                      {value.error}<br />
                      {value.message}
                    </div>
                    : <Chart type="bar" data={value.chartData} options={value.chartOptions} />}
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