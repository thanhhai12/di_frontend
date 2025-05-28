import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from 'react-router-dom';
import AbTestNewTicket from '../AbTestNewTicket';
import ConfirmDeletion from '../../ConfirmDeletion';
import ErrorMessage from '../../ErrorMessage';
import AbTestChart from './AbTestChart';
import { Dropdown } from 'primereact/dropdown';
import { selectTicket, clearTicket } from '../../../action/TicketSelect';
import { selectExperiment, deselectExperiment } from '../../../action/ExperimentSelect';
import { selectGame, deselectGame } from '../../../action/GameSelect';


function AbTestTicketDetail() {
  const navigate = useNavigate();
  const { id } = useParams();  // Get ticket ID from URL
  const dispatch = useDispatch();

  const [ticketInfo, setTicketInfo] = useState({});
  const [fetchingTicketInfo, setFetchingTicketInfo] = useState(false);
  const [chartRefreshCount, setChartRefreshCount] = useState(0)
  const [editingTicket, setEditingTicket] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    const base_url = window.env.API_URL;
    let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
    url_builder += `/${id}`
    const response = await fetch(url_builder, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (response.ok) {
      console.log('Item deleted!');
      setShowConfirmDelete(false);
      navigate(`/ab-test-custom-report/`);
    } else {
      const errorData = await response.json()
      setError(errorData);
    }

  };

  const fetchTicketInfo = async () => {
    try {
      setFetchingTicketInfo(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
      url_builder += `/${id}`
      const response = await fetch(url_builder);
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData);
        setFetchingTicketInfo(false);
        return;
      }
      const data = await response.json();
      setTicketInfo(data);
      dispatch(selectTicket(data))
      dispatch(selectExperiment(data.experiment))
      // dispatch(selectGame(data.project))
      setFetchingTicketInfo(false);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  useEffect(() => {
    fetchTicketInfo();
  }, [id]);

  const handleOnEditTicket = ({ status }) => {
    setEditingTicket(false)
    if (status == "EDITED") {
      fetchTicketInfo()
      setChartRefreshCount(chartRefreshCount + 1)
    }
  }
  const shorten = (metric) => {
    if (!metric) {
      return ""
    }
    const metricName = metric.split(',')
    const take = metricName.slice(0, 3)
    const finalString = take.join(', ') + (metricName.length > 3 ? ',...' : '')
    return finalString
  }

  return (
    <div>
      <div className="ring-2 bg-white dark:bg-gray-800 rounded-sm border border-gray-200 dark:border-gray-700 p-6">

        <div className='flex flex-col lg:flex-row gap-y-5 justify-between'>
          <div className='text-xs flex gap-x-5'>
            <div className='bg-gray-100 p-3 rounded-xl w-[300px]'>
              {
                [
                  {
                    label: "Report Name",
                    value: ticketInfo.name
                  },
                  {
                    label: "Date range",
                    value: ticketInfo.start_date + " to " + ticketInfo.end_date
                  },
                  {
                    label: "Experiment",
                    value: ticketInfo.experiment
                  },
                  {
                    label: "Country",
                    value: shorten(ticketInfo.country)
                  },
                  {
                    label: "Version",
                    value: ticketInfo.version
                  },
                  {
                    label: "Baseline",
                    value: ticketInfo.baseline || "0"
                  },
                  {
                    label: "Significant interval",
                    value: ticketInfo.significant_interval
                  }
                ].map(item => (
                  <div key={item.label}>
                    {item.value && (
                      <>
                        <div className="font-bold text-blue-400">{item.label}</div>
                        <div className="">
                          {item.value}
                        </div>
                      </>
                    )}
                  </div>
                ))
              }
            </div>
            <div className='bg-gray-100 p-2 rounded-xl max-w-[400px]'>
              {
                [
                  {
                    label: "Activity metrics",
                    value: ticketInfo.date_metrics
                  },
                  {
                    label: "Cohort metrics",
                    value: ticketInfo.cohort_metrics
                  },
                  {
                    label: "Conversion rate",
                    value: ticketInfo.conversion_metrics
                  },
                  {
                    label: "Avg Action",
                    value: ticketInfo.avg_action_metrics
                  },
                  {
                    label: "Custom metrics",
                    value: ticketInfo.custom_metrics
                  }
                ].map(item => (
                  <div key={item.label} className="bg-white rounded-lg p-2 mb-2">
                    <div className="font-bold text-blue-400">{item.label}</div>
                    <div className="">
                      {shorten(item.value)}
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
          <div className='mt-auto'>
            <Button label='Edit Report Filters' onClick={() => setEditingTicket(true)} className="p-button-rounded p-button-text" />
            <Button label='Delete' onClick={() => setShowConfirmDelete(true)} className="p-button-rounded p-button-text" severity="warning" />
            <Button label='Back' className="p-button-rounded p-button-text" onClick={() => navigate(-1)} />
          </div>

          {editingTicket ?
            <AbTestNewTicket currentTicket={ticketInfo} onClose={handleOnEditTicket}
            /> : null}

          <ConfirmDeletion
            visible={showConfirmDelete}
            onHide={() => setShowConfirmDelete(false)}
            onConfirm={handleDelete}
            message="Are you sure you want to delete this item? This action cannot be undone."
          />
          {error && (
            <ErrorMessage
              message={error}
              onClose={() => setError(null)}
              duration={10000}
            />
          )}
        </div>
      </div>

      <div>
        <div className="mt-5">
          <div className='mb-5 flex gap-5 justify-between items-center'>
            <div className='text-2xl font-bold'>Metrics Variant Comparision</div>
            <Button label='Refresh dashboard' onClick={() => { setChartRefreshCount(chartRefreshCount + 1) }} />
          </div>
          <div className='flex items-center mb-4'>
            <div className='w-[20px] h-[20px] bg-gray-300 m-2'></div>Is not significant
            <div className='w-[20px] h-[20px] bg-red-300 m-2 ml-10'></div>{"< 0"}
            <div className='w-[20px] h-[20px] bg-green-200 m-2 ml-10'></div>{"> 0"}
          </div>
          <div>
            {ticketInfo.id ? <AbTestChart
              ticketInfo={ticketInfo}
              refreshCount={chartRefreshCount}
            /> : null}

          </div>
        </div>
      </div>
    </div>
  );
}

export default AbTestTicketDetail;