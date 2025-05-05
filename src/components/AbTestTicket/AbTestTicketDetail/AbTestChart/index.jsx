import { Chart } from 'primereact/chart';
import { useEffect, useState, useRef } from 'react';
import { Transition } from 'react-transition-group';
import { Button } from 'primereact/button';
import ErrorMessage from '../../../ErrorMessage';

function AbTestChart({ id, baseline, refreshCount }) {
  const [chartData, setChartData] = useState([]);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);

  const chartDataGroupByMetric = () => {
    // group by object.metric_name
    const groupedData = chartData.reduce((acc, obj) => {
      const metricName = obj.metric_name;
      if (!metricName) {
        return acc;
      }
      if (!acc[metricName]) {
        acc[metricName] = [];
      }
      acc[metricName].push(obj);
      return acc;
    }, {});
    return groupedData;
  }
  const calculateData = (groupedData) => {
    const variants = {}
    groupedData.forEach((obj) => {
      const variant = obj.variant;
      variants[variant] = obj.f0_
    })
    const calculatedVariants = Object.entries(variants).reduce((acc, [key, value]) => {
      if (key != baseline) {
        acc[key] = (value - variants[baseline]) / variants[baseline];
      }
      return acc;
    }, {});
    return calculatedVariants
  }
  const calculatedChartData = () => {
    const calculatedData = {}
    const groupedData = chartDataGroupByMetric()
    for (const metricName in groupedData) {
      const calculatedVariants = calculateData(groupedData[metricName])
      const maxValue = Math.max(...Object.values(calculatedVariants).map(Math.abs));
      calculatedData[metricName] = {
        chartData: {
          labels: [metricName],
          datasets: Object.entries(calculatedVariants).map(([key, value]) => {
            return {
              label: `Variant ${key}`,
              backgroundColor: value < 0 ? '#FF999999' : '#99FF9999',
              borderColor: value < 0 ? '#FF0000' : '#00FF00',
              data: [value],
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
    return calculatedData
  }
  const fetchChartData = async () => {
    console.log("refreshCount", refreshCount);
    setChartData([])
    try {
      setFetchingChartData(true)

      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report/metrics-variant-comparision`
      url_builder += `?id=${id}`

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

  useEffect(() => {
    fetchChartData();
  }, [refreshCount]);

  return (
    <div className='flex flex-col gap-y-5 animate-fade'>
      <div className='flex gap-5 flex-wrap'>
        {fetchingChartData ? "Loading Chart Data..." : chartData.length == 0 ? "No Chart Data." : ""}
        {Object.entries(calculatedChartData()).map(([metricName, value]) => (
          <div
            key={metricName}
            className='max-w-[500px] min-w-[400px] bg-white dark:bg-gray-800 shadow-lg rounded-xl
            border border-gray-200 dark:border-gray-700 p-6
            transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-gray-700'
          >
            <div >
              <h3 className="text-lg font-semibold mb-4">{metricName}</h3>
              <Chart type="bar" data={value.chartData} options={value.chartOptions} />
            </div>

          </div>
        ))}
      </div>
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