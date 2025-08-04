import { useSelector, useDispatch } from "react-redux";
import React, { useState, useEffect } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { useNavigate, useParams } from 'react-router-dom';
import { selectExperiment, deselectExperiment } from '../../../action/ExperimentSelect';
import { selectTicket, clearTicket } from '../../../action/TicketSelect';

function TicketSelector() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedTicket = useSelector(state => state.ticket.selectedTicket);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const selectedExperiment = useSelector((state) => state.experiment.selectedExperiment);
  const [ticketList, setTicketList] = useState([]);
  const experimentOptions = ticketList.map((item) => ({
    value: item.id,
    experiment: item.experiment,
    name: item.name,
  }));
  const [loading, setLoading] = useState(false);

  const setTicket = (e) => {
    const ticket = ticketList.find((item) => item.id == e.value);
    dispatch(selectTicket(ticket))
    // dispatch(selectExperiment(ticket.experiment))
    navigate(`/${selectedGame.app_id}/ab-test-advanced-analysis/${ticket.id}`);
  }

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        if (!selectedGame) {
          return
        }
        setLoading(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
        url_builder += `?page=${1}`
        url_builder += `&limit=${10}`
        if (selectedGame) {
          url_builder += `&project_id=${selectedGame.id}`
        }
        if (selectedExperiment) {
          url_builder += `&experiment=${selectedExperiment}`
        }

        const token = localStorage.getItem('userToken');
        const response = await fetch(url_builder, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Token ${token}`,
          }
        });
        if (!response.ok) { 
          const errorData = await response.json();
          setError(errorData);
          setLoading(false);
          return;
        }
        const data = await response.json();
        setTicketList(data.results);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchTickets();
  }, [selectedGame, selectedExperiment]);

  const test = () => {
    console.log('selectedTicket', selectedTicket);
    console.log('selectedGame', selectedGame);
    console.log('selectedExperiment', selectedExperiment);
  }

  return (
    <div>
      {/* <button onClick={test}>test</button> */}
      <div className="text-sm">
        <Dropdown
          loading={loading}
          value={selectedTicket?.id}
          onChange={setTicket}
          options={experimentOptions}
          optionLabel="name"
          placeholder="Select ticket"
          filter
          className="w-[200px]" />
      </div>
    </div>
  );
}

export default TicketSelector;