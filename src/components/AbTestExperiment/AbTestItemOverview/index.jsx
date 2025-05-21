import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import React, { useState, useEffect } from 'react';
import Plot from 'react-plotly.js';
import { MultiSelect } from 'primereact/multiselect';

function AbTestItemOverview() {
  const activityMetricOptions = [
    { name: 'Ads impression', value: 'ads_impression' },
    { name: 'Revenue', value: 'revenue' },
    { name: 'Retention', value: 'retention' },
    { name: 'IAP', value: 'iap' },
  ]
  const [selectedActivityMetric, setSelectedActivityMetric] = useState(null)
  const chartOptions = [
    { name: 'In-app payments (IAP)', value: 'iap' },
    { name: 'Subscriptions (SUB)', value: 'sub' },
    { name: 'Advertising (AD)', value: 'ad' },
  ]
  const [selectedChartOptions, setSelectedChartOptions] = useState(null)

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
            onChange={(e) => setSelectedActivityMetric(e.value)}
            options={activityMetricOptions}
            optionLabel="name"
            placeholder="Select a metric type"
            className="w-[300px] ml-4"
          />
        </div>
        <Button>Edit Filters</Button>
      </div>

      <div className='mt-6'>
        <div className='flex'>
          <MultiSelect
            value={selectedChartOptions}
            onChange={(e) => setSelectedChartOptions(e.value)}
            options={chartOptions}
            optionLabel="name"
            placeholder="Select options"
            maxSelectedLabels={1}
            className="w-[300px] ml-auto"
          />
        </div>
        <div className='flex p-3 gap-5 justify-first flex-wrap'>
          <div className='flex flex-col bg-white rounded-xl p-4 ring-2'>
            Ad impression by date
            <Plot
              className={`w-[690px] h-[250px]`}
              config={{ displaylogo: false }}
            />
          </div>
          <div className='flex flex-col bg-white rounded-xl p-4 ring-2'>
            Ad impression curve
            <Plot
              className={`w-[690px] h-[250px]`}
              config={{ displaylogo: false }}
            />
          </div>
          <div className='flex flex-col bg-white rounded-xl p-4 ring-2'>
            Funnel
            <Plot
              className={`w-[690px] h-[250px]`}
              config={{ displaylogo: false }}
            />
          </div>
        </div>
      </div>

    </div>
  )
}

export default AbTestItemOverview