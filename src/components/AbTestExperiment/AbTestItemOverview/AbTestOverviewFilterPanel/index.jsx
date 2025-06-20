import MyDateRangePicker from "../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { useState, useMemo } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { MultiSelect } from "primereact/multiselect";

function AbTestOverviewFilterPanel({ onClose, chartData }) {
  const savedFilterValues = JSON.parse(localStorage.getItem('savedOverviewFilterValues'))

  const sourceDataOptions = [
    { label: 'MMP source data', value: 'mmp' },
    { label: 'Ingame source data', value: 'ingame' },
  ]
  const currentSourceData = savedFilterValues?.sourceData
  const [sourceData, setSourceData] = useState(currentSourceData)

  const currentStartDate = savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : new Date();
  const [startDate, setStartDate] = useState(currentStartDate);
  const currentEndDate = savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : new Date();
  const [endDate, setEndDate] = useState(currentEndDate);


  const activityMetricOptions = [
    { name: "Ads impression", value: "ads_impression" },
    { name: "Revenue", value: "revenue" },
    { name: "Retention", value: "retention" },
    { name: "IAP", value: "iap" },
  ];
  const [selectedActivityMetric, setSelectedActivityMetric] = useState(savedFilterValues?.selectedActivityMetric);
  const metricOptions = {
    ads_impression: [
      { name: "banner_imp", value: "banner_imp" },
      { name: "inter_imp", value: "inter_imp" },
      { name: "appopen_imp", value: "appopen_imp" },
      { name: "reward_imp", value: "reward_imp" },
    ],
    retention: [{ name: "retention", value: "retention" }],
    iap: [{ name: "iap_rate", value: "iap_count" }],
    revenue: [
      { name: "iap_rev", value: "iap_rev" },
      { name: "reward_rev", value: "reward_rev" },
      { name: "inter_rev", value: "inter_rev" },
      { name: "banner_rev", value: "banner_rev" },
      { name: "appopen_rev", value: "appopen_rev" },
    ],
  };
  const [selectedMetricOptions, setSelectedMetricOptions] = useState(savedFilterValues?.metricOptions || []);

  const setMetrics = (e) => {
    // console.log(e);
    setSelectedActivityMetric(e.value);
    const selectedChartMetric = metricOptions[e.value].map(
      (item) => item.value
    );
    setSelectedMetricOptions(selectedChartMetric);
  };

  const filterData = () => {
    const ticket = {
      ...savedFilterValues,
      sourceData: sourceData,
      startDate: startDate,
      endDate: endDate,
      selectedActivityMetric: selectedActivityMetric,
      metricOptions: selectedMetricOptions
    }
    console.log(ticket);

    let change = false
    Object.entries(ticket).forEach(([key, value]) => {
      if (savedFilterValues &&
        JSON.stringify(savedFilterValues[key]) != JSON.stringify(value)
      ) {
        change = true
      }
    })

    if (!change && savedFilterValues) {
      return {
        ticket: ticket,
        validate: true,
        message: "CANCEL"
      }
    }
    return {
      ticket: ticket,
      validate: true,
      message: "OK"
    }
  }
  const onRefresh = (e) => {
    const data = filterData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" })
      return
    }
    // console.log('data:', data);
    localStorage.setItem('savedOverviewFilterValues', JSON.stringify(data.ticket))
    const timestamp = Date.now()
    localStorage.setItem('overviewFilterValuesID', JSON.stringify(timestamp))
    onClose({ status: "SAVED" })
  }

  console.log(selectedMetricOptions);


  return (
    <div className="w-full bg-white p-3 rounded-xl">
      <div className="flex mr-3 w-full justify-between items-center">
        <div className="flex items-center">
          <h5 className='mr-3 font-semibold'>Date range</h5>
          <MyDateRangePicker
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>
        <div className="flex items-center ml-5 mr-5">
          <h5 className='mr-3 font-semibold'>Source</h5>
          <Dropdown
            className="w-[230px]"
            options={sourceDataOptions}
            value={sourceData}
            onChange={e => { setSourceData(e.value) }}
            placeholder="Select..."
          />
        </div>
        <div className="flex items-center ml-auto">
          <Button
            label="Refresh"
            icon="pi pi-refresh"
            className="p-button-outlined p-button-sm"
            onClick={onRefresh}
          />
        </div>
      </div>

      <div className="mt-2">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 flex-wrap w-full sm:w-auto">
          <h5 className='mr-3 font-semibold'>Activity metrics</h5>
          <Dropdown
            value={selectedActivityMetric}
            onChange={setMetrics}
            options={activityMetricOptions}
            optionLabel="name"
            placeholder="Select a metric type"
            className="w-full xs:w-[180px] sm:w-[220px]"
            panelClassName="z-50"
          />
          <MultiSelect
            value={selectedMetricOptions}
            onChange={(e) => setSelectedMetricOptions(e.value)}
            options={metricOptions[selectedActivityMetric] || []}
            optionLabel="name"
            placeholder="Select metrics"
            maxSelectedLabels={2}
            className="w-full xs:w-[180px] sm:w-[220px]"
            panelClassName="z-50"
          />
        </div>
      </div>
    </div>
  )

}

export default AbTestOverviewFilterPanel