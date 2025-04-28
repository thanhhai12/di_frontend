import { Chart } from 'primereact/chart';
import { useEffect, useState, useRef } from 'react';
import { Transition } from 'react-transition-group';
import { Button } from 'primereact/button';

function AbTestChart() {
  const nodeRef = useRef(null);
  const [chartData, setChartData] = useState([]);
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
    const calculatedVariants = {
      1: (variants[1] - variants[0]) / variants[0],
      2: (variants[2] - variants[0]) / variants[0],
    }
    return calculatedVariants
  }
  const calculatedChartData = () => {
    const calculatedData = {}
    const groupedData = chartDataGroupByMetric()
    for (const metricName in groupedData) {
      const calculatedVariants = calculateData(groupedData[metricName])
      const maxValue = Math.max(Math.abs(calculatedVariants[1]), Math.abs(calculatedVariants[2]))
      calculatedData[metricName] = {
        chartData: {
          labels: [metricName],
          datasets: [
            {
              label: 'Variant 1',
              backgroundColor: '#FF999999',
              borderColor: '#FF0000',
              data: [calculatedVariants[1]],
              borderWidth: 1,
            },
            {
              label: 'Variant 2',
              backgroundColor: '#99FF9999',
              borderColor: '#00FF00',
              data: [calculatedVariants[2]],
              borderWidth: 1,
            }
          ]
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
              min: -maxValue,
              max: maxValue,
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

        const response = await fetch(url_builder);
        const data = await response.json();
        setChartData(data);
        console.log("chartData", data);
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchChartData();

  }, []);
  return (
    <div className='flex flex-col gap-y-5 animate-fade'>
      <div className='flex gap-5 justify-between items-center'>
        <div className='text-2xl font-bold'>AB Test Charts</div>
        <Button label='Refresh dashboard' />
      </div>
      <div className='flex gap-5 flex-wrap'>

        {Object.entries(calculatedChartData()).map(([metricName, value]) => (
          <div
            key={metricName}
            className='max-w-[500px] min-w-[400px] bg-white dark:bg-gray-800 shadow-lg rounded-xl border border-gray-200 dark:border-gray-700 p-6'
          >
            <div >
              <h3 className="text-lg font-semibold mb-4">{metricName}</h3>
              <Chart type="bar" data={value.chartData} options={value.chartOptions} />
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

export default AbTestChart;