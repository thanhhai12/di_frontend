import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import Select, { components } from 'react-select';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { Slider } from 'primereact/slider';
import { InputNumber } from 'primereact/inputnumber';
import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../../ErrorMessage';



function AbTestNewTicket({ currentTicket, onClose }) {
  const navigate = useNavigate();
  const selectedGame = useSelector((state) => state.selectedGame);
  const gameId = () => {
    if (selectedGame) {
      return selectedGame.id;
    } else {
      return null;
    }
  }
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [error, setError] = useState(null);

  const currentReportName = currentTicket ? currentTicket.name : "";
  const [reportName, setReportName] = useState(currentReportName);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [diffDateStart, setDiffDateStart] = useState(0);
  const [diffDateEnd, setDiffDateEnd] = useState(30);
  const [countries, setCountries] = useState([]);
  const [versions, setVersions] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [experiments, setExperiments] = useState([]);
  const currentTicketDateMetrics = currentTicket ? currentTicket.date_metrics
    .split(',').map((item) => { return { value: item, label: item } }) : [];
  const [dateMetrics, setDateMetrics] = useState(currentTicketDateMetrics);
  const [cohortMetrics, setCohortMetrics] = useState([]);
  const [avgEvents, setAvgEvents] = useState([]);
  const [cvrEvents, setCvrEvents] = useState([]);

  const [filters, setFilters] = useState({});
  const countryOptions = filters.country ? filters.country.map(
    (item) => { return { value: item, label: item } }
  ) : [];
  const versionOptions = filters.version ? filters.version.map(
    (item) => { return { value: item, label: item } }
  ) : [];
  const platformOptions = filters.platform ? filters.platform.map(
    (item) => { return { value: item, label: item } }
  ) : [];
  const experimentOptions = filters.experiment ? filters.experiment.map(
    (item) => { return { value: item, label: item } }
  ) : [];
  const dateMetricOptions = filters.general_metric ? filters.general_metric.map(
    (item) => { return { value: item, label: item } }
  ) : [];
  const cohortMetricOptions = filters.cohort_metrics ? filters.cohort_metrics.map(
    (item) => { return { value: item, label: item } }
  ) : [];
  const avgEventOptions = filters.event ? filters.event.map(
    (item) => { return { value: item, label: item } }
  ) : [];
  const cvrEventOptions = filters.event ? filters.event.map(
    (item) => { return { value: item, label: item } }
  ) : [];
  const Option = (props) => {
    return (
      <div>
        <components.Option {...props}>
          <input
            type="checkbox"
            checked={props.isSelected}
            onChange={() => null}
          />{" "}
          <label>{props.label}</label>
        </components.Option>
      </div>
    );
  };


  const createTicket = async () => {
    const data = {
      project: gameId(),
      name: reportName,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      diff_date_start: diffDateStart,
      diff_date_end: diffDateEnd,
      country: countries.map((item) => item.value).join(','),
      version: versions.map((item) => item.value).join(','),
      platform: platforms.map((item) => item.value).join(','),
      experiment: experiments.map((item) => item.value).join(','),
      date_metrics: dateMetrics.map((item) => item.value).join(','),
      cohort_metrics: cohortMetrics.map((item) => item.value).join(','),
      avg_events: avgEvents.map((item) => item.value).join(','),
      cvr_events: cvrEvents.map((item) => item.value).join(','),
    }
    console.log('data:', data);
    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket/create`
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
      console.log('result:', result);

      // redirect to the ticket page
      if (result && result.id) {
        navigate(`/ab-test-custom-report/${result.id}`);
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
        if (selectedGame) {
          url_builder += `?project_id=${gameId()}`
        }
        const response = await fetch(url_builder);
        const data = await response.json();
        setFilters(data);
        setFetchingFilters(false);
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchFilterValues();
    console.log("currentTicket:", currentTicket);

  }, []);


  return (
    <div className='fixed top-0 left-0 right-0 bottom-0 bg-gray-900/50 z-[99] flex items-center justify-center'>
      <div className='flex flex-col gap-y-5 max-h-[95vh] overflow-y-auto rounded-xl'>
        <div className="flex bg-white dark:bg-gray-800 shadow-lg rounded-sm border border-gray-200 dark:border-gray-700">

          <div className='w-[500px] bg-gray-50 p-8'>

            <h3 className='text-xl font-bold'>General Filters</h3>
            <div className='flex gap-x-3'>
              <div>
                <h5>Start date </h5>
                <Calendar className='z-[999]' dateFormat="dd/mm/yy" value={startDate} onChange={(e) => setStartDate(e.value)} />
              </div>
              <div>
                <h5>End date </h5>
                <Calendar className='z-[999]' dateFormat="dd/mm/yy" value={endDate} onChange={(e) => setEndDate(e.value)} />
              </div>
            </div>


            <div className='flex gap-x-3 mt-1'>
              <div className='flex items-center gap-x-3'>
                <h5>Date diff</h5>
                <InputNumber inputStyle={{ width: '4rem', padding: '6px' }} buttonLayout="vertical" value={diffDateStart} onValueChange={(e) => setDiffDateStart(e.value)} />
              </div>
              <div className='flex items-center gap-x-3'>
                <h5>-</h5>
                <InputNumber inputStyle={{ width: '4rem', padding: '6px' }} value={diffDateEnd} onValueChange={(e) => setDiffDateEnd(e.value)} />
              </div>
            </div>


            <div>
              <h5>Country</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={countryOptions}
                value={countries}
                onChange={(e) => setCountries(e)}
              />
            </div>

            <div>
              <h5>AB Test</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={(e) => setExperiments(e)}
              />
            </div>

            <div>
              <h5>Variant</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={(e) => setExperiments(e)}
              />
            </div>


            <br />
            <h3 className='text-xl font-bold'>UA Filters</h3>

            <div>
              <h5>Channel</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={(e) => setExperiments(e)}
              />
            </div>


            <div>
              <h5>Campaign</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={(e) => setExperiments(e)}
              />
            </div>


            <div>
              <h5>Adgroup</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={(e) => setExperiments(e)}
              />
            </div>


            <div>
              <h5>Creative</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={(e) => setExperiments(e)}
              />
            </div>


            <br />
            <h3 className='text-xl font-bold'>Calculation properties</h3>

            <div className='flex'>
              <div className='mr-3'>
                <h5>Metric class</h5>
                <Select
                  isMulti
                  isLoading={fetchingFilters}
                  closeMenuOnSelect={false}
                  hideSelectedOptions={false}
                  components={{ Option }}
                  className="basic-multi-select min-w-[200px]"
                  classNamePrefix="select"
                  options={experimentOptions}
                  value={experiments}
                  onChange={(e) => setExperiments(e)}
                />
              </div>
              <div>
                <h5>Baseline</h5>
                <Select
                  isMulti
                  isLoading={fetchingFilters}
                  closeMenuOnSelect={false}
                  hideSelectedOptions={false}
                  components={{ Option }}
                  className="basic-multi-select min-w-[200px]"
                  classNamePrefix="select"
                  options={experimentOptions}
                  value={experiments}
                  onChange={(e) => setExperiments(e)}
                />
              </div>
            </div>
            <div className='flex gap-x-5 mt-2 items-center'>
              <h5>Significant interval</h5>
              <InputNumber inputStyle={{ width: '150px', padding: '6px' }} buttonLayout="vertical" value={diffDateStart} onValueChange={(e) => setDiffDateStart(e.value)} />
            </div>

          </div>
          <div className='p-8 bg-blue-50 w-[500px]'>
            <h3 className='text-xl font-bold'>Custom metrics</h3>

            <div>
              <h5>Cohort metrics</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={(e) => setExperiments(e)}
              />
            </div>

            <div>
              <h5>General metrics</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={dateMetricOptions}
                value={dateMetrics}
                onChange={(e) => setDateMetrics(e)}
              />
            </div>

            <div>
              <h5>Event name</h5>
              <Select
                isMulti
                isLoading={fetchingFilters}
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option }}
                className="basic-multi-select min-w-[200px]"
                classNamePrefix="select"
                options={experimentOptions}
                value={experiments}
                onChange={(e) => setExperiments(e)}
              />
            </div>

            <div className='flex justify-between items-center'>
              <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold mt-10 mb-5">
                {currentTicket ? "Edit Report" : "Create New Report"}
              </h1>
            </div>

            <h5>Report name <span className='text-red-500'>*</span></h5>
            <InputText style={{ width: '100%' }} value={reportName} onChange={(e) => setReportName(e.target.value)} />
            <div className='mt-10 flex gap-x-5 justify-end'>
              <Button label='Cancel' className="p-button-rounded p-button-text" onClick={onClose} />
              <Button onClick={createTicket} label={creatingTicket ? "Saving" : currentTicket ? "Save Ticket" : "Create Ticket"} className="bg-blue-500 text-white hover:bg-blue-600" />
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