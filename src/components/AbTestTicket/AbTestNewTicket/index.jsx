import React, { useState, useEffect, useRef } from 'react';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import Select, { components, createFilter } from 'react-select';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';
import { useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../../ErrorMessage';
import { Tree } from 'primereact/tree';
import { treeData } from './CohortMetric'
import MyDateRangePicker from './MyDateRangePicker';
import { Option, MultiValue, togglerTemplate } from './CustomSelect';
import { CascadeSelect } from 'primereact/cascadeselect';
import './custom-select.css';
import { Slider } from 'primereact/slider';
import { Checkbox } from 'primereact/checkbox';


function AbTestNewTicket({ currentTicket, onClose }) {
  const navigate = useNavigate();
  const { id } = useParams();  // Get ticket ID from URL
  const selectedGame = useSelector((state) => state.selectedGame);
  const gameId = () => {
    if (currentTicket) {
      return currentTicket.project
    }
    if (selectedGame) {
      return selectedGame.id;
    } else {
      return null;
    }
  }
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});

  const itemOptionMapper = (item) => { return { value: item, label: item } }

  const currentReportName = currentTicket && currentTicket.name ? currentTicket.name : "";
  const [reportName, setReportName] = useState(currentReportName);
  const currentStartDate = currentTicket && currentTicket.start_date ? new Date(currentTicket.start_date) : new Date();
  const [startDate, setStartDate] = useState(currentStartDate);
  const currentEndDate = currentTicket && currentTicket.end_date ? new Date(currentTicket.end_date) : new Date();
  const [endDate, setEndDate] = useState(currentEndDate);
  const currentDiffDateStart = currentTicket && currentTicket.date_diff_start ? currentTicket.date_diff_start : null;
  const [diffDateStart, setDiffDateStart] = useState(currentDiffDateStart);
  const currentDiffDateEnd = currentTicket && currentTicket.date_diff_end ? currentTicket.date_diff_end : null;
  const [diffDateEnd, setDiffDateEnd] = useState(currentDiffDateEnd);
  const countryOptions = filters.country ? filters.country.map(itemOptionMapper) : [];
  const currentCountries = currentTicket && currentTicket.country ? currentTicket.country.split(',').map(itemOptionMapper) : [];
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

  const dateMetricOptions = filters.general_metric ? filters.general_metric.map(itemOptionMapper) : [];
  const currentDateMetrics = currentTicket && currentTicket.date_metrics ? currentTicket.date_metrics.split(',').map(itemOptionMapper) : [];
  const [dateMetrics, setDateMetrics] = useState(currentDateMetrics);
  const eventNameOptions = filters.event_name ? filters.event_name.map(itemOptionMapper) : [];
  const currentEventNames = currentTicket && currentTicket.events ? currentTicket.events.split(',').map(itemOptionMapper) : [];
  const [eventNames, setEventNames] = useState(currentEventNames);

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

  const activityMetricOptions = filters.activity_metric ? filters.activity_metric.map(obj => {
    return { key: obj.metric_id, label: obj.metric_name }
  }) : []
  const currentActivityMetric = currentTicket && currentTicket.activity_metric_id ? currentTicket.activity_metric_id.split(',').reduce((o, v) => {
    o[v] = { checked: true }
    return o
  }, {}) : {};
  const [activityMetric, setActivityMetric] = useState(currentActivityMetric)
  const eventMetricOptions = filters.event_metric ? filters.event_metric.map(obj => {
    return { key: obj.event_id, label: obj.event_name }
  }) : []
  const currentConversionMetric = currentTicket && currentTicket.conversion_metric_id ? currentTicket.conversion_metric_id.split(',').reduce((o, v) => {
    o[v] = { checked: true }
    return o
  }, {}) : {};
  const [conversionMetric, setConversionMetric] = useState(currentConversionMetric)
  const currentAvgactionMetric = currentTicket && currentTicket.avg_action_metric_id ? currentTicket.avg_action_metric_id.split(',').reduce((o, v) => {
    o[v] = { checked: true }
    return o
  }, {}) : {};
  const [avgActionMetric, setAvgActionMetric] = useState(currentAvgactionMetric)
  const customMetricOptions = filters.custom_metric ? filters.custom_metric.map(obj => {
    return { key: obj.metric_id, label: obj.metric_name }
  }) : []
  const currentCustomMetric = currentTicket && currentTicket.custom_metric_id ? currentTicket.custom_metric_id.split(',').reduce((o, v) => {
    o[v] = { checked: true }
    return o
  }, {}) : {};
  const [customMetric, setCustomMetric] = useState(currentCustomMetric)
  const currentCohortMetrics = currentTicket && currentTicket.cohort_metrics ? currentTicket.cohort_metrics.split(',').reduce((o, v) => {
    o[v] = { checked: true }
    return o
  }, {}) : {};
  const [cohortMetrics, setCohortMetrics] = useState(currentCohortMetrics);


  const ticketData = () => {
    const selected_activity = Object.keys(activityMetric).filter(v => v != "parent_")
    const selected_activity_metric = activityMetricOptions.filter(o => selected_activity.includes(o.key)).map(o => o.label)
    const selected_conversion = Object.keys(conversionMetric).filter(v => v != "parent_")
    const selected_conversion_metric = eventMetricOptions.filter(o => selected_conversion.includes(o.key)).map(o => o.label)
    const selected_avgaction = Object.keys(avgActionMetric).filter(v => v != "parent_")
    const selected_avgaction_metric = eventMetricOptions.filter(o => selected_avgaction.includes(o.key)).map(o => o.label)
    const selected_custom = Object.keys(customMetric).filter(v => v != "parent_")
    const selected_custom_metric = customMetricOptions.filter(o => selected_custom.includes(o.key)).map(o => o.label)

    const ticket = {
      project: gameId(),
      name: reportName,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      date_diff_start: diffDateStart,
      date_diff_end: diffDateEnd,
      country: countries.map((item) => item.value).join(','),
      experiment: experiments.map((item) => item.value).join(','),
      version: versions.map((item) => item.value).join(','),
      variant: variants.map((item) => item.value).join(','),
      platform: platforms.map((item) => item.value).join(','),
      channel: channels.map((item) => item.value).join(','),
      campaign: campaigns.map((item) => item.value).join(','),
      adgroup: adgroups.map((item) => item.value).join(','),
      creative: creatives.map((item) => item.value).join(','),
      metric_class: metricClass.value,
      baseline: baseline ? baseline.value : null,
      significant_interval: significantInterval,

      date_metrics: selected_activity_metric.join(','),
      activity_metric_id: Object.keys(activityMetric).filter(v => v != "parent_").join(','),
      conversion_metrics: selected_conversion_metric.join(','),
      conversion_metric_id: Object.keys(conversionMetric).filter(v => v != "parent_").join(','),
      avg_action_metrics: selected_avgaction_metric.join(','),
      avg_action_metric_id: Object.keys(avgActionMetric).filter(v => v != "parent_").join(','),
      custom_metrics: selected_custom_metric.join(','),
      custom_metric_id: Object.keys(customMetric).filter(v => v != "parent_").join(','),
      cohort_metrics: Object.keys(cohortMetrics).filter(v => !v.startsWith("parent_")).join(','),
    }
    let change = false
    Object.entries(ticket).forEach(([key, value]) => {
      if (currentTicket && currentTicket[key] != value) {
        change = true
      }
    })
    if (!change && currentTicket) {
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

  const createTicket = async (data) => {
    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
      const response = await fetch(url_builder, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        setError(JSON.stringify(errorData));
        return;
      }
      const result = await response.json();

      // redirect to the ticket page
      if (result && result.id) {
        navigate(`/ab-test-custom-report/${result.id}`);
      }

    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  }
  const editTicket = async (data) => {
    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
      url_builder += `/${id}`
      const response = await fetch(url_builder, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        setError(JSON.stringify(errorData));
        return;
      }
      const result = await response.json();
      console.log('result:', result);

      // redirect to the ticket page
      if (result && result.id) {
        onClose({ status: "EDITED" })
      }

    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  }
  const onSave = () => {
    const data = ticketData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" })
      return
    }
    console.log('data:', data);
    if (currentTicket) {
      editTicket(data.ticket)
    } else {
      createTicket(data.ticket)
    }
  }


  useEffect(() => {
    const fetchFilterValues = async () => {
      try {
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report-ticket/filter-list`
        url_builder += `?project_id=${gameId()}`
        const response = await fetch(url_builder);
        if (!response.ok) {
          const errorData = await response.json();
          setError(JSON.stringify(errorData));
          return;
        }
        const data = await response.json();
        setFilters(data);
        setFetchingFilters(false);
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchFilterValues();

  }, []);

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

  const onCustomSelectChange = (e, handler, options) => {
    const selectall = e.find(e => e.value == "selectall")
    if (e.length > 0 && selectall) {
      handler(options)
    } else {
      handler(e)
    }
  }
  const customSelectOptions = (options) => {
    if (options.length < 100 && options.length > 0) {
      return [{ value: "selectall", label: "Select All" }].concat(options)
    } else {
      return options
    }
  }

  const onMetricChange = (e) => {
    setActivityMetric(e.value)
  }

  return (
    <div className='fixed top-0 left-0 right-0 bottom-0 bg-gray-900/50 z-[99] flex items-center justify-center'>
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
                  disabled={!!!diffDateEnd}
                /> {diffDateEnd}
              </div>
            </div>

            <div className='lg:flex flex-wrap justify-between gap-2 items-end'>
              <div className=''>
                <h5 className='w-[120px]'>AB Test</h5>
                <Select
                  className="basic-multi-select w-[230px]"
                  classNamePrefix="select"
                  options={experimentOptions}
                  value={experiments}
                  onChange={setExperiments}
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
                    label: "Country",
                    options: countryOptions,
                    value: countries,
                    onChange: setCountries
                  },
                  {
                    label: "Version",
                    options: versionOptions,
                    value: versions,
                    onChange: setVersions
                  },
                ].map(item => (
                  <div key={item.label} className=''>
                    <h5 className='w-[120px]'>{item.label}</h5>
                    <Select
                      isMulti
                      isLoading={fetchingFilters}
                      closeMenuOnSelect={false}
                      hideSelectedOptions={false}
                      components={{ Option, MultiValue }}
                      className="basic-multi-select w-full lg:w-[230px]"
                      classNamePrefix="select"
                      onSelectAll={() => { console.log("WHAT") }}
                      value={item.value}
                      options={customSelectOptions(item.options)}
                      onChange={(e) => onCustomSelectChange(e, item.onChange, item.options)}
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
                    <Select
                      isMulti
                      isLoading={fetchingFilters}
                      closeMenuOnSelect={false}
                      hideSelectedOptions={false}
                      components={{ Option, MultiValue }}
                      className="basic-multi-select w-full lg:w-[230px]"
                      classNamePrefix="select"
                      value={item.value}
                      options={customSelectOptions(item.options)}
                      onChange={(e) => onCustomSelectChange(e, item.onChange, item.options)}
                      menuPlacement='top'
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
                <Select
                  className="basic-multi-select w-[150px]"
                  classNamePrefix="select"
                  options={metricClassOptions}
                  value={metricClass}
                  onChange={setMetricClass}
                  menuPlacement='top'
                />
              </div>
              <div className=''>
                <h5>Baseline</h5>
                <Select
                  className="basic-multi-select w-[150px]"
                  classNamePrefix="select"
                  options={baselineOptions}
                  value={baseline}
                  onChange={setBaseline}
                  menuPlacement='top'
                />
              </div>
              <div className=''>
                <h5>Significant interval</h5>
                <InputNumber inputStyle={{ width: '120px', padding: '6px' }} buttonLayout="vertical"
                  value={significantInterval} onValueChange={setSignificantInterval} />
              </div>
            </div>

          </div>
          <div className='lg:w-[790px] p-8 bg-blue-50 '>
            <h3 className='text-xl font-bold mb-2'>Custom metrics</h3>

            <div className='flex flex-wrap gap-x-5 gap-y-1'>
              {
                [
                  {
                    label: "Activity metrics",
                    value: [{ key: "parent_", label: "Activity metrics", children: activityMetricOptions }],
                    selectionKeys: activityMetric,
                    onChange: onMetricChange,
                  },
                  {
                    label: "Cohort metrics",
                    value: treeData,
                    selectionKeys: cohortMetrics,
                    onChange: (e) => setCohortMetrics(e.value),
                  },
                  {
                    label: "Conversion rate",
                    value: [{ key: "parent_", label: "Conversion rate", children: eventMetricOptions }],
                    selectionKeys: conversionMetric,
                    onChange: (e) => setConversionMetric(e.value),
                  },
                  {
                    label: "Avg Action",
                    value: [{ key: "parent_", label: "Avg Action", children: eventMetricOptions }],
                    selectionKeys: avgActionMetric,
                    onChange: (e) => setAvgActionMetric(e.value),
                  },
                  {
                    label: "Custom metrics",
                    value: [{ key: "parent_", label: "Custom metrics", children: customMetricOptions }],
                    selectionKeys: customMetric,
                    onChange: (e) => setCustomMetric(e.value),
                  },
                ].map(item => (
                  <div key={item.label}>
                    <div>
                      <h5 className=''>{item.label}</h5>
                      <Tree
                        selectionMode="checkbox"
                        value={item.value}
                        filter
                        expandedKeys={{ "parent_": true }}
                        selectionKeys={item.selectionKeys}
                        onSelectionChange={item.onChange}
                        className="w-[350px] h-[150px] overflow-auto metric-tree"
                        togglerTemplate={togglerTemplate}
                      />
                    </div>
                  </div>
                ))
              }
            </div>


            <div className='flex justify-between items-center'>
              <h1 className="text-xl md:text-2xl text-gray-800 dark:text-gray-100 font-bold mt-10 mb-4">
                {currentTicket ? "Edit Report Filters" : "Create New Report"}
              </h1>
            </div>

            <h5>Report name <span className='text-red-500'>*</span></h5>
            <InputText style={{ width: '100%' }} value={reportName} onChange={(e) => setReportName(e.target.value)} />
            <div className='mt-10 flex gap-x-5 justify-end'>
              <Button label='Cancel' className="p-button-rounded p-button-text" onClick={() => onClose({ status: "CANCEL" })} />
              <Button onClick={onSave}
                label={creatingTicket ? "Saving" : currentTicket ? "Save Ticket" : "Create Ticket"}
                className="bg-blue-500 text-white hover:bg-blue-600"
              />
            </div>
          </div>


          <div className="flex flex-col gap-y-5">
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
  );
}

export default AbTestNewTicket;