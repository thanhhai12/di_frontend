import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector } from 'react-redux';
import AbTestNewTicket from './AbTestNewTicket';
import { useNavigate } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import InsetSpinner from '../InsetSpinner';
import { InputText } from 'primereact/inputtext';


function AbTestTicket() {
  const navigate = useNavigate();
  const selectedGame = useSelector(state => state.game.selectedGame);
  const prevGameIdRef = useRef();
  const [ticketList, setTicketList] = useState([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [createNew, setCreateNew] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');
  const filters = useSelector(state => state.filter.filters) || {};
  const fetchingFilters = !filters;

  // Helper
  const gameId = selectedGame?.id || null;

  // Fetch tickets
  useEffect(() => {
    const fetchTickets = async () => {
      if (!selectedGame) return;
      setLoading(true);
      try {
        const base_url = window.env.API_URL;
        let url = `${base_url}/api/ab-test/custom-report-ticket?page=${page}&limit=${rows}`;
        if (gameId) url += `&project_id=${gameId}`;
        const token = localStorage.getItem('userToken');
        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
          },
        });
        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData?.detail || 'Fetch failed');
          setLoading(false);
          return;
        }
        const data = await response.json();
        setTicketList(data.results || []);
        setTotalTickets(data.total || 0);
      } catch (err) {
        setError('Fetch failed');
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id && prevGameIdRef.current) {
        navigate(`/${selectedGame.app_id}/ab-test-advanced-analysis`);
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [page, rows, selectedGame, refreshCount]);

  // Pagination
  const onPageChange = e => {
    setFirst(e.first);
    setPage(e.page + 1);
    setRows(e.rows);
  };

  // Actions
  const handleDelete = async rowData => {
    if (!window.confirm(`Delete ticket ${rowData.id}?`)) return;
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
        setPage(1);
        setFirst(0);
        setRefreshCount(c => c + 1);
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Delete failed');
      }
    } catch {
      setError('Delete failed');
    }
  };

  const handleDuplicate = async rowData => {
    if (!window.confirm(`Duplicate ticket ${rowData.name}?`)) return;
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
        setRefreshCount(c => c + 1);
        navigate(`/${selectedGame.app_id}/ab-test-advanced-analysis/${data.id}`);
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Duplicate failed');
      }
    } catch {
      setError('Duplicate failed');
    }
  };

  // Search
  const filteredTickets = Array.isArray(ticketList)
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

  // Create/Edit
  const onCreateNewClose = result => {
    setCreateNew(false);
    if (result?.status === 'CREATED') {
      setPage(1);
      setFirst(0);
      setRefreshCount(c => c + 1);
    } else if (result?.status === 'EDITED') {
      setRefreshCount(c => c + 1);
    }
  };

  // Row click
  const onRowSelect = e => {
    navigate(`/${selectedGame.app_id}/ab-test-advanced-analysis/${e.value.id}`);
  };

  return (
    <div>
      {createNew && (
        <AbTestNewTicket
          onClose={onCreateNewClose}
          filters={filters}
          fetchingFilters={fetchingFilters}
        />
      )}

      <div className="flex flex-wrap gap-4 items-center mb-4 justify-between">
        <div className="flex gap-4">
          <Button
            label="Add ticket"
            icon="pi pi-plus"
            onClick={() => setCreateNew(true)}
            outlined
          />
        </div>
        <div className="flex justify-start">
          <span className="p-input-icon-right">
            <i className="pi pi-search ml-4" />
            <InputText
              value={globalFilter}
              onChange={e => setGlobalFilter(e.target.value)}
              placeholder="Search..."
              className="rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 shadow-sm"
              style={{ minWidth: 220, paddingLeft: 40, height: 38 }}
            />
          </span>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden shadow-lg bg-white dark:bg-gray-900">
        <InsetSpinner loading={loading} />
        <DataTable
          value={filteredTickets}
          selectionMode="single"
          onSelectionChange={onRowSelect}
          className="p-datatable-sm modern-table text-gray-800 dark:text-gray-100 p-10"
          stripedRows
          responsiveLayout="scroll"
          emptyMessage="No tickets found."
          scrollable
          scrollHeight="700px"
          style={{ minWidth: 700 }}
        >
          <Column
            field="id"
            header="#ID"
            style={{ width: 80, justifyItems: 'center' }}
            body={rowData => (
              <span className="text-sm flex justify-center">{rowData.id}</span>
            )}
          />
          <Column
            field="name"
            header="Name"
            style={{ minWidth: 250 }}
            body={rowData => (
              <span className="truncate max-w-[180px] block">{rowData.name}</span>
            )}
          />
          <Column field="experiment" header="Experiment" style={{ minWidth: 250 }} />
          <Column
            field="created_at"
            header="Created At"
            style={{ minWidth: 100 }}
            body={rowData => (
              <span className="text-xs text-gray-500">{rowData.created_at}</span>
            )}
          />
          <Column
            field="last_modified"
            header="Last Modified"
            style={{ minWidth: 100 }}
            body={rowData => (
              <span className="text-xs text-gray-500">{rowData.updated_at}</span>
            )}
          />
          <Column
            header="Actions"
            body={rowData => (
              <div className="flex gap-2 justify-center">
                <Button
                  icon="pi pi-copy"
                  className="p-button-sm p-button-text text-red-600 hover:bg-red-50"
                  tooltip="Duplicate ticket"
                  onClick={e => {
                    e.stopPropagation();
                    handleDuplicate(rowData);
                  }}
                  rounded
                />
                <Button
                  icon="pi pi-trash"
                  className="p-button-sm p-button-text text-red-600 hover:bg-red-50"
                  tooltip="Delete"
                  onClick={e => {
                    e.stopPropagation();
                    handleDelete(rowData);
                  }}
                  rounded
                />
              </div>
            )}
            style={{ minWidth: 110 }}
          />
        </DataTable>
        <Paginator
          first={first}
          rows={rows}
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