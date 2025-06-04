import React, { useState, useEffect, useRef } from 'react';
import { Checkbox } from 'primereact/checkbox';
import { Slider } from 'primereact/slider';
import { MultiSelect } from 'primereact/multiselect';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import ErrorMessage from '../../../ErrorMessage';
import { useSelector, useDispatch } from "react-redux";
import MyDateRangePicker from '../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker';
import MyMetricPicker from '../../../AbTestTicket/AbTestNewTicket/MyMetricPicker';

function UserPathFilterBoard({ currentTicket, onClose, localKey }) {
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});

  const savedFilterValues = JSON.parse(localStorage.getItem(localKey.filterValue))
  const sourceDataOptions = [
    { label: 'MMP source data', value: 'mmp' },
    { label: 'Ingame source data', value: 'ingame' },
  ]
  const currentSourceData = savedFilterValues?.sourceData
  const [sourceData, setSourceData] = useState(currentSourceData)

  const itemOptionMapper = (item) => { return { value: item, label: item } }
  const currentStartDate = savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : new Date();
  const [startDate, setStartDate] = useState(currentStartDate);
  const currentEndDate = savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : new Date();
  const [endDate, setEndDate] = useState(currentEndDate);
  const currentDiffDateStart = savedFilterValues?.diffDateStart;
  const [diffDateStart, setDiffDateStart] = useState(currentDiffDateStart);
  const currentDiffDateEnd = savedFilterValues?.diffDateEnd;
  const [diffDateEnd, setDiffDateEnd] = useState(currentDiffDateEnd);

  const experimentOptions = (filters.experiment || []).map(itemOptionMapper);
  const currentExperiment = savedFilterValues?.experiment || null;
  const [experiment, setExperiment] = useState(currentExperiment);
  const countryOptions = (filters.country || []).map(itemOptionMapper);
  const currentCountries = savedFilterValues?.country || [];
  const [countries, setCountries] = useState(currentCountries);
  const versionOptions = filters.version ? filters.version.map(itemOptionMapper) : [];
  const currentVersions = savedFilterValues?.version || [];
  const [versions, setVersions] = useState(currentVersions);
  const variantOptions = filters.variant ? filters.variant.map(itemOptionMapper) : [];
  const currentVariants = savedFilterValues?.variant || [];
  const [variants, setVariants] = useState(currentVariants);

  const channelOptions = filters.channel ? filters.channel.map(itemOptionMapper) : [];
  const currentChannels = savedFilterValues?.channel || [];
  const [channels, setChannels] = useState(currentChannels);
  const campaignOptions = filters.campaign ? filters.campaign.map(itemOptionMapper) : [];
  const currentCampaigns = savedFilterValues?.campaign || [];
  const [campaigns, setCampaigns] = useState(currentCampaigns);
  const adgroupOptions = filters.adgroup ? filters.adgroup.map(itemOptionMapper) : [];
  const currentAdgroups = savedFilterValues?.adgroup || [];
  const [adgroups, setAdgroups] = useState(currentAdgroups);
  const creativeOptions = filters.creative ? filters.creative.map(itemOptionMapper) : [];
  const currentCreatives = savedFilterValues?.creative || [];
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

  const segmentOptions = filters.event_metric ? filters.event_metric.map(item => { return { value: item.event_id, label: item.event_name } }) : [];
  const currentIncludeSegment = savedFilterValues?.includeSegment || [];
  const [includeSegment, setIncludeSegment] = useState(currentIncludeSegment);
  const currentExcludeSegment = savedFilterValues?.excludeSegment || [];
  const [excludeSegment, setExcludeSegment] = useState(currentExcludeSegment);
  const currentSegmentDateDiff = savedFilterValues?.segmentDateDiff
  const [segmentDateDiff, setSegmentDateDiff] = useState(currentSegmentDateDiff);

  const eventMetricOptions = filters.event_metric
    ? filters.event_metric.map((obj) => {
      return { id: obj.event_id, name: obj.event_name };
    })
    : [];
  const currentEventMetric = savedFilterValues?.event || [];
  const [eventMetric, setEventMetric] = useState(currentEventMetric);

  useEffect(() => {
    const fetchFilterValues = async () => {
      try {
        if (!selectedGame) return
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/filter-values`
        url_builder += `?project_id=${selectedGame?.id}`;
        const response = await fetch(url_builder);
        if (response.ok) {
          const data = await response.json();
          setFilters(data);
          setFetchingFilters(false);
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };

    fetchFilterValues();
  }, [selectedGame]);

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
      startDate: startDate,
      endDate: endDate,

      diffDateStart: diffDateStart,
      diffDateEnd: diffDateEnd,

      experiment: experiment,
      variant: variants,
      version: versions,
      country: countries,

      channel: channels,
      campaign: campaigns,
      adgroup: adgroups,
      creative: creatives,

      includeSegment: includeSegment,
      excludeSegment: excludeSegment,
      segmentDateDiff: segmentDateDiff,

      event: eventMetric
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
  const onSave = (e) => {
    const data = filterData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" })
      return
    }
    // console.log('data:', data);
    localStorage.setItem(localKey.filterValue, JSON.stringify(data.ticket))
    const timestamp = Date.now()
    localStorage.setItem(localKey.filterId, JSON.stringify(timestamp))
    onClose({ status: "SAVED" })
  }


  return (
    <div className='text-sm flex flex-col gap-y-5 max-h-[99vh] overflow-y-auto rounded-xl'>
      <div className="dark:bg-gray-800 shadow-lg rounded-sm
          border border-gray-200 dark:border-gray-700
          flex flex-col lg:flex-row bg-blue-50 bg-white
        ">

        <div className='lg:w-[620px] bg-gray-50 p-9'>


          <h3 className='text-xl font-bold mb-2'>General Filters</h3>
          <div>
            <label className="block text-sm font-semibold mb-1">
              Date range
            </label>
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
              <h5 className=''>Experiment</h5>
              <Dropdown
                showClear
                loading={fetchingFilters}
                className="w-[260px]"
                options={experimentOptions}
                onChange={e => setExperiment(e.value)}
                value={experiment}
                placeholder="Select..."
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
                    loading={fetchingFilters}
                    className="w-[260px]"
                    options={item.options}
                    onChange={e => item.onChange(e.value)}
                    value={item.value}
                    maxSelectedLabels={3}
                    placeholder="Select..."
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
                    loading={fetchingFilters}
                    className="w-[260px]"
                    options={item.options}
                    onChange={e => item.onChange(e.value)}
                    value={item.value}
                    showSelectAll={false}
                    maxSelectedLabels={1}
                    virtualScrollerOptions={{ itemSize: 43 }}
                    placeholder="Select..."
                  />
                </div>
              ))
            }
          </div>
          <br />

          <h3 className='text-xl font-bold mb-2'>User segment</h3>

          <div className='lg:flex flex-wrap justify-between gap-2 items-end'>
            {
              [
                {
                  label: "Include event",
                  options: segmentOptions,
                  value: includeSegment,
                  onChange: setIncludeSegment
                },
                {
                  label: "Exclude event",
                  options: segmentOptions,
                  value: excludeSegment,
                  onChange: setExcludeSegment
                },
              ].map(item => (
                <div key={item.label} className=''>
                  <h5 className='w-[120px]'>{item.label}</h5>
                  <MultiSelect
                    loading={fetchingFilters}
                    className="w-[260px]"
                    options={item.options}
                    onChange={e => item.onChange(e.value)}
                    value={item.value}
                    showSelectAll={false}
                    maxSelectedLabels={1}
                    virtualScrollerOptions={{ itemSize: 43 }}
                    placeholder="Select..."
                  />
                </div>
              ))
            }
            <div>
              <label className="block text-sm mb-1">
                Segment date diff
              </label>
              <InputNumber
                inputStyle={{
                  // padding: "6px",
                }}
                value={segmentDateDiff}
                onValueChange={e => setSegmentDateDiff(e.value)}
                placeholder="Input"
              />
            </div>
          </div>

          <br />
          <h3 className='text-xl font-bold mb-2'>Events</h3>
          <div>
            <MyMetricPicker
              items={eventMetricOptions}
              selectedItems={eventMetric}
              onChange={setEventMetric}
              id={localKey.filterId}
            />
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


        <ErrorMessage
          message={error}
          onClose={() => setError(null)}
          duration={10000}
        />
      </div>
    </div>
  )
}

export default UserPathFilterBoard