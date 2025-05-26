import MyDateRangePicker from "../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import React, { useState, useEffect, useRef } from 'react';
import { Checkbox } from 'primereact/checkbox';
import { Slider } from 'primereact/slider';
import { MultiSelect } from 'primereact/multiselect';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';

function AbTestOverviewFilterBoard({ currentTicket, onClose }) {
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});

  const savedFilterValues = JSON.parse(localStorage.getItem('savedOverviewFilterValues'))
  const sourceDataOptions = [
    { label: 'MMP source data', value: 'mmp' },
    { label: 'Ingame source data', value: 'ingame' },
  ]
  const currentSourceData = savedFilterValues?.sourceData
  const [sourceData, setSourceData] = useState(currentSourceData)
  
  const itemOptionMapper = (item) => { return { value: item, label: item } }
  const currentStartDate = currentTicket?.start_date ? new Date(currentTicket.start_date) : new Date();
  const [startDate, setStartDate] = useState(currentStartDate);
  const currentEndDate = currentTicket?.end_date ? new Date(currentTicket.end_date) : new Date();
  const [endDate, setEndDate] = useState(currentEndDate);
  const currentDiffDateStart = currentTicket?.date_diff_start;
  const [diffDateStart, setDiffDateStart] = useState(currentDiffDateStart);
  const currentDiffDateEnd = currentTicket?.date_diff_end;
  const [diffDateEnd, setDiffDateEnd] = useState(currentDiffDateEnd);
  const countryOptions = (filters.country || []).map(itemOptionMapper);
  const currentCountries = currentTicket?.country ? currentTicket.country.split(',').map(itemOptionMapper) : [];
  const [countries, setCountries] = useState(currentCountries);
  const experimentOptions = filters.experiment ? filters.experiment.map(itemOptionMapper) : [];
  const currentExperiments = currentTicket && currentTicket.experiment ? currentTicket.experiment.split(',').map(itemOptionMapper) : [];
  const [experiments, setExperiments] = useState(currentExperiments);
  const versionOptions = filters.version ? filters.version.map(itemOptionMapper) : [];
  const currentVersions = currentTicket && currentTicket.version ? currentTicket.version.split(',').map(itemOptionMapper) : [];
  const [versions, setVersions] = useState(currentVersions);
  const [platforms, setPlatforms] = useState([]);
  const variantOptions = filters.variant ? filters.variant.map(itemOptionMapper) : [];
  const currentVariants = currentTicket && currentTicket.variant ? currentTicket.variant.split(',').map(itemOptionMapper) : [];
  const [variants, setVariants] = useState(currentVariants);
  const channelOptions = filters.channel ? filters.channel.map(itemOptionMapper) : [];
  const currentChannels = currentTicket && currentTicket.channel ? currentTicket.channel.split(',').map(itemOptionMapper) : [];
  const [channels, setChannels] = useState(currentChannels);
  const campaignOptions = filters.campaign ? filters.campaign.map(itemOptionMapper) : [];
  const currentCampaigns = currentTicket && currentTicket.campaign ? currentTicket.campaign.split(',').map(itemOptionMapper) : [];
  const [campaigns, setCampaigns] = useState(currentCampaigns);
  const adgroupOptions = filters.adgroup ? filters.adgroup.map(itemOptionMapper) : [];
  const currentAdgroups = currentTicket && currentTicket.adgroup ? currentTicket.adgroup.split(',').map(itemOptionMapper) : [];
  const [adgroups, setAdgroups] = useState(currentAdgroups);
  const creativeOptions = filters.creative ? filters.creative.map(itemOptionMapper) : [];
  const currentCreatives = currentTicket && currentTicket.creative ? currentTicket.creative.split(',').map(itemOptionMapper) : [];
  const [creatives, setCreatives] = useState(currentCreatives);

  const metricClassOptions = [
    { value: "mean", label: "Mean" },
    { value: "median", label: "Median" },
  ]
  const currentMetricClass = currentTicket && currentTicket.metric_class ? itemOptionMapper(currentTicket.metric_class) : metricClassOptions[0];
  const [metricClass, setMetricClass] = useState(currentMetricClass);
  const baselineOptions = variants
  const currentBaseline = currentTicket && currentTicket.baseline ? itemOptionMapper(currentTicket.baseline) : {};
  const [baseline, setBaseline] = useState(currentBaseline);
  const currentSignificantInterval = currentTicket && currentTicket.significant_interval ? currentTicket.significant_interval : 0.05;
  const [significantInterval, setSignificantInterval] = useState(currentSignificantInterval);


  const dateDiffRangeOnChange = (e) => {
    if (e.value[0] == 0 && e.value[1] == 0) {
      setDiffDateStart(null)
      setDiffDateEnd(null)
    } else if (e.value[0] < e.value[1]) {
      setDiffDateStart(e.value[0])
      setDiffDateEnd(e.value[1])
    } else {
      setDiffDateStart(e.value[1])
      setDiffDateEnd(e.value[0])
    }
  }
  const toggleDateDiff = (e) => {
    if (!!diffDateEnd) {
      setDiffDateStart(null)
      setDiffDateEnd(null)
    } else {
      setDiffDateStart(0)
      setDiffDateEnd(30)
    }
  }

  const filterData = () => {
    const ticket = {
      sourceData: sourceData
    }
    let change = false
    Object.entries(ticket).forEach(([key, value]) => {
      if (savedFilterValues && savedFilterValues[key] != value) {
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

  const onSave = (e) => {
    const data = filterData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" })
      return
    }
    console.log('data:', data);
    localStorage.setItem('savedOverviewFilterValues', JSON.stringify(data.ticket))
    onClose({ status: "SAVED" })
  }

  return (
    <div className='fixed inset-0 bg-gray-900/50 z-[99] flex items-center justify-center'>
      <div className='text-sm ring-3 flex flex-col gap-y-5 max-h-[99vh] overflow-y-auto rounded-xl'>
        <div className="dark:bg-gray-800 shadow-lg rounded-sm
          border border-gray-200 dark:border-gray-700
          flex flex-col lg:flex-row bg-blue-50 bg-white
        ">

          <div className='lg:w-[550px] bg-gray-50 p-9'>


            <h3 className='text-xl font-bold mb-2'>General Filters</h3>

            <div className='flex flex-col mb-2'>
              <h5 className='min-w-[100px]'>Date range</h5>
              <MyDateRangePicker
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />
            </div>


            <div className='mt-2 mb-3 z-[-1]'>
              <h5 className='w-[100px]'>Date diff</h5>
              <div className='flex items-center'>
                <Checkbox onChange={toggleDateDiff} checked={!!diffDateEnd}
                  className='mr-4'
                ></Checkbox>
                <div className='w-[20px]'>{diffDateStart}</div>
                <Slider
                  value={[diffDateStart, diffDateEnd]}
                  onChange={dateDiffRangeOnChange}
                  range
                  max={60}
                  className='w-[300px] m-4'
                  disabled={!diffDateEnd}
                /> {diffDateEnd}
              </div>
            </div>

            <div className='lg:flex flex-wrap justify-between gap-2 items-end'>
              <div className=''>
                <h5 className='w-[120px]'>Source data</h5>
                <Dropdown
                  options={sourceDataOptions}
                  value={sourceData}
                  onChange={e => { setSourceData(e.value) }}
                  placeholder="Select..."
                  className="w-[230px]"
                />
              </div>
              {
                [
                  {
                    label: "Variant",
                    options: variantOptions,
                    value: variants,
                    onChange: (e) => { setVariants(e); setBaseline(null) }
                  },
                  {
                    label: "Version",
                    options: versionOptions,
                    value: versions,
                    onChange: setVersions
                  },
                  {
                    label: "Country",
                    options: countryOptions,
                    value: countries,
                    onChange: setCountries
                  },
                ].map(item => (
                  <div key={item.label} className=''>
                    <h5 className=''>{item.label}</h5>
                    <MultiSelect
                      className="w-[230px]"
                    // placeholder="Leave empty to select all"
                    />
                  </div>
                ))
              }
            </div>


            <br />
            <h3 className='text-xl font-bold mb-2'>UA Filters</h3>

            <div className='lg:flex flex-wrap justify-between gap-2 items-end'>
              {
                [
                  {
                    label: "Channel",
                    options: channelOptions,
                    value: channels,
                    onChange: setChannels
                  },
                  {
                    label: "Campaign",
                    options: campaignOptions,
                    value: campaigns,
                    onChange: setCampaigns
                  },
                  {
                    label: "Adgroup",
                    options: adgroupOptions,
                    value: adgroups,
                    onChange: setAdgroups
                  },
                  {
                    label: "Creative",
                    options: creativeOptions,
                    value: creatives,
                    onChange: setCreatives
                  },
                ].map(item => (
                  <div key={item.label} className=''>
                    <h5 className='w-[120px]'>{item.label}</h5>
                    <MultiSelect
                    />
                  </div>
                ))
              }
            </div>

            <br />
            <h3 className='text-xl font-bold'>Calculation properties</h3>

            <div className='flex flex-wrap gap-y-2 gap-x-3'>
              <div className=''>
                <h5>Metric class</h5>
                <MultiSelect
                />
              </div>
              <div className=''>
                <h5>Baseline</h5>
                <MultiSelect
                />
              </div>
              <div className=''>
                <h5>Significant interval</h5>
                <InputNumber inputStyle={{ width: '120px', padding: '6px' }} buttonLayout="vertical"
                  value={significantInterval} onValueChange={setSignificantInterval} />
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <Button label='Cancel'
                className="p-button-rounded p-button-text"
                onClick={() => onClose({ status: "CANCEL" })}
              />
              <Button onClick={onSave}
                label={fetchingFilters ? "Loading..." : "Save filters"}
                className="bg-blue-500 text-white hover:bg-blue-600"
              />
            </div>

          </div>

          {error && (
            <ErrorMessage
              message={error}
              onClose={() => setError(null)}
              duration={10000}
            />
          )}
        </div>
      </div>
    </div >
  )
}

export default AbTestOverviewFilterBoard