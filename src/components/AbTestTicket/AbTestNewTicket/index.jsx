import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import Select from 'react-select'
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { Slider } from 'primereact/slider';
import { InputNumber } from 'primereact/inputnumber';
import { useNavigate } from 'react-router-dom';



function AbTestNewTicket({ onClose }) {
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
  const [reportName, setReportName] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [diffDateStart, setDiffDateStart] = useState(0);
  const [diffDateEnd, setDiffDateEnd] = useState(30);
  const [countries, setCountries] = useState([]);
  const [versions, setVersions] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [experiments, setExperiments] = useState([]);
  const [dateMetrics, setDateMetrics] = useState([]);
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
  }, []);


  return (
    <div className='fixed top-0 left-0 right-0 bottom-0 bg-gray-900/50 z-[99] flex items-center justify-center'>
      <div className='flex flex-col gap-y-5 max-h-[90vh] overflow-y-auto rounded-xl'>
        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className='flex justify-between items-center'>
            <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold mb-4">
              Create New Report
            </h1>
            <Button label='Cancel' className="p-button-rounded p-button-text" onClick={onClose} />
          </div>
          <br />

          <h5>Report name <span className='text-red-500'>*</span></h5>
          <InputText value={reportName} onChange={(e) => setReportName(e.target.value)} />
          <br />
          <br />

          <div className='flex gap-x-5'>
            <div>
              <h5>Start date </h5>
              <Calendar className='z-[999]' dateFormat="dd/mm/yy" value={startDate} onChange={(e) => setStartDate(e.value)} />
            </div>
            <div>
              <h5>End date </h5>
              <Calendar className='z-[999]' dateFormat="dd/mm/yy" value={endDate} onChange={(e) => setEndDate(e.value)} />
            </div>
          </div>


          <div className='flex gap-x-5'>
            <div>
              <h5>Date diff start</h5>
              <InputNumber value={diffDateStart} onValueChange={(e) => setDiffDateStart(e.value)} />
            </div>
            <div>
              <h5>Date diff end</h5>
              <InputNumber value={diffDateEnd} onValueChange={(e) => setDiffDateEnd(e.value)} />
            </div>
          </div>


          <br />
          <div>
            <h5>Country</h5>
            <Select
              isMulti
              isLoading={fetchingFilters}
              closeMenuOnSelect={false}
              className="basic-multi-select min-w-[200px]"
              classNamePrefix="select"
              options={countryOptions}
              value={countries}
              onChange={(e) => setCountries(e)}
            />
          </div>
          <br />

          <div>
            <h5>Version</h5>
            <Select
              isMulti
              isLoading={fetchingFilters}
              closeMenuOnSelect={false}
              className="basic-multi-select min-w-[200px]"
              classNamePrefix="select"
              options={versionOptions}
              value={versions}
              onChange={(e) => setVersions(e)}
            />
          </div>
          <br />


          <div>
            <h5>Platform</h5>
            <Select
              isMulti
              isLoading={fetchingFilters}
              closeMenuOnSelect={false}
              className="basic-multi-select min-w-[200px]"
              classNamePrefix="select"
              options={platformOptions}
              value={platforms}
              onChange={(e) => setPlatforms(e)}
            />
          </div>
          <br />


          <div>
            <h5>Experiment</h5>
            <Select
              isMulti
              isLoading={fetchingFilters}
              closeMenuOnSelect={false}
              className="basic-multi-select min-w-[200px]"
              classNamePrefix="select"
              options={experimentOptions}
              value={experiments}
              onChange={(e) => setExperiments(e)}
            />
          </div>
          <br />


          <div>
            <h5>General metrics</h5>
            <Select
              isMulti
              isLoading={fetchingFilters}
              closeMenuOnSelect={false}
              className="basic-multi-select min-w-[200px]"
              classNamePrefix="select"
              options={dateMetricOptions}
              value={dateMetrics}
              onChange={(e) => setDateMetrics(e)}
            />
          </div>
          <br />

{/* 
          <div>
            <h5>Cohort metrics</h5>
            <Select
              isMulti
              isLoading={fetchingFilters}
              closeMenuOnSelect={false}
              className="basic-multi-select min-w-[200px]"
              classNamePrefix="select"
              options={cohortMetricOptions}
              value={cohortMetrics}
              onChange={(e) => setCohortMetrics(e)}
            />
          </div>
          <br />


          <div>
            <h5>Avg events</h5>
            <Select
              isMulti
              isLoading={fetchingFilters}
              closeMenuOnSelect={false}
              className="basic-multi-select min-w-[200px]"
              classNamePrefix="select"
              options={avgEventOptions}
              value={avgEvents}
              onChange={(e) => setAvgEvents(e)}
            />
          </div>
          <br />


          <div>
            <h5>Cvr events</h5>
            <Select
              isMulti
              isLoading={fetchingFilters}
              closeMenuOnSelect={false}
              className="basic-multi-select min-w-[200px]"
              classNamePrefix="select"
              options={cvrEventOptions}
              value={cvrEvents}
              onChange={(e) => setCvrEvents(e)}
            />
          </div>
          <br /> */}

          <div className="flex flex-col gap-y-5">
            <Button onClick={createTicket} label="Create Ticket" className="bg-blue-500 text-white hover:bg-blue-600" />
          </div>

          <div className='h-[220px]'></div>
        </div>
      </div>
    </div>
  );
}

export default AbTestNewTicket;