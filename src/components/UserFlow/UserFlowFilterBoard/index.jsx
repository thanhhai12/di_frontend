import { useState, useEffect, useMemo } from 'react';
import { Checkbox } from 'primereact/checkbox';
import { Slider } from 'primereact/slider';
import { MultiSelect } from 'primereact/multiselect';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import ErrorMessage from '../../ErrorMessage';
import { useSelector, useDispatch } from "react-redux";
import MyDateRangePicker from '../../AbTestTicket/AbTestNewTicket/MyDateRangePicker';
import { InputText } from "primereact/inputtext";

function UserFlowFilterBoard({ currentTicket, onClose, localKey }) {
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});

  const current = useMemo(() => {
    return {
      startDate: currentTicket?.start_date ? new Date(currentTicket.startDate) : new Date(),
      endDate: currentTicket?.end_date ? new Date(currentTicket.endDate) : new Date(),
      diffDateStart: currentTicket?.date_diff_start,
      diffDateEnd: currentTicket?.date_diff_end,

      experiment: currentTicket?.experiment || null,
      variant: (currentTicket?.variant || "").split(",").filter(x => x != ""),
      version: (currentTicket?.version || "").split(",").filter(x => x != ""),
      country: (currentTicket?.country || "").split(",").filter(x => x != ""),

      channel: (currentTicket?.channel || "").split(",").filter(x => x != ""),
      campaign: (currentTicket?.campaign || "").split(",").filter(x => x != ""),
      adgroup: (currentTicket?.adgroup || "").split(",").filter(x => x != ""),
      creative: (currentTicket?.creative || "").split(",").filter(x => x != ""),

      includeSegment: (currentTicket?.include_segment || "").split(",").filter(x => x != ""),
      excludeSegment: (currentTicket?.exclude_segment || "").split(",").filter(x => x != ""),
      segmentDateDiff: currentTicket?.segment_date_diff,

      reportName: currentTicket?.name,
      stepLimit: currentTicket?.step_limit || null,
      firstEvent: currentTicket?.first_event || null,
      lastEvent: currentTicket?.last_event || null,
      event: (currentTicket?.event_id || "").split(",").filter(x => x != ""),
    }
  }, [currentTicket])
  const options = useMemo(() => {
    const itemOptionMapper = (item) => { return { value: item, label: item } }
    return {
      experiment: (filters?.experiment || []).map(itemOptionMapper),
      country: (filters?.country || []).map(itemOptionMapper),
      version: (filters?.version || []).map(itemOptionMapper),
      variant: (filters?.variant || []).map(itemOptionMapper),

      channel: (filters?.channel || []).map(itemOptionMapper),
      campaign: (filters?.campaign || []).map(itemOptionMapper),
      adgroup: (filters?.adgroup || []).map(itemOptionMapper),
      creative: (filters?.creative || []).map(itemOptionMapper),

      events: (filters?.event_metric || []).map(item => { return { value: item.event_id, label: item.event_name } }),
    }
  }, [filters])

  const [startDate, setStartDate] = useState(current.startDate);
  const [endDate, setEndDate] = useState(current.endDate);
  const [diffDateStart, setDiffDateStart] = useState(current.diffDateStart);
  const [diffDateEnd, setDiffDateEnd] = useState(current.diffDateEnd);

  const [experiment, setExperiment] = useState(current.experiment);
  const [countries, setCountries] = useState(current.country);
  const [versions, setVersions] = useState(current.version);
  const [variants, setVariants] = useState(current.variant);

  const [channels, setChannels] = useState(current.channel);
  const [campaigns, setCampaigns] = useState(current.campaign);
  const [adgroups, setAdgroups] = useState(current.adgroup);
  const [creatives, setCreatives] = useState(current.creative);

  const [includeSegment, setIncludeSegment] = useState(current.includeSegment);
  const [excludeSegment, setExcludeSegment] = useState(current.excludeSegment);
  const [segmentDateDiff, setSegmentDateDiff] = useState(current.segmentDateDiff);


  const [reportName, setReportName] = useState(current.reportName);
  const [stepLimit, setStepLimit] = useState(current.stepLimit);
  const [firstEvent, setFirstEvent] = useState(current.firstEvent);
  const [lastEvent, setLastEvent] = useState(current.lastEvent);
  const [event, setEvent] = useState(current.event);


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
    <div className='fixed inset-0 bg-gray-900/50 z-[99] flex items-center justify-center'>
      <div className='filter-board text-sm ring-3 flex flex-col gap-y-5 max-h-[99vh] overflow-y-auto rounded-xl'>
        <div className="dark:bg-gray-800 shadow-lg rounded-sm
          border border-gray-200 dark:border-gray-700
          flex flex-col lg:flex-row bg-blue-50 bg-white
        ">

          <div className='lg:w-[620px] bg-gray-50 p-9'>

            <h3 className='text-xl font-bold mb-2'>User Path</h3>
            <div className='lg:flex flex-wrap justify-between gap-2 items-end mb-4'>

              <div className=''>
                <h5 className=''>Report Name<span className="text-red-500">*</span></h5>
                <InputText
                  className="w-[260px]"
                  value={reportName}
                  onChange={e => setReportName(e.value)}
                />
              </div>
              <div className=''>
                <h5 className=''>Step limit</h5>
                <InputNumber
                  className="w-[260px]"
                  value={stepLimit}
                  onChange={e => setStepLimit(e.value)}
                />
              </div>
              {
                [
                  {
                    label: "First Event",
                    options: options.events,
                    value: firstEvent,
                    onChange: setFirstEvent
                  },
                  {
                    label: "Last Event",
                    options: options.events,
                    value: lastEvent,
                    onChange: setLastEvent
                  },
                ].map(item => (
                  <div key={item.label} className=''>
                    <h5 className=''>{item.label}</h5>
                    <Dropdown
                      showClear
                      loading={fetchingFilters}
                      className="w-[260px]"
                      options={item.options}
                      onChange={e => item.onChange(e.value)}
                      value={item.value}
                      placeholder="Select..."
                      virtualScrollerOptions={{ itemSize: 43 }}
                      filter
                    />
                  </div>
                ))
              }
            </div>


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
                  options={options.experiment}
                  onChange={e => setExperiment(e.value)}
                  value={experiment}
                  placeholder="Select..."
                />
              </div>
              {
                [
                  {
                    label: "Variant",
                    options: options.variant,
                    value: variants,
                    onChange: (e) => { setVariants(e); }
                  },
                  {
                    label: "Version",
                    options: options.version,
                    value: versions,
                    onChange: setVersions
                  },
                  {
                    label: "Country",
                    options: options.country,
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
                    options: options.channel,
                    value: channels,
                    onChange: setChannels
                  },
                  {
                    label: "Campaign",
                    options: options.campaign,
                    value: campaigns,
                    onChange: setCampaigns
                  },
                  {
                    label: "Adgroup",
                    options: options.adgroup,
                    value: adgroups,
                    onChange: setAdgroups
                  },
                  {
                    label: "Creative",
                    options: options.creative,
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
                      filter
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
                    options: options.events,
                    value: includeSegment,
                    onChange: setIncludeSegment
                  },
                  {
                    label: "Exclude event",
                    options: options.events,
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
    </div >
  )
}

export default UserFlowFilterBoard