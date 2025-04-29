import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from 'react-router-dom';
import AbTestNewTicket from '../AbTestNewTicket';
import ConfirmDeletion from '../../ConfirmDeletion';
import ErrorMessage from '../../ErrorMessage';

function AbTestTicketInfo() {
  const navigate = useNavigate();
  const { id } = useParams();  // Get ticket ID from URL

  const [ticketInfo, setTicketInfo] = useState({});
  const [fetchingTicketInfo, setFetchingTicketInfo] = useState(false);
  const [editingTicket, setEditingTicket] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    const base_url = window.env.API_URL;
    let url_builder = `${base_url}/api/ab-test/custom-report-ticket/delete`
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
        <Button label='Delete' onClick={() => setShowConfirmDelete(true)} className="p-button-rounded p-button-text" severity="warning" />
        <Button label='Back' className="p-button-rounded p-button-text" onClick={() => navigate(-1)} />
      </div>

      {editingTicket ?
        <AbTestNewTicket currentTicket={ticketInfo} onClose={() => setEditingTicket(false)}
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
  );
}

export default AbTestTicketInfo;