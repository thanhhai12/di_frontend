import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from 'react-router-dom';
import AbTestNewTicket from '../AbTestNewTicket';


function AbTestTicketInfo() {
  const navigate = useNavigate();
  const { id } = useParams();  // Get ticket ID from URL

  const [ticketInfo, setTicketInfo] = useState({});
  const [fetchingTicketInfo, setFetchingTicketInfo] = useState(false);
  const [editingTicket, setEditingTicket] = useState(false);

  useEffect(() => {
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

    fetchTicketInfo();
  }, []);


  return (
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
      </div>
      <div>
        <Button label='Edit Filters' onClick={() => setEditingTicket(true)} className="p-button-rounded p-button-text" />
        <Button label='Delete' className="p-button-rounded p-button-text" severity="warning" />
        <Button label='Back' className="p-button-rounded p-button-text" onClick={() => navigate(-1)} />
      </div>

      {editingTicket ?
        <AbTestNewTicket ticketInfo={ticketInfo} onClose={() => setEditingTicket(false)}
        /> : null}
    </div>
  );
}

export default AbTestTicketInfo;