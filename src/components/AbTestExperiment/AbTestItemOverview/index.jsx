import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import React, { useState, useEffect } from 'react';
import Plot from 'react-plotly.js';
import { MultiSelect } from 'primereact/multiselect';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from 'react-router-dom';
import { selectExperiment, deselectExperiment } from '../../../action/ExperimentSelect';
import AbTestOverviewFilterBoard from './AbTestOverviewFilterBoard';
import { Checkbox } from 'primereact/checkbox';
import InsetSpinner from '../../InsetSpinner';

function AbTestItemOverview() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();  // Get ticket ID from URL

  const selectedExperiment = useSelector((state) => state.experiment.selectedExperiment);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const activityMetricOptions = [
    { name: 'Ads impression', value: 'ads_impression' },
    { name: 'Revenue', value: 'revenue' },
    { name: 'Retention', value: 'retention' },
    { name: 'IAP', value: 'iap' },
  ]
  const [selectedActivityMetric, setSelectedActivityMetric] = useState(null)
  const metricOptions = {
    ads_impression: [
      { name: 'banner_ad_imp', value: 'banner_imp' },
      { name: 'inter_ad_imp', value: 'inter_imp' },
      { name: 'app_open_ad_imp', value: 'appopen_imp' },
      { name: 'rw_ad_imp', value: 'reward_imp' },
    ],
    retention: [
      { name: 'retention', value: 'retention' },
    ],
    iap: [
      { name: 'iap_rate', value: 'iap_rate' },
    ],
    revenue: [
      { name: 'iap_revenue_usd', value: 'iap_rev' },
      { name: 'total_revenue_usd', value: 'total_ad_rev' },
    ]
  }
  const [selectedMetricOptions, setSelectedMetricOptions] = useState([])

  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [openFilterBoard, setOpenFilterBoard] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);

  const calculateByDateChartData = (chart, x_value) => {
    return {
      data:
        Object.keys(chart).map((key) => {
          let x = []
          try {
            x = chart[key][selectedMetricOptions[0]].map(item => item[x_value])
          } catch { }
          const y = x.map(() => 0)
          for (let index = 0; index < x.length; index++) {
            selectedMetricOptions.forEach(metric => {
              if (!chart[key][metric]) return
              const data = chart[key][metric][index]
              if (data[x_value] == x[index]) {
                y[index] += data.metric_value || 0
              }
            });
          }
          if (compareMode) {
            const y_bottom = y.map(() => 0)
            for (let index = 0; index < x.length; index++) {
              selectedMetricOptions.forEach(metric => {
                if (!chart[key][metric]) return
                const data = chart[key][metric][index]
                if (data[x_value] == x[index]) {
                  let value = 0
                  try {
                    value = chart["0"][metric][index].metric_value
                  } catch { }
                  y_bottom[index] += value
                }
              });
              if (y_bottom[index] != 0) {
                y[index] = y[index] / y_bottom[index] - 1
              } else {
                y[index] = null
              }
            }
          }
          return {
            x: x,
            y: y,
            name: key,
            type: 'scatter',
            mode: 'lines+markers',
            marker: { size: 6 },
            line: {
              shape: 'spline',
              width: 3
            },
          }
        }),
      layout: {
        yaxis: {
          tickformat: compareMode ? '.0%' : null,
        },
        legend: {
          x: 0.5,
          xanchor: 'center',
          y: 1,
          orientation: "h"
        },
        margin: { l: 45, r: 0, t: 0, b: 35 }
      }
    }
  }

  const metricByDateChartData = calculateByDateChartData(chartData?.metrics_by_date || {}, "date")
  const metricByDateDiffChartData = calculateByDateChartData(chartData?.metrics_by_date_diff || {}, "date_diff")

  const getFilterValues = () => {
    const savedValues = JSON.parse(localStorage.getItem('savedOverviewFilterValues'))
    const values = {
      source_data: savedValues?.sourceData,

      ab_test: id,
      project: selectedGame.id,

      start_date: (new Date(savedValues?.startDate)).toISOString().split('T')[0],
      end_date: (new Date(savedValues?.endDate)).toISOString().split('T')[0],
      date_diff_start: savedValues?.diffDateStart,
      date_diff_end: savedValues?.diffDateEnd,

      variant: (savedValues?.variant || []).join(","),
      version: (savedValues?.version || []).join(","),
      country: (savedValues?.country || []).join(","),

      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),
    }
    return values
  }
  const handleOnFilterBoardClose = (e) => {
    console.log(e);
    setOpenFilterBoard(false)
    if (e.status == "CANCEL") return
    setRefreshCount(refreshCount + 1)
  }

  useEffect(() => {
    const fetchChartData = async () => {
      if (!selectedGame) return
      setChartData([])
      try {
        setFetchingChartData(true)
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/overview-charts`
        const filterId = localStorage.getItem('overviewFilterValuesID');
        if (filterId) {
          url_builder += `?filter_id=${filterId}`
        }
        if (refreshCount != 0) {
          url_builder += "&refresh=true"
        }
        const payload = getFilterValues()
        const token = localStorage.getItem('userToken');
        const response = await fetch(url_builder, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Token ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (response.ok) {
          setChartData(data);
          console.log("AB test overview sql:");
          console.log(data.sql);
          setFetchingChartData(false)
        } else {
          setError(data);
          setFetchingChartData(false)
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchChartData();
    setMetrics({ value: "ads_impression" })
    dispatch(selectExperiment(id))
  }, [refreshCount, selectedGame]);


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
        <div className='flex justify-end items-center'>
          <div className='mr-3 bg-white p-3 rounded-lg ring-1 ring-gray-200'>
            <Checkbox inputId="compare-mode"
              onChange={() => setCompareMode(!compareMode)}
              checked={compareMode}
            />
            <label htmlFor="compare-mode" className="ml-2">Compare mode</label>
          </div>
          <MultiSelect
            value={selectedMetricOptions} // A component is changing an uncontrolled input to be controlled
            onChange={e => setSelectedMetricOptions(e.value)}
            options={metricOptions[selectedActivityMetric]}
            optionLabel="name"
            placeholder="Select options"
            maxSelectedLabels={1}
            className="w-[300px]"
          />
        </div>
        <div className=' flex p-3 gap-5 justify-center flex-wrap'>
          <div className='relative flex flex-col bg-white rounded-xl p-4 ring-2'>
            <InsetSpinner loading={fetchingChartData} />
            Ad impression curve
            <Plot
              data={metricByDateDiffChartData.data}
              layout={metricByDateDiffChartData.layout}
              className={`w-[690px] h-[300px]`}
              config={{ displaylogo: false }}
            />
          </div>
          <div className='relative flex flex-col bg-white rounded-xl p-4 ring-2'>
            <InsetSpinner loading={fetchingChartData} />
            Ad impression by date
            <Plot
              data={metricByDateChartData.data}
              layout={metricByDateChartData.layout}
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
        (<AbTestOverviewFilterBoard
          onClose={handleOnFilterBoardClose}
        />)
        : null}

    </div>
  )
}

export default AbTestItemOverview