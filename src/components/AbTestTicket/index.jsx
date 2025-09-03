import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector } from 'react-redux';
import AbTestNewTicket from './AbTestNewTicket';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import InsetSpinner from '../InsetSpinner';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';


function AbTestTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const selectedGame = useSelector(state => state.game.selectedGame);
  const prevGameIdRef = useRef();
  const ignoreSelectionChangeRef = useRef(false);
  
  const [ticketList, setTicketList] = useState([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(50);
  const [selectedRows, setSelectedRows] = useState([]);
  const [tableKey, setTableKey] = useState(0);
  
  const [formData, setFormData] = useState(null);
  const [creating, setCreating] = useState(false);
  const editing = formData?.id;
  
  // Permissions
  const userProfile = useSelector(state => state.user.userProfile);
  const isAdmin = userProfile?.role === 'Administrator';
  const pageRole = (userProfile?.permissions || {})['ab_custom'];
  const canFilter = isAdmin || ['curate', 'editor', 'admin'].includes(pageRole);
  const canCreateDelete = isAdmin || ['editor', 'admin'].includes(pageRole);
  
  const [searchTerm, setSearchTerm] = useState('');
  const filters = useSelector(state => state.filter.filters) || {};
  const fetchingFilters = !filters;
  const isDetailView = !!id;
  const prevIsDetailRef = useRef(isDetailView);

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
    
    if (selectedGame) {
      fetchTickets();
    }
  }, [page, rows, selectedGame, refreshCount]);

  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id && prevGameIdRef.current) {
        navigate(`/${selectedGame.app_id}/ab-test-advanced-analysis`);
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [selectedGame, navigate]);

  // Clear any selection when returning from detail view back to the list view
  useEffect(() => {
    if (prevIsDetailRef.current && !isDetailView) {
      setSelectedRows([]);
      setTableKey(k => k + 1); // Force DataTable remount to reset internal selection UI state
    }
    prevIsDetailRef.current = isDetailView;
  }, [isDetailView]);

  // Pagination
  const onPageChange = useCallback((e) => {
    setFirst(e.first);
    setPage(e.page + 1);
    setRows(e.rows);
  }, []);

  // Actions
  const handleDelete = async rowData => {
    if (!canCreateDelete) return;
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

  const handleBulkDelete = async () => {
    if (!canCreateDelete) return;
    if (!selectedRows || selectedRows.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedRows.length} selected ticket(s)?`)) return;
    try {
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      
      // Delete each selected ticket
      for (const ticket of selectedRows) {
        await fetch(`${base_url}/api/ab-test/custom-report-ticket/${ticket.id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
          },
        });
      }
      
      setSelectedRows([]);
      setPage(1);
      setFirst(0);
      setRefreshCount(c => c + 1);
    } catch (err) {
      setError('Bulk delete failed');
    }
  };

  const handleDuplicate = async rowData => {
    if (!canCreateDelete) return;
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

  // Search and filtering
  const filteredTickets = useMemo(() => {
    if (!searchTerm) return ticketList;
    const term = searchTerm.toLowerCase();
    return Array.isArray(ticketList)
      ? ticketList.filter(ticket => {
          if (!ticket) return false;
          return (
            (ticket.id + '').toLowerCase().includes(term) ||
            (ticket.name || '').toLowerCase().includes(term) ||
            (ticket.experiment || '').toLowerCase().includes(term) ||
            (ticket.created_at || '').toLowerCase().includes(term)
          );
        })
      : [];
  }, [ticketList, searchTerm]);

  // Form validation and submission
  const [formErrors, setFormErrors] = useState({ name: false, experiment: false, message: "" });

  const validateForm = () => {
    const errors = {
      name: !formData?.name,
      experiment: !formData?.experiment,
      message: "",
    };
    if (errors.name || errors.experiment) {
      errors.message = "Please fill in all required fields.";
      setFormErrors(errors);
      return false;
    }
    setFormErrors({ name: false, experiment: false, message: "" });
    return true;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    setCreating(true);
    try {
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      const response = await fetch(`${base_url}/api/ab-test/custom-report-ticket/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          experiment: formData.experiment,
          project_id: gameId,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setFormData(null);
        setPage(1);
        setFirst(0);
        setRefreshCount(c => c + 1);
        navigate(`/${selectedGame.app_id}/ab-test-advanced-analysis/${data.id}`);
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Create failed');
      }
    } catch (err) {
      setError('Create failed');
    } finally {
      setCreating(false);
    }
  };

  const handleEdit = async () => {
    if (!validateForm()) return;
    setCreating(true);
    try {
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      const response = await fetch(`${base_url}/api/ab-test/custom-report-ticket/${formData.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          experiment: formData.experiment,
        }),
      });
      
      if (response.ok) {
        setFormData(null);
        setRefreshCount(c => c + 1);
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Edit failed');
      }
    } catch (err) {
      setError('Edit failed');
    } finally {
      setCreating(false);
    }
  };

  const removeFormData = () => {
    setFormData(null);
    setFormErrors({ name: false, experiment: false, message: "" });
  };

  // Memoized column body renderers
  const createdAtBody = useCallback((rowData) => (
    <span className='text-sm text-gray-500'>{rowData.created_at}</span>
  ), []);

  const updatedAtBody = useCallback((rowData) => (
    <span className='text-sm text-gray-500'>{rowData.updated_at}</span>
  ), []);

  const actionsBody = useCallback((rowData) => (
    <div className="flex justify-center">
      <Button
        icon="pi pi-pencil"
        className="p-button-text p-button-sm"
        tooltip="Edit name"
        tooltipOptions={{ position: 'top' }}
        onClick={(e) => { 
          e.stopPropagation(); 
          if (!canCreateDelete) return;
          setFormData({ name: rowData.name, experiment: rowData.experiment, id: rowData.id }); 
        }}
        disabled={!canCreateDelete}
      />
      <Button
        icon="pi pi-copy"
        className="p-button-text p-button-sm"
        tooltip="Duplicate"
        tooltipOptions={{ position: 'top' }}
        onClick={(e) => { e.stopPropagation(); handleDuplicate(rowData); }}
        disabled={!canCreateDelete}
      />
      <Button
        icon="pi pi-trash"
        className="p-button-text p-button-sm p-button-danger"
        tooltip="Delete"
        tooltipOptions={{ position: 'top' }}
        onClick={(e) => { e.stopPropagation(); handleDelete(rowData); }}
        disabled={!canCreateDelete}
      />
    </div>
  ), [canCreateDelete]);

  const rowClassName = useCallback(rowData => (String(rowData?.id) === id ? 'bg-blue-50' : ''), [id]);

  // Row click
  const onRowSelect = e => {
    // Ignore clicks coming from the checkbox to prevent navigation when selecting
    const target = e.originalEvent?.target;
    if (target && (target.closest && (target.closest('.p-checkbox') || target.closest('input[type="checkbox"]')))) {
      return;
    }
    // If user has selected rows (bulk mode), don't navigate on click
    if (!selectedRows || selectedRows.length === 0) {
      // Clear any accidental selection before navigating so state is clean on back
      ignoreSelectionChangeRef.current = true;
      setSelectedRows([]);
      navigate(`/${selectedGame.app_id}/ab-test-advanced-analysis/${e.data.id}`);
    }
  };

  const handleSelectionChange = (e) => {
    if (ignoreSelectionChangeRef.current) {
      // Skip selection changes triggered by row navigation click
      ignoreSelectionChangeRef.current = false;
      setSelectedRows([]);
      return;
    }
    setSelectedRows(e.value);
  };

  if (isDetailView) return null;

  return (
    <div className="w-full px-4 mx-auto">
      <Dialog
        dismissableMask
        header={
          <div className="flex items-center gap-2">
            <span className="text-xl font-semibold">
              {editing ? "Edit AB Test Ticket" : "Create New AB Test Ticket"}
            </span>
            {editing && (
              <span className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-700 ml-2">
                #{formData?.id}
              </span>
            )}
          </div>
        }
        visible={!!formData}
        style={{ width: '700px', maxWidth: '95vw' }}
        onHide={removeFormData}
        className="modern-dialog"
        footer={
          <div className="flex justify-between items-center gap-2">
            <span className="text-sm text-gray-500">
              {editing ? "Update your ticket details." : "Fill in all required fields to create a new AB test ticket."}
            </span>
            <div className="flex gap-2">
              <Button label="Cancel" onClick={removeFormData} className="p-button-text" />
              <Button
                label={creating ? "Loading..." : editing ? "Save Changes" : "Create"}
                onClick={editing ? handleEdit : handleCreate}
                disabled={creating}
                className="p-button-primary"
              />
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {formErrors.message && (
            <div className="text-red-500 font-medium flex items-center gap-2">
              <i className="pi pi-exclamation-triangle" />
              {formErrors.message}
            </div>
          )}
          <div>
            <label className="block mb-1 font-semibold text-sm">
              Name <span className='text-red-500'>*</span>
            </label>
            <InputText
              value={formData?.name || ''}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className={`w-full ${formErrors.name ? "ring-1 ring-red-500" : ""}`}
              placeholder="AB Test ticket name"
              autoFocus
              maxLength={64}
            />
            <div className="text-xs text-gray-400 mt-1">
              Give your AB test ticket a clear, memorable name.
            </div>
          </div>
          <div>
            <label className="block mb-1 font-semibold text-sm">
              Experiment <span className='text-red-500'>*</span>
            </label>
            <InputText
              value={formData?.experiment || ''}
              onChange={e => setFormData({ ...formData, experiment: e.target.value })}
              className={`w-full ${formErrors.experiment ? "ring-1 ring-red-500" : ""}`}
              placeholder="Experiment identifier"
              maxLength={128}
            />
            <div className="text-xs text-gray-400 mt-1">
              Specify the experiment name or identifier for this test.
            </div>
          </div>
        </div>
      </Dialog>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
        <div className="text-2xl font-bold text-gray-800">A/B Testing Advanced Analysis</div>
        <div className="flex gap-2 items-center">
          {selectedRows && selectedRows.length > 0 && canCreateDelete && (
            <Button
              icon="pi pi-trash"
              label={`Delete (${selectedRows.length})`}
              className="p-button-danger p-button-sm"
              onClick={handleBulkDelete}
            />
          )}
          {canCreateDelete && (
          <Button
            icon="pi pi-plus"
            label="Add ticket"
            outlined
            className="p-button-primary p-button-sm"
            onClick={() => setFormData({ name: "", experiment: "" })}
          />
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow ring-1 ring-gray-200 mb-6 relative overflow-hidden">
        <InsetSpinner loading={loading} />
        <div className="flex flex-wrap items-center justify-between px-4 py-2 border-b border-gray-100 bg-gray-50">
          <div className="w-full sm:w-auto">
            <input
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by ticket name..."
              className="w-full max-w-md px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>
        <DataTable
          key={tableKey}
          value={filteredTickets}
          selection={selectedRows}
          onSelectionChange={handleSelectionChange}
          dataKey="id"
          size="medium"
          className="p-datatable-sm"
          scrollable
          scrollHeight="60vh"
          emptyMessage="No AB test tickets found."
          rowClassName={rowClassName}
          onRowDoubleClick={(e) => { setSelectedRows([]); navigate(`/${selectedGame.app_id}/ab-test-advanced-analysis/${e.data.id}`); }}
          onRowClick={onRowSelect}
        >
          <Column selectionMode="multiple" style={{ width: '3rem' }} />
          <Column
            field="name"
            header="Name"
            style={{ minWidth: 250 }}
            body={rowData => (
              <span className="truncate max-w-[180px] block">{rowData.name}</span>
            )}
          />
          <Column field="experiment" header="Experiment" style={{ minWidth: 250 }} />
          <Column field="created_at" header="Created At" body={createdAtBody} />
          <Column field="updated_at" header="Last Modified" body={updatedAtBody} />
          <Column header="Actions" style={{ width: 1 }} body={actionsBody} />
        </DataTable>

        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
          <Paginator
            first={first}
            rows={rows}
            totalRecords={totalTickets}
            rowsPerPageOptions={[20, 50, 100]}
            onPageChange={onPageChange}
            template="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
            currentPageReportTemplate="{first} to {last} of {totalRecords}"
          />
        </div>
      </div>

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default AbTestTicket;
