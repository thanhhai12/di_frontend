import { Chart } from 'primereact/chart';
import { useEffect, useState, useRef } from 'react';
import { Transition } from 'react-transition-group';
import { Button } from 'primereact/button';
import { useParams } from 'react-router-dom';
import ErrorMessage from '../../ErrorMessage';

function AbTestChart() {
  const { id } = useParams();

  const nodeRef = useRef(null);
  const [chartData, setChartData] = useState([]);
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
      if (key != 0) {
        acc[key] = (value - variants[0]) / variants[0];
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

  useEffect(() => {
    const fetchChartData = async () => {
      try {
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
          console.log("chartData", data);
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchChartData();

  }, []);
  return (
    <div className='flex flex-col gap-y-5 animate-fade'>
      <div className='flex gap-5 justify-between items-center'>
        <div className='text-2xl font-bold'>Metrics Variant Comparision</div>
        <Button label='Refresh dashboard' />
      </div>
      <div className='flex gap-5 flex-wrap'>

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