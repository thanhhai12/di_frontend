import React, { useState, useEffect } from 'react';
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
import { Option, MultiValue } from './CustomSelect';
import { CascadeSelect } from 'primereact/cascadeselect';
import './custom-select.css';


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
  const currentCohortMetrics = currentTicket && currentTicket.cohort_metrics ? currentTicket.cohort_metrics.split(',') : [];
  const [cohortMetrics, setCohortMetrics] = useState(currentCohortMetrics);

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


  const ticketData = () => {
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
      cohort_metrics: cohortMetrics.join(','),
      date_metrics: dateMetrics.map((item) => item.value).join(','),
      events: eventNames.map((item) => item.value).join(','),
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

  const createTicket = async () => {
    const data = ticketData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" })
      return
    }
    console.log('data:', data);
    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
      const response = await fetch(url_builder, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data.ticket),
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
  const editTicket = async () => {
    const data = ticketData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" })
      return
    }
    console.log('data:', data);
    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
      url_builder += `/${id}`
      const response = await fetch(url_builder, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data.ticket),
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

  const addToCohortMetric = (e) => {
    console.log(e.value.key);
    if (!cohortMetrics.includes(e.value.key)) {
      setCohortMetrics([e.value.key, ...cohortMetrics])
    }
  }

  return (
    <div className='fixed top-0 left-0 right-0 bottom-0 bg-gray-900/50 z-[99] flex items-center justify-center'>
      <div className='flex flex-col gap-y-5 max-h-[99vh] overflow-y-auto rounded-xl'>
        <div className="dark:bg-gray-800 shadow-lg rounded-sm
          border border-gray-200 dark:border-gray-700
          flex flex-col lg:flex-row bg-blue-50 bg-white
        ">
          <div className='max-w-[650px] bg-gray-50 p-8'>

            <h3 className='text-xl font-bold'>General Filters</h3>
            <div className='flex flex-col lg:flex-row lg:items-center mb-1'>
              <h5 className='min-w-[100px]'>Date range</h5>
              <MyDateRangePicker
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />
            </div>


            <div className='flex flex-col lg:flex-row lg:items-center mt-1 mb-1'>
              <h5 className='w-[100px]'>Date diff</h5>
              <InputNumber inputStyle={{ width: '4rem', padding: '4px 6px 4px 6px' }} buttonLayout="vertical" value={diffDateStart} onValueChange={(e) => setDiffDateStart(e.value)} />
              <h5 className='ml-4 mr-4'>-</h5>
              <InputNumber inputStyle={{ width: '4rem', padding: '4px 6px 4px 6px' }} value={diffDateEnd} onValueChange={(e) => setDiffDateEnd(e.value)} />

            </div>
            <div className='flex flex-col lg:flex-row lg:items-center mb-1'>
              <h5 className='w-[120px]'>AB Test</h5>
              <Select
                className="basic-multi-select w-full"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={setExperiments}
              />
            </div>
            {
              [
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
                {
                  label: "Variant",
                  options: variantOptions,
                  value: variants,
                  onChange: (e) => { setVariants(e); setBaseline(null) }
                },
              ].map(item => (
                <div key={item.label} className='flex flex-col lg:flex-row lg:items-center mb-1'>
                  <h5 className='w-[120px]'>{item.label}</h5>
                  <Select
                    isMulti
                    isLoading={fetchingFilters}
                    closeMenuOnSelect={false}
                    hideSelectedOptions={false}
                    components={{ Option, MultiValue }}
                    className="basic-multi-select w-full"
                    classNamePrefix="select"
                    options={item.options}
                    value={item.value}
                    onChange={item.onChange}
                  // placeholder="Leave empty to select all"
                  />
                </div>
              ))
            }


            <br />
            <h3 className='text-xl font-bold'>UA Filters</h3>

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
                <div key={item.label} className='flex flex-col lg:flex-row lg:items-center mb-1'>
                  <h5 className='w-[120px]'>{item.label}</h5>
                  <Select
                    isMulti
                    isLoading={fetchingFilters}
                    closeMenuOnSelect={false}
                    hideSelectedOptions={false}
                    components={{ Option }}
                    className="basic-multi-select w-full"
                    classNamePrefix="select"
                    options={item.options}
                    value={item.value}
                    onChange={item.onChange}
                  />
                </div>
              ))
            }


            <br />
            <h3 className='text-xl font-bold'>Calculation properties</h3>

            <div className='flex flex-col lg:flex-row'>
              <div className='mr-3'>
                <h5>Metric class</h5>
                <Select
                  className="basic-multi-select w-[200px]"
                  classNamePrefix="select"
                  options={metricClassOptions}
                  value={metricClass}
                  onChange={setMetricClass}
                  menuPlacement='top'
                />
              </div>
              <div className='mr-3'>
                <h5>Baseline</h5>
                <Select
                  className="basic-multi-select w-[200px]"
                  classNamePrefix="select"
                  options={baselineOptions}
                  value={baseline}
                  onChange={setBaseline}
                  menuPlacement='top'
                />
              </div>
              <div>
                <h5>Significant interval</h5>
                <InputNumber inputStyle={{ width: '150px', padding: '6px' }} buttonLayout="vertical"
                  value={significantInterval} onValueChange={setSignificantInterval} />
              </div>
            </div>

          </div>
          <div className='max-w-[660px] p-8 bg-blue-50 '>
            <h3 className='text-xl font-bold'>Custom metrics</h3>

            <div >
              <div className='flex gap-x-3 mt-4 mb-4'>
                <div className=''>
                  <CascadeSelect onChange={addToCohortMetric} options={treeData}
                    optionLabel="label" optionGroupLabel="label"
                    optionGroupChildren={['children', 'children', 'children']}
                    style={{ width: '200px' }}
                    placeholder='Cohort metrics...'
                  />
                </div>
                <div className='w-full max-h-[150px] overflow-y-auto'>
                  <h5 className='font-bold'>Selected Cohort metrics</h5>
                  {cohortMetrics.map((item) => (
                    <div key={item} className='cursor-pointer hover:line-through'
                      onClick={() => {
                        setCohortMetrics(cohortMetrics.filter(metric => metric !== item))
                      }}>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

            </div>


            {
              [
                {
                  label: "General metrics",
                  options: dateMetricOptions,
                  value: dateMetrics,
                  onChange: setDateMetrics
                },
                {
                  label: "Event name",
                  options: eventNameOptions,
                  value: eventNames,
                  onChange: setEventNames
                },
              ].map(item => (
                <div key={item.label} className='flex flex-col lg:flex-row lg:items-center mb-1'>
                  <h5 className='w-[120px]'>{item.label}</h5>
                  <Select
                    isMulti
                    isLoading={fetchingFilters}
                    closeMenuOnSelect={false}
                    hideSelectedOptions={false}
                    components={{ Option, MultiValue }}
                    className="basic-multi-select w-full"
                    classNamePrefix="select"
                    options={item.options}
                    value={item.value}
                    onChange={item.onChange}
                    filterOption={createFilter({ ignoreAccents: false })}
                  />
                </div>
              ))
            }

            <div className='flex justify-between items-center'>
              <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold mt-10 mb-5">
                {currentTicket ? "Edit Report Filters" : "Create New Report"}
              </h1>
            </div>

            <h5>Report name <span className='text-red-500'>*</span></h5>
            <InputText style={{ width: '100%' }} value={reportName} onChange={(e) => setReportName(e.target.value)} />
            <div className='mt-10 flex gap-x-5 justify-end'>
              <Button label='Cancel' className="p-button-rounded p-button-text" onClick={() => onClose({ status: "CANCEL" })} />
              <Button onClick={currentTicket ? editTicket : createTicket} label={creatingTicket ? "Saving" : currentTicket ? "Save Ticket" : "Create Ticket"} className="bg-blue-500 text-white hover:bg-blue-600" />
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
    </div>
  );
}

export default AbTestNewTicket;