import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from 'react-router-dom';
import AbTestNewTicket from '../AbTestNewTicket';
import ConfirmDeletion from '../../ConfirmDeletion';
import ErrorMessage from '../../ErrorMessage';
import AbTestChart from './AbTestChart';
import { Dropdown } from 'primereact/dropdown';


function AbTestTicketDetail() {
  const navigate = useNavigate();
  const { id } = useParams();  // Get ticket ID from URL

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
      setError(JSON.stringify(await response.json()));
    }

  };

  const fetchTicketInfo = async () => {
    try {
      setFetchingTicketInfo(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
      url_builder += `/${id}`
      const response = await fetch(url_builder);
      const data = await response.json();
      setTicketInfo(data);
      setFetchingTicketInfo(false);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  useEffect(() => {
    fetchTicketInfo();
  }, []);

  const handleOnEditTicket = ({ status }) => {
    setEditingTicket(false)
    if (status == "EDITED") {
      fetchTicketInfo()
      setChartRefreshCount(chartRefreshCount + 1)
    }
  }

  return (
    <div>
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-sm border border-gray-200 dark:border-gray-700 p-6">

        <div className='flex gap-y-5 justify-between items-center'>
          <div>
            <div>
              Report Name: <span className='font-bold'>{ticketInfo.name}</span>
            </div>
            <div>
              Start date: <span className='font-bold'>{ticketInfo.start_date}</span>
            </div>
            <div>
              End date: <span className='font-bold'>{ticketInfo.end_date}</span>
            </div>
            <div>
              Significant interval: <span className='font-bold'>{ticketInfo.significant_interval}</span>
            </div>
          </div>
          <div>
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