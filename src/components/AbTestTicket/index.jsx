import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import AbTestNewTicket from './AbTestNewTicket';
import { useNavigate, useLocation } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import { selectTicket, clearTicket } from '../../action/TicketSelect';
import InsetSpinner from '../InsetSpinner'
import { InputText } from 'primereact/inputtext';

function AbTestTicket() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();
  const selectedExperiment = useSelector((state) => state.experiment.selectedExperiment);
  const [ticketList, setTicketList] = useState([null, null, null, null, null,]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingTicketList, setFetchingTicketList] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(10);
  const [createNew, setCreateNew] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [filters, setFilters] = useState({});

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
    navigate(`/${selectedGame.app_id}/ab-test-custom-report/${e.value.id}`);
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
    const fetchFilterValues = async () => {
      try {
        if (!selectedGame) return
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report-ticket/filter-list`;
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

    fetchTickets(page, ticketPerPage);
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id) {
        fetchFilterValues();
        if (prevGameIdRef.current) {
          navigate(`/${selectedGame.app_id}/ab-test-custom-report`)
        }
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [page, ticketPerPage, selectedExperiment, selectedGame, refreshCount]);


  const onPageChange = (e) => {
    setFirst(e.first)
    setPage(e.page + 1)
    setTicketPerPage(e.rows)
  };

  // Sửa/xóa Custom Report
  const handleEdit = (rowData) => {
    setCreateNew({ ...rowData, isEdit: true });
  };
  const handleDelete = async (rowData) => {
    if (window.confirm(`Are you sure you want to delete ticket ${rowData.id}?`)) {
      try {
        const base_url = window.env.API_URL;
        const token = localStorage.getItem('userToken');
        const response = await fetch(`${base_url}/api/ab-test/custom-report-ticket/${rowData.id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
          },
        });
        if (response.ok) {
          setPage(1); // reset về trang đầu
          setFirst(0);
          setRefreshCount(c => c + 1); // Gọi lại fetchTickets
        } else {
          const errorData = await response.json();
          setError(errorData?.detail || 'Delete failed');
        }
      } catch (err) {
        setError('Delete failed');
      }
    }
  };
  const handleDuplicate = async (rowData) => {
    if (window.confirm(`Duplicate ticket ${rowData.name}?`)) {
      try {
        const base_url = window.env.API_URL;
        const token = localStorage.getItem('userToken');
        const response = await fetch(`${base_url}/api/ab-test/custom-report/${rowData.id}/duplicate/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setRefreshCount(c => c + 1); // Gọi lại fetchTickets
          navigate(`/${selectedGame.app_id}/ab-test-custom-report/${data.id}`);
        } else {
          const errorData = await response.json();
          setError(errorData?.detail || 'Duplicate failed');
        }
      } catch (err) {
        setError('Duplicate failed');
      }
    }
  }

  // Tìm kiếm toàn cục
  const filteredTickets = ticketList && Array.isArray(ticketList)
    ? ticketList.filter(ticket => {
      if (!ticket) return false;
      const search = globalFilter.toLowerCase();
      return (
        (ticket.id + '').toLowerCase().includes(search) ||
        (ticket.name || '').toLowerCase().includes(search) ||
        (ticket.experiment || '').toLowerCase().includes(search) ||
        (ticket.created_at || '').toLowerCase().includes(search)
      );
    })
    : [];

  const onCreateNewClose = (result) => {
    setCreateNew(false);
    if (result && result.status === "CREATED") {
      setPage(1); // reset về trang đầu
      setFirst(0);
      setRefreshCount(c => c + 1); // Gọi lại fetchTickets
    } else if (result && result.status === "EDITED") {
      setRefreshCount(c => c + 1); // Gọi lại fetchTickets
    }
  }

  return (
    <div >
      {createNew &&
        <AbTestNewTicket
          // currentTicket={typeof createNew === 'object' ? createNew : undefined}
          onClose={onCreateNewClose}
          filters={filters}
          fetchingFilters={fetchingFilters}
        />
      }

      <div className="flex flex-wrap gap-4 items-center mb-4 justify-between">
        <div className="flex gap-4">
          <div className="flex gap-4">
            <Button
              label="Create Ticket"
              onClick={toggleCreateNew}
            />
          </div>
          {/* <div className="flex gap-4">
            <Button
              label="View Custom Metrics"
              onClick={() => navigate(`/${selectedGame.app_id}/ab-test/custom-metrics`)}
              outlined
            />
          </div> */}
        </div>
        <div className="mb-4 flex justify-start">
          <span className="p-input-icon-right">
            <i className="pi pi-search ml-4" />
            <InputText
              value={globalFilter}
              onChange={e => setGlobalFilter(e.target.value)}
              placeholder="Search..."
              className="rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 shadow-sm"
              style={{ minWidth: 220, paddingLeft: 40, height: '38px' }}
            />
          </span>
        </div>
      </div>

      <div className='relative rounded-xl overflow-hidden shadow-lg bg-white dark:bg-gray-900'>
        <InsetSpinner loading={fetchingTicketList} />
        <DataTable
          value={filteredTickets}
          selectionMode="single"
          onSelectionChange={rowSelected}
          className="p-datatable-sm modern-table text-gray-800 dark:text-gray-100 p-10"
          stripedRows
          responsiveLayout="scroll"
          emptyMessage="No tickets found."
          scrollable
          scrollHeight="700px"
          style={{ minWidth: 700 }}
        >
          <Column field="id" header="#ID" style={{ width: 80, justifyItems: 'center' }} body={rowData => <span className="text-sm flex justify-center ">{rowData.id}</span>}></Column>
          <Column field="name" header="Name" style={{ minWidth: 250 }} body={rowData => <span className="truncate max-w-[180px] block">{rowData.name}</span>}></Column>
          <Column field="experiment" header="Experiment" style={{ minWidth: 250 }}></Column>
          <Column field="created_at" header="Created At" style={{ minWidth: 100 }} body={rowData => <span className="text-xs text-gray-500">{rowData.created_at}</span>}></Column>
          <Column
            header="Actions"
            body={(rowData) => (
              <div className="flex gap-2 justify-center">
                {/* <Button
                  icon="pi pi-pencil"
                  className="p-button-sm p-button-text text-indigo-600 hover:bg-indigo-50"
                  tooltip="Edit"
                  onClick={() => handleEdit(rowData)}
                  rounded
                /> */}
                <Button
                  icon="pi pi-copy"
                  className="p-button-sm p-button-text text-red-600 hover:bg-red-50"
                  tooltip="Duplicate ticket"
                  onClick={() => handleDuplicate(rowData)}
                  rounded
                />
                <Button
                  icon="pi pi-trash"
                  className="p-button-sm p-button-text text-red-600 hover:bg-red-50"
                  tooltip="Delete"
                  onClick={() => handleDelete(rowData)}
                  rounded
                />
              </div>
            )}
            style={{ minWidth: '110px' }}
          />
        </DataTable>
        <Paginator
          first={first}
          rows={ticketPerPage}
          totalRecords={totalTickets}
          rowsPerPageOptions={[10, 20, 30]}
          onPageChange={onPageChange}
          className="rounded-b-xl bg-gray-50 dark:bg-gray-800"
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