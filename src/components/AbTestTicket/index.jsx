import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import AbTestNewTicket from './AbTestNewTicket';
import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import { selectTicket, clearTicket } from '../../action/TicketSelect';
import InsetSpinner from '../InsetSpinner'

function AbTestTicket() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const selectedExperiment = useSelector((state) => state.experiment.selectedExperiment);
  const [ticketList, setTicketList] = useState([null,null,null,null,null,]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingTicketList, setFetchingTicketList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(10);

  const [createNew, setCreateNew] = useState(false);
  const gameId = () => {
    if (selectedGame) {
      return selectedGame.id;
    } else {
      return null;
    }
  }
  const toggleCreateNew = () => {
    setCreateNew(!createNew);
  }

  const rowSelected = (e) => {
    console.log(e);
    navigate(`/ab-test-custom-report/${e.value.id}`);
  }

  useEffect(() => {
    const fetchTickets = async (page, ticketPerPage) => {
      try {
        if (!selectedGame) {
          return
        }
        setFetchingTicketList(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report-ticket`
        url_builder += `?page=${page}`
        url_builder += `&limit=${ticketPerPage}`
        if (selectedGame) {
          url_builder += `&project_id=${gameId()}`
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
          setFetchingTicketList(false);
          return;
        }
        const data = await response.json();
        setTicketList(data.results);
        setTotalTickets(data.total)
        setFetchingTicketList(false);
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchTickets(page, ticketPerPage);
    dispatch(selectTicket(null))
  }, [page, ticketPerPage, selectedExperiment, selectedGame]);


  const onPageChange = (e) => {
    setFirst(e.first)
    setPage(e.page + 1)
    setTicketPerPage(e.rows)
  };

  return (
    <div >
      {createNew ?
        <AbTestNewTicket onClose={toggleCreateNew} /> : null}

      <div className="relative" >
        <Button label="Create new report" onClick={toggleCreateNew} />
      </div>
      <div className="h-[20px] relative"></div>

      <div className='relative'>
        <InsetSpinner loading={fetchingTicketList} />
        <DataTable
          value={ticketList}
          selectionMode="single"
          onSelectionChange={rowSelected}
        >
          <Column field="id" header="ID"></Column>
          <Column field="name" header="Name"></Column>
          <Column field="experiment" header="Experiment"></Column>
          <Column field="created_at" header="Created At"></Column>
        </DataTable>

        <Paginator
          first={first}
          rows={ticketPerPage}
          totalRecords={totalTickets}
          rowsPerPageOptions={[10, 20, 30]}
          onPageChange={onPageChange}
        />
      </div>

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

export default AbTestTicket;