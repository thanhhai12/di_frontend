import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import React, { useState, useEffect } from 'react';
import Plot from 'react-plotly.js';
import { MultiSelect } from 'primereact/multiselect';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from 'react-router-dom';
import { selectExperiment, deselectExperiment } from '../../../action/ExperimentSelect';
import AbTestOverviewFilterBoard from './AbTestOverviewFilterBoard';

function AbTestItemOverview() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();  // Get ticket ID from URL
  const activityMetricOptions = [
    { name: 'Ads impression', value: 'ads_impression' },
    { name: 'Revenue', value: 'revenue' },
    { name: 'Retention', value: 'retention' },
    { name: 'IAP', value: 'iap' },
  ]
  const [selectedActivityMetric, setSelectedActivityMetric] = useState(null)
  const metricOptions = {
    ads_impression: [
      { name: 'banner_ad_imp', value: 'banner_ad_imp' },
      { name: 'inter_ad_imp', value: 'inter_ad_imp' },
      { name: 'app_open_ad_imp', value: 'app_open_ad_imp' },
      { name: 'rw_ad_imp', value: 'rw_ad_imp' },
    ],
    retention: [
      { name: 'retention', value: 'retention' },
    ],
    iap: [
      { name: 'iap_rate', value: 'iap_rate' },
    ],
    revenue: [
      { name: 'iap_revenue_usd', value: 'iap_revenue_usd' },
      { name: 'ad_revenue_usd', value: 'ad_revenue_usd' },
      { name: 'total_revenue_usd', value: 'total_revenue_usd' },
    ]
  }
  const [selectedMetricOptions, setSelectedMetricOptions] = useState([])

  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [openFilterBoard, setOpenFilterBoard] = useState(false);

  const metricByDateChartDataByVariant = (chartData.metrics_by_date || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const metricByDateChartData = {
    data:
      Object.keys(metricByDateChartDataByVariant).map((key) => {
        return {
          x: metricByDateChartDataByVariant[key].map(item => item.event_date),
          y: metricByDateChartDataByVariant[key].map(item => {
            // Sum up all selected metrics for each data point
            return selectedMetricOptions.reduce((sum, metric) => {
              return sum + (item[metric] || 0);
            }, 0) || 0;
          }),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }

  const metricByDateDiffChartDataByVariant = (chartData.metrics_by_date_diff || []).reduce((o, item) => {
    const variant = item.variant;
    if (!o[variant]) {
      o[variant] = [item];
    } else {
      o[variant] = o[variant].concat(item);
    }
    return o;
  }, {});
  const metricByDateDiffChartData = {
    data:
      Object.keys(metricByDateDiffChartDataByVariant).map((key) => {
        return {
          x: metricByDateDiffChartDataByVariant[key].map(item => item.date_diff),
          y: metricByDateDiffChartDataByVariant[key].map(item => {
            // Sum up all selected metrics for each data point
            return selectedMetricOptions.reduce((sum, metric) => {
              return sum + (item[metric] || 0);
            }, 0) || 0;
          }),
          name: key,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { size: 6 },
        }
      }),
    layout: {
      legend: {
        x: 0.5,
        xanchor: 'center',
        y: 1,
        orientation: "h"
      },
      margin: { l: 45, r: 0, t: 0, b: 35 }
    }
  }


  useEffect(() => {
    const fetchChartData = async () => {
      setChartData([])
      try {
        setFetchingChartData(true)
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/overview-charts`
        // url_builder += `&refresh=true`

        const payload = {}
        const response = await fetch(url_builder, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (!response.ok) {
          setError(JSON.stringify(data));
          setFetchingChartData(false)
          return;
        } else {
          setChartData(data);
          setFetchingChartData(false)
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchChartData();
    setMetrics({ value: "ads_impression" })
    dispatch(selectExperiment(id))
  }, []);


  const setMetrics = e => {
    // console.log(e);
    setSelectedActivityMetric(e.value)
    const selectedChartMetric = metricOptions[e.value].map(item => item.value)
    setSelectedMetricOptions(selectedChartMetric)
  }

  return (
    <div>
      <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
        <div className="flex justify-between lg:flex-row flex-col gap-6">
          {/* Test Status Card */}
          <div className="w-full space-y-4">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-600 dark:text-gray-300">Test Status</span>
                <div className="flex items-center gap-2">
                  <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm">
                    NOT FINISHED
                  </span>
                  <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm font-medium">
                    INSIGNIFICANT
                  </span>
                </div>
              </div>
              <p className="text-gray-700 dark:text-gray-200">
                Variant A is the winner.
                <span className="font-semibold text-green-600 ml-1">
                  50.00% probability to be best
                </span>
              </p>
            </div>
          </div>

          {/* Experiment Stats Card */}
          <div className="w-full bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Number of Variations</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">2</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">User Count</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  29,034,809
                </span>
              </div>
            </div>
          </div>

          {/* Date Range Card */}
          <div className="w-full bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Start Date</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">04/05/2025</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">End Date</span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                  Ongoing
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='flex justify-between mt-9'>
        <div>
          Activity metrics
          <Dropdown
            value={selectedActivityMetric}
            onChange={setMetrics}
            options={activityMetricOptions}
            optionLabel="name"
            placeholder="Select a metric type"
            className="w-[300px] ml-4"
          />
        </div>
        <Button onClick={e => setOpenFilterBoard(true)}>Edit Filters</Button>
      </div>

      <div className='mt-6'>
        <div className='flex'>
          <MultiSelect
            value={selectedMetricOptions}
            onChange={e => setSelectedMetricOptions(e.value)}
            options={metricOptions[selectedActivityMetric]}
            optionLabel="name"
            placeholder="Select options"
            maxSelectedLabels={1}
            className="w-[300px] ml-auto"
          />
        </div>
        <div className='flex p-3 gap-5 justify-center flex-wrap'>
          <div className='flex flex-col bg-white rounded-xl p-4 ring-2'>
            Ad impression by date
            <Plot
              data={metricByDateChartData.data}
              layout={metricByDateChartData.layout}
              className={`w-[690px] h-[300px]`}
              config={{ displaylogo: false }}
            />
          </div>
          <div className='flex flex-col bg-white rounded-xl p-4 ring-2'>
            Ad impression curve
            <Plot
              data={metricByDateDiffChartData.data}
              layout={metricByDateDiffChartData.layout}
              className={`w-[690px] h-[300px]`}
              config={{ displaylogo: false }}
            />
          </div>
          <div className='flex flex-col bg-white rounded-xl p-4 ring-2'>
            Funnel
            <Plot
              className={`w-[690px] h-[300px]`}
              config={{ displaylogo: false }}
            />
          </div>
        </div>
      </div>

      {openFilterBoard ?
        (<AbTestOverviewFilterBoard />)
        : null}

    </div>
  )
}

export default AbTestItemOverview