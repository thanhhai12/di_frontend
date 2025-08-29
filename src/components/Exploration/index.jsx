import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import ErrorMessage from '../ErrorMessage';
import { Paginator } from 'primereact/paginator';
import InsetSpinner from '../InsetSpinner'
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { getDefaultDateRange, formatLocalDate } from '../../utils/datetime';

const reportTypeLabels = {
  dynamictable: { label: "Metric Exploration", color: "bg-blue-100" },
  funnel: { label: "Funnel", color: "bg-red-100" },
  ftueanalysis: { label: "FTUE Analysis", color: "bg-green-100" },
  timelineanalysis: { label: "Timeline Analysis", color: "bg-green-100" },
  userflow: { label: "User Flow", color: "bg-yellow-100" },
}

function ExplorationTicketList() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [itemList, setItemList] = useState([]); // Optimized: start with empty array
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingList, setFetchingList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(50);
  const [selectedRows, setSelectedRows] = useState([]);
  const [tableKey, setTableKey] = useState(0);

  const [formData, setFormData] = useState(null);
  const [creating, setCreating] = useState(false);
  const editing = formData?.id;

  const [refreshCount, setRefreshCount] = useState(0);
  const isDetailView = !!id;
  const prevIsDetailRef = useRef(isDetailView);

  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();
  const ignoreSelectionChangeRef = useRef(false);

  // Memoize report type options
  const reportTypeOptions = useMemo(() => ([
    {
      reportType: "dynamictable",
      label: "Metric Exploration",
      desc: "Analyze metrics with flexible filters and pivots.",
      icon: "pi pi-table",
    },
    {
      reportType: "funnel",
      label: "Funnel",
      desc: "Track user conversion through steps.",
      icon: "pi pi-filter",
    },
    {
      reportType: "ftueanalysis",
      label: "FTUE Analysis",
      desc: "First Time User Experience insights.",
      icon: "pi pi-user-plus",
    },
    {
      reportType: "timelineanalysis",
      label: "Timeline Analysis",
      desc: "Visualize event timelines per user's durations.",
      icon: "pi pi-clock",
    },
    {
      reportType: "userflow",
      label: "User Flow",
      desc: "Map user navigation paths.",
      icon: "pi pi-directions",
    },
  ]), []);

  // Memoize navigation function
  const navigateTo = useCallback((item) => {
    if (!item) return;
    switch (item.report_type) {
      case "dynamictable":
        navigate(`/${selectedGame.app_id}/exploration/dynamictable/${item.id}`);
        break;
      case "funnel":
        navigate(`/${selectedGame.app_id}/exploration/funnel/${item.id}`);
        break;
      case "userflow":
        navigate(`/${selectedGame.app_id}/exploration/user-flow/${item.id}`);
        break;
      case "ftueanalysis":
        navigate(`/${selectedGame.app_id}/exploration/ftue-analysis/${item.id}`);
        break;
      case "timelineanalysis":
        navigate(`/${selectedGame.app_id}/exploration/timeline-analysis/${item.id}`);
        break;
      default:
        break;
    }
  }, [navigate, selectedGame]);

  useEffect(() => {
    const fetchItems = async (page, ticketPerPage) => {
      try {
        setFetchingList(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/exploration/reports?`;
        url_builder += `&project_id=${selectedGame.id}`;
        url_builder += `&page=${page}`;
        url_builder += `&limit=${ticketPerPage}`;

        const token = localStorage.getItem('userToken');
        const response = await fetch(url_builder, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            "Authorization": `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setItemList(data.results);
          setTotalItems(data.total);
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
      } catch (error) {
        setError('Error fetching projects');
      } finally {
        setFetchingList(false);
      }
    };
    if (selectedGame) {
      fetchItems(page, ticketPerPage);
    }
  }, [page, ticketPerPage, refreshCount, selectedGame]);

  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (selectedGame?.id && prevGameIdRef.current) {
        navigate(`/${selectedGame.app_id}/exploration`);
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [selectedGame, navigate]);

  const onPageChange = useCallback((e) => {
    setFirst(e.first);
    setPage(e.page + 1);
    setTicketPerPage(e.rows);
  }, []);

  const defaultFiltersValue = (reportType) => {
    const defaultRange = getDefaultDateRange();
    const baseFilter = {
      report_type: reportType,
    };
    const dateFilter = JSON.stringify({
      start_date: formatLocalDate(defaultRange.start),
      end_date: formatLocalDate(defaultRange.end)
    });

    switch (reportType) {
      case "dynamictable":
        return { ...baseFilter, general_filter: dateFilter, calculation: "event_count", pivot: "NO_PIVOT" };
      case "funnel":
        return { ...baseFilter, primary_filter: dateFilter, funnel_type: "non_sequential" };
      case "userflow":
        return { ...baseFilter, general_filter: dateFilter, chart_type: "1" };
      case "ftueanalysis":
        return { ...baseFilter, primary_filter: dateFilter };
      case "timelineanalysis":
        return { ...baseFilter, primary_filter: dateFilter, minute_group_by: 1, time_limit: 3600 };
      default:
        return baseFilter; // Fallback, though all cases are covered
    }
  }

  const [formErrors, setFormErrors] = useState({ name: false, reportType: false, message: "" });

  const validateForm = () => {
    const errors = {
      name: !formData?.name,
      reportType: !formData?.reportType,
      message: "",
    };
    if (errors.name || errors.reportType) {
      errors.message = "Please fill in all required fields.";
      setFormErrors(errors);
      return false;
    }
    setFormErrors({ name: false, reportType: false, message: "" });
    return true;
  };

  // Define before using in callbacks to avoid TDZ errors
  const removeFormData = () => {
    setFormData(null);
    setFormErrors({ name: false, reportType: false, message: "" });
  }

  const makeApiRequest = async (method, id = '', body) => {
    const base_url = window.env.API_URL;
    const token = localStorage.getItem('userToken');
    const endpoint = id ? `/${id}` : '';
    try {
      const response = await fetch(`${base_url}/api/exploration/reports${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      if (response.ok) {
        return await response.json();
      } else {
        const errorData = await response.json();
        throw new Error(errorData?.detail || 'API request failed');
      }
    } catch (err) {
      throw err;
    }
  };

  const onRowClick = useCallback((e) => {
    const tgt = e.originalEvent.target;
    const inButton = tgt.closest('.p-button');
    const inCheckbox = tgt.closest('.p-checkbox') ||
                       tgt.closest('.p-checkbox-box') ||
                       tgt.closest('[role="checkbox"]') ||
                       (tgt.tagName === 'INPUT' && tgt.type === 'checkbox') ||
                       (tgt.closest('td') && tgt.closest('td').classList.contains('p-selection-column'));
    if (inButton || inCheckbox) {
      return; // allow checkbox to toggle selection
    }
    // Clear any selection and prevent selection change handler from re-setting
    ignoreSelectionChangeRef.current = true;
    setSelectedRows([]);
    navigateTo(e.data);
  }, [navigateTo]);

  const handleSelectionChange = useCallback((e) => {
    if (ignoreSelectionChangeRef.current) {
      ignoreSelectionChangeRef.current = false;
      setSelectedRows([]);
      return;
    }
    setSelectedRows(e.value);
  }, []);

  const handleCreate = useCallback(async () => {
    if (!validateForm()) return;
    try {
      setCreating(true);
      const reportType = formData.reportType;
      const data = {
        name: formData.name,
        project_id: selectedGame.id,
        report_type: reportType,
        filters: defaultFiltersValue(reportType)
      };
      const result = await makeApiRequest('POST', '', data);
      removeFormData();
      setRefreshCount(c => c + 1);
      navigateTo(result);
    } catch (err) {
      setError(err.message || 'Create failed');
    } finally {
      setCreating(false);
    }
  }, [formData, selectedGame, makeApiRequest, navigateTo, validateForm, removeFormData, setRefreshCount, setError]);

  const handleEdit = useCallback(async () => {
    if (!validateForm()) return;
    try {
      setCreating(true);
      const data = {
        name: formData.name,
        project_id: selectedGame.id,
      };
      await makeApiRequest('PATCH', formData.id, data);
      removeFormData();
      setRefreshCount(c => c + 1);
    } catch (err) {
      setError(err.message || 'Edit failed');
    } finally {
      setCreating(false);
    }
  }, [formData, selectedGame, makeApiRequest, validateForm, removeFormData, setRefreshCount, setError]);

  const handleDelete = async (rowData) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        const base_url = window.env.API_URL;
        const token = localStorage.getItem('userToken');
        const response = await fetch(
          `${base_url}/api/exploration/reports/${rowData?.id}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          }
        );
        if (response.ok) {
          setRefreshCount(c => c + 1);
        } else {
          const errorData = await response.json();
          setError(errorData?.detail || 'Delete failed');
        }
      } catch (err) {
        setError('Delete failed');
      }
    }
  }

  const handleBulkDelete = async () => {
    if (!selectedRows || selectedRows.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedRows.length} selected report(s)?`)) return;
    try {
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      const deletes = selectedRows.map(r => fetch(`${base_url}/api/exploration/reports/${r.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }).then(async res => ({ ok: res.ok, id: r.id, body: res.ok ? null : await res.json() })));

      const results = await Promise.all(deletes);
      const failed = results.filter(r => !r.ok);
      if (failed.length > 0) {
        setError(`Failed to delete ${failed.length} report(s).`);
      } else {
        setRefreshCount(c => c + 1);
        setSelectedRows([]);
      }
    } catch (err) {
      setError('Bulk delete failed');
    }
  }

  const handleDuplicate = async (rowData) => {
    try {
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      const payload = {
        name: `${rowData?.name} (copy)`,
        project_id: selectedGame.id,
        report_type: rowData?.report_type,
        filters: rowData?.filters || defaultFiltersValue(rowData?.report_type)
      };

      const response = await fetch(`${base_url}/api/exploration/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        setRefreshCount(c => c + 1);
        // Do not navigate to the duplicated report — stay on the list view
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Duplicate failed');
      }
    } catch (err) {
      setError('Duplicate failed');
    }
  }

  


  // Memoize column body renderers
  const reportTypeBody = useCallback((rowData) => (
    <span className={`p-2 rounded-2xl ${reportTypeLabels[rowData.report_type]?.color}`}>
      {reportTypeLabels[rowData.report_type]?.label}
    </span>
  ), []);

  const createdByBody = useCallback((rowData) => (
    <span>{rowData.created_by?.display_name}</span>
  ), []);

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
        onClick={(e) => { e.stopPropagation(); setFormData({ name: rowData.name, id: rowData.id }); }}
      />
      <Button
        icon="pi pi-copy"
        className="p-button-text p-button-sm"
        tooltip="Duplicate"
        tooltipOptions={{ position: 'top' }}
        onClick={(e) => { e.stopPropagation(); handleDuplicate(rowData); }}
      />
      <Button
        icon="pi pi-trash"
        className="p-button-text p-button-sm p-button-danger"
        tooltip="Delete"
        tooltipOptions={{ position: 'top' }}
        onClick={(e) => { e.stopPropagation(); handleDelete(rowData); }}
      />
    </div>
  ), []);

  const rowClassName = useCallback(rowData => (String(rowData?.id) === id ? 'bg-blue-50' : ''), [id]);

  const [searchTerm, setSearchTerm] = useState("");

  // Clear selection and force remount when returning from detail to list
  useEffect(() => {
    if (prevIsDetailRef.current && !isDetailView) {
      setSelectedRows([]);
      setTableKey(k => k + 1);
    }
    prevIsDetailRef.current = isDetailView;
  }, [isDetailView]);

  // Filtered items for DataTable
  const filteredItemList = useMemo(() => {
    if (!searchTerm) return itemList;
    const term = searchTerm.toLowerCase();
    return itemList.filter(item =>
      (item.name && item.name.toLowerCase().includes(term)) ||
      (item.report_type && reportTypeLabels[item.report_type]?.label.toLowerCase().includes(term))
    );
  }, [itemList, searchTerm]);

  if (isDetailView) return null;

  return (
    <div className="w-full px-4 mx-auto">
      <Dialog
        dismissableMask
        header={
          <div className="flex items-center gap-2">
            <span className="text-xl font-semibold">
              {editing ? "Edit Report" : "Create New Exploration"}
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
              {editing ? "Update your report details." : "Fill in all required fields to create a new exploration."}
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
              value={formData?.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className={`w-auto ${formErrors.name ? "ring-1 ring-red-500" : ""}`}
              placeholder="Exploration name"
              autoFocus
              maxLength={64}
            />
            <div className="text-xs text-gray-400 mt-1">
              Give your exploration a clear, memorable name.
            </div>
          </div>
          <div>
            <label className="block mb-2 font-semibold text-sm">
              Report Type <span className='text-red-500'>*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {reportTypeOptions.map(item => (
                <div
                  key={item.reportType}
                  className={`cursor-pointer transition-all duration-150 border rounded-lg p-4 flex flex-col items-center gap-2 shadow-sm
                    ${formData?.reportType === item.reportType ? "border-blue-500 ring-2 ring-blue-200" : "border-gray-200"}
                    ${formErrors.reportType ? "border-red-500" : ""}
                    hover:shadow-md hover:border-blue-400`}
                  onClick={() => setFormData({ ...formData, reportType: item.reportType })}
                  tabIndex={0}
                  role="button"
                  aria-label={item.label}
                >
                  <span className={`text-2xl ${item.color}`}>
                    <i className={item.icon} />
                  </span>
                  <span className="font-semibold">{item.label}</span>
                  <span className="text-xs text-gray-500 text-center">{item.desc}</span>
                  {formData?.reportType === item.reportType && (
                    <span className="mt-2 px-2 py-1 text-xs rounded bg-blue-100 text-blue-700">
                      Selected
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Dialog>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
        <div className="text-2xl font-bold text-gray-800">Exploration tools</div>
        <div className="flex gap-2 items-center">
          {selectedRows && selectedRows.length > 0 && (
            <Button
              icon="pi pi-trash"
              label={`Delete (${selectedRows.length})`}
              className="p-button-danger p-button-sm"
              onClick={handleBulkDelete}
            />
          )}
          <Button
            icon="pi pi-plus"
            label="Add new exploration"
            outlined
            className="p-button-primary p-button-sm"
            onClick={() => setFormData({ name: "", reportType: "" })}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow ring-1 ring-gray-200 mb-6 relative overflow-hidden">
        <InsetSpinner loading={fetchingList} />
        <div className="flex flex-wrap items-center justify-between px-4 py-2 border-b border-gray-100 bg-gray-50">
          <div className="w-full sm:w-auto">
            <input
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search by tool name..."
              className="w- max-w-md px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>
        <DataTable
          key={tableKey}
          value={filteredItemList}
          selection={selectedRows}
          onSelectionChange={handleSelectionChange}
          dataKey="id"
          size="medium"
          className="p-datatable-sm"
          scrollable
          scrollHeight="60vh"
          emptyMessage="No embed dashboard found."
          rowClassName={rowClassName}
          onRowDoubleClick={(e) => {
            ignoreSelectionChangeRef.current = true;
            setSelectedRows([]);
            navigateTo(e.data)
          }}
          onRowClick={onRowClick}
        >
          <Column selectionMode="multiple" style={{ width: '3rem' }} />
          <Column field="name" header="Name" />
          <Column field="report_type" header="Report Type" body={reportTypeBody} />
          <Column field="created_by" header="Created by" body={createdByBody} />
          <Column field="created_at" header="Created At" body={createdAtBody} />
          <Column field="updated_at" header="Last Modified" body={updatedAtBody} />
          <Column header="Actions" style={{ width: 1 }} body={actionsBody} />
        </DataTable>

        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
          <Paginator
            first={first}
            rows={ticketPerPage}
            totalRecords={totalItems}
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

export default ExplorationTicketList;