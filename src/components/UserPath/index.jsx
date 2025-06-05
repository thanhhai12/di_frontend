import { useState, useEffect } from 'react';
import ErrorMessage from '../ErrorMessage';
import { Button } from "primereact/button";
import './user-path.css'
import UserPathSelector from './UserPathSelector';
import InsetSpinner from '../InsetSpinner'
import { useSelector, useDispatch } from "react-redux";
import Plot from "react-plotly.js";

function UserPath() {
  const selectedGame = useSelector((state) => state.game.selectedGame);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [chartDataWithTimePrimary, setChartDataWithTimePrimary] = useState(null);
  const [chartDataWithTimeComparative, setChartDataWithTimeComparative] = useState(null);

  const [chartDataPrimary, setChartDataPrimary] = useState(null);
  const [chartDataComparative, setChartDataComparative] = useState(null);

  const [refreshCount, setRefreshCount] = useState(0);

  const currentAdditionalCohort = JSON.parse(localStorage.getItem("additionalCohort"))
  const [additionalCohort, setAdditionalCohort] = useState(currentAdditionalCohort);

  const chartDataPrimaryByMin = (chartDataWithTimePrimary || []).reduce((o, item) => {
    const mins = item.floor_mins;
    if (!o[mins]) {
      o[mins] = [item];
    } else {
      o[mins] = o[mins].concat(item);
      o[mins] = o[mins].sort((a, b) => b.user_rate - a.user_rate)
    }
    return o;
  }, {});
  const chartDataComparativeByMin = (chartDataWithTimeComparative || []).reduce((o, item) => {
    const mins = item.floor_mins;
    if (!o[mins]) {
      o[mins] = [item];
    } else {
      o[mins] = o[mins].concat(item);
      o[mins] = o[mins].sort((a, b) => b.user_rate - a.user_rate)
    }
    return o;
  }, {});

  const trace1 = {
    x: (chartDataPrimary || []).map(item => item.event_name),
    y: (chartDataPrimary || []).map(item => item.user_rate),
    name: "Primary",
    type: 'scatter',
    line: {
      width: 3,
      // color: "#6366f1",
    },
    fill: 'tozeroy',
  };
  const trace2 = {
    x: (chartDataComparative || []).map(item => item.event_name),
    y: (chartDataComparative || []).map(item => item.user_rate),
    name: "Comparative",
    type: 'scatter',
    line: {
      width: 3
    },
    fill: 'tozeroy',
  };
  const plotLayout = {
    margin: { l: 55, r: 60, t: 60, b: 100 },
    hovermode: "x unified",
  }


  const getFilterValuesPrimary = () => {
    const savedValues = JSON.parse(
      localStorage.getItem("savedPrimaryCohortFilterVal")
    );
    const filterId = JSON.parse(
      localStorage.getItem("savedPrimaryCohortFilterId")
    );
    return [getFilterValues(savedValues), filterId, setChartDataWithTimePrimary, setChartDataPrimary]
  }
  const getFilterValuesComparative = () => {
    const savedValues = JSON.parse(
      localStorage.getItem("savedSecondaryCohortFilterVal")
    );
    const filterId = JSON.parse(
      localStorage.getItem("savedSecondaryCohortFilterId")
    );
    return [getFilterValues(savedValues), filterId, setChartDataWithTimeComparative, setChartDataComparative]
  }
  const getFilterValues = (savedValues) => {
    const formatLocalDate = (date) => {
      const d = new Date(date);
      return d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
    };

    const values = {
      ab_test: savedValues?.experiment,
      project: selectedGame.id,

      start_date: formatLocalDate(savedValues?.startDate || new Date()),
      end_date: formatLocalDate(savedValues?.endDate || new Date()),

      date_diff_start: savedValues?.diffDateStart,
      date_diff_end: savedValues?.diffDateEnd,

      variant: (savedValues?.variant || []).join(","),
      version: (savedValues?.version || []).join(","),
      country: (savedValues?.country || []).join(","),

      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),

      include_segment: (savedValues?.includeSegment || []).join(","),
      exclude_segment: (savedValues?.excludeSegment || []).join(","),
      segment_date_diff: savedValues?.segmentDateDiff,

      event: (savedValues?.event || []).join(",")
    };
    return values;
  };

  useEffect(() => {
    const fetchUserPathChart = async (getFilters, isSetLoading = true) => {
      try {
        if (!selectedGame) return
        setLoading(true)
        const [payload, filterId, setTimeChart, setClassicChart] = getFilters();
        setTimeChart(null)
        setClassicChart(null)
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/user-path/chart`
        if (filterId) {
          url_builder += `?filter_id=${filterId}`;
        }
        if (refreshCount > 0) {
          url_builder += `&refresh=true`;
        }
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          const data = await response.json();
          setTimeChart(data.chart_data.funnel_with_time);
          setClassicChart(data.chart_data.classic_funnel)
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
        if (isSetLoading) {
          setLoading(false)
        }
      } catch (error) {
        console.error('Error:', error);
      }
    };

    if (additionalCohort) {
      fetchUserPathChart(getFilterValuesPrimary, false);
      fetchUserPathChart(getFilterValuesComparative);
    } else {
      setChartDataWithTimeComparative(null)
      setChartDataComparative(null)
      fetchUserPathChart(getFilterValuesPrimary);
    }
  }, [refreshCount, selectedGame]);

  const test = () => {
    const min = "0"
    console.log(chartDataComparativeByMin[min]);
    console.log(chartDataPrimaryByMin[min]);

  }

  const addComparativeCohort= () => { 
    setAdditionalCohort(true)
    localStorage.setItem("additionalCohort", JSON.stringify(true))
    localStorage.setItem("savedSecondaryCohortFilterVal", localStorage.getItem("savedPrimaryCohortFilterVal"))
  }

  return (
    <div>
      {/* <Button label='Test' onClick={test} /> */}
      <div className='flex flex-wrap gap-6 justify-center mb-8 items-center'>
        {additionalCohort ?
          <UserPathSelector
            isSecondary
            onRemove={() => {
              setAdditionalCohort(false)
              localStorage.setItem("additionalCohort", JSON.stringify(false))
            }}
          />
          : <div>
            <Button
              label='Add Cohort'
              onClick={addComparativeCohort}
              outlined
            />
          </div>

        }
        <UserPathSelector />
      </div>
      <div className='mb-6 flex justify-end'>
        <Button label='Refresh' onClick={() => setRefreshCount(refreshCount + 1)} />
      </div>
      <div className='relative rounded-xl ring-2 overflow-hidden mb-6'>
        <InsetSpinner loading={loading} />
        <Plot
          data={[trace1, trace2]}
          layout={plotLayout}
          className="w-full"
          config={{ displaylogo: false, responsive: true }}
          style={{ minHeight: 320 }}
        />
      </div>
      <div className='relative ring-2 bg-white rounded-xl p-6'>
        <InsetSpinner loading={loading} />
        <div className='flex w-full justify-between mb-5 font-bold'>
          {chartDataWithTimeComparative ? (
            <>
              <div className='min-w-[0px]'>
              </div>
              <div>
                Comparative Cohort
              </div>
            </>
          ) : null}
          <div>
            Time since the first launch
          </div>
          <div className=''>
            Primary Cohort
          </div>
          <div className='min-w-[150px] ml-6'>
            Event
          </div>
        </div>
        <div className='text-sm'>
          {Object.keys(chartDataPrimaryByMin).map((mins) => (
            <div key={mins}>
              <div className={`flex ${chartDataWithTimeComparative ? "justify-center" : null}  items-center my-2`}>
                {chartDataWithTimeComparative ? (<>
                  <div className='w-[300px] flex justify-end'>
                    <div className='flex bg-white rounded px-3 ring-1'>
                      Active:
                      <div className='ml-1'>{(chartDataComparativeByMin[mins][0] || {}).active_users}</div>
                      <div className='ml-1'>({((chartDataComparativeByMin[mins][0] || {}).pct_active_users * 100).toFixed(2)}%)</div>
                    </div>
                  </div>
                  <div className='w-[40px] h-[2px] bg-red-200 mx-2'></div>
                </>) : null}
                <div>
                  {chartDataPrimaryByMin[mins][0].floor_mins}min
                </div>
                <div className='w-[40px] h-[2px] bg-blue-200 mx-2'></div>
                <div className='w-[300px] flex '>
                  <div className='flex bg-white rounded px-3 ring-1'>
                    Active:
                    <div className='ml-1'>{chartDataPrimaryByMin[mins][0].active_users}</div>
                    <div className='ml-1'>({(chartDataPrimaryByMin[mins][0].pct_active_users * 100).toFixed(2)}%)</div>
                  </div>
                </div>

                <div className='min-w-[150px] ml-6'>
                </div>
              </div>
              {chartDataPrimaryByMin[mins].map((event, idx) => (
                <div key={idx} className='relative flex items-center hover:bg-gray-200 rounded'>
                  {chartDataWithTimeComparative && (
                    <>
                      <div className='w-full flex justify-end items-center primary-bar pl-12'>
                        {chartDataComparativeByMin[mins][idx].event_name == event.event_name &&
                          <div className='relative h-[15px] bg-red-400 rounded' style={{ width: `${(chartDataComparativeByMin[mins][idx].user_rate * 100).toFixed(2)}%` }}>
                            <div className='absolute right-[100%] mr-1'>
                              {(chartDataComparativeByMin[mins][idx].user_rate * 100).toFixed(2)}%
                            </div>
                          </div>
                        }
                      </div>
                    </>
                  )}
                  <div className='w-[80px]'>
                  </div>
                  <div className='w-full flex items-center primary-bar pr-12'>
                    <div className='relative h-[15px] bg-blue-400 rounded' style={{ width: `${(event.user_rate * 100).toFixed(2)}%` }}>
                      <div className='absolute left-[100%] ml-1'>
                        {(event.user_rate * 100).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                  <div className='min-w-[150px] ml-6'>
                    {event.event_name}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  )
}

export default UserPath