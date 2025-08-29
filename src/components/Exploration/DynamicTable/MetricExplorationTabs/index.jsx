import { TabView, TabPanel } from "primereact/tabview";

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import ErrorMessage from "../../../ErrorMessage";
import { Paginator } from 'primereact/paginator';
import InsetSpinner from "../../../InsetSpinner";
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { getDefaultDateRange, formatLocalDate } from '../../../../utils/datetime';
import { set } from "date-fns";

const reportTypeLabels = {
  dynamictable: { label: "Metric Exploration", color: "bg-blue-100" },
  funnel: { label: "Funnel", color: "bg-red-100" },
  ftueanalysis: { label: "FTUE Analysis", color: "bg-green-100" },
  timelineanalysis: { label: "Timeline Analysis", color: "bg-green-100" },
  userflow: { label: "User Flow", color: "bg-yellow-100" },
}

function MetricExplorationTabs({ id, onClickTab }) {
  // const { id } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [itemList, setItemList] = useState([]); // Optimized: start with empty array
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingList, setFetchingList] = useState(false);

  const [first, setFirst] = useState(0);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(50);

  const [formData, setFormData] = useState(null);
  const [creating, setCreating] = useState(false);
  const editing = formData?.id;

  const [refreshCount, setRefreshCount] = useState(0);
  const isDetailView = pathname.includes('/exploration/');

  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();


  const [activeTab, setActiveTab] = useState(0);
  const [reportGroupId, setReportGroupId] = useState(null);

  useEffect(() => {
    setActiveTab(
      itemList.findIndex(option => option.id === id)
    )
  }, [itemList, id]);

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
        let url_builder = `${base_url}/api/exploration/report-groups/by-report/`;
        url_builder += `${id}`;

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
          setItemList(data.reports || []);
          setReportGroupId(data.id);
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
    if (id) {
      fetchItems();
    }
  }, [refreshCount, id]);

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
    if (reportType == "dynamictable") {
      return {
        report_type: reportType,
        general_filter: JSON.stringify({
          start_date: formatLocalDate(defaultRange.start),
          end_date: formatLocalDate(defaultRange.end)
        }),
        calculation: "event_count",
      }
    }
  }
  const [formErrors, setFormErrors] = useState({ name: false, message: "" });

  // Smart validation with real-time feedback
  const validateForm = useCallback(() => {
    const name = formData?.name?.trim();
    const errors = {
      name: !name,
      message: "",
    };
    
    if (!name) {
      errors.message = "Ticket name is required";
    } else if (name.length < 2) {
      errors.message = "Ticket name must be at least 2 characters";
    } else if (itemList.some(item => item.name === name && item.id !== formData?.id)) {
      errors.message = "A metric with this name already exists";
    }
    
    if (errors.message) {
      setFormErrors(errors);
      return false;
    }
    
    setFormErrors({ name: false, message: "" });
    return true;
  }, [formData?.name, formData?.id, itemList]);

  // Real-time validation when form data changes
  useEffect(() => {
    if (formData?.name !== undefined) {
      validateForm();
    }
  }, [formData?.name, validateForm]);

  const handleCreate = async () => {
    if (!validateForm()) return;
    try {
      setCreating(true)
      const reportType = "dynamictable"
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      const data = {
        name: formData.name,
        project_id: selectedGame.id,
        report_type: reportType,
        filters: defaultFiltersValue(reportType)
      }

      const response = await fetch(`${base_url}/api/exploration/reports?report_group_id=${reportGroupId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        const data = await response.json();
        removeFormData();
        setRefreshCount(c => c + 1);
        navigateTo(data)
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Create failed');
      }
    } catch (err) {
      setError('Create failed');
    } finally {
      setCreating(false)
    }
  };
  const handleEdit = async () => {
    if (!validateForm()) return;
    try {
      setCreating(true)
      const base_url = window.env.API_URL;
      const token = localStorage.getItem('userToken');
      const data = {
        name: formData.name,
        report_type: "",
        project_id: selectedGame.id,
      }
      const response = await fetch(`${base_url}/api/exploration/reports/${formData.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        const data = await response.json();
        removeFormData();
        setRefreshCount(c => c + 1);
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Edit failed');
      }
    } catch (err) {
      setError('Edit failed');
    } finally {
      setCreating(false)
    }
  };

  const handleDelete = useCallback(async (rowData) => {
    // Smart confirmation with metric name
    const confirmMessage = `Are you sure you want to delete "${rowData.name}"?\n\nThis action cannot be undone.`;
    
    if (!window.confirm(confirmMessage)) return;
    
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
        // Smart navigation: if we deleted the current active tab, navigate to first available
        if (String(rowData.id) === id && itemList.length > 1) {
          const remainingItems = itemList.filter(item => item.id !== rowData.id);
          if (remainingItems.length > 0) {
            onClickTab(remainingItems[0].id);
          }
        }
        setRefreshCount(c => c + 1);
      } else {
        const errorData = await response.json();
        setError(errorData?.detail || 'Failed to delete metric');
      }
    } catch (err) {
      setError('Failed to delete metric. Please try again.');
    }
  }, [id, itemList, onClickTab]);

  const removeFormData = useCallback(() => {
    setFormData(null);
    setFormErrors({ name: false, message: "" });
  }, []);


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
        onClick={() => setFormData({ name: rowData.name, id: rowData.id })}
      />
      <Button
        icon="pi pi-trash"
        className="p-button-text p-button-sm p-button-danger"
        tooltip="Delete"
        tooltipOptions={{ position: 'top' }}
        onClick={() => handleDelete(rowData)}
      />
    </div>
  ), []);

  const rowClassName = useCallback(rowData => (String(rowData?.id) === id ? 'bg-blue-50' : ''), [id]);

  const [searchTerm, setSearchTerm] = useState("");

  // Filtered items for DataTable
  const filteredItemList = useMemo(() => {
    if (!searchTerm) return itemList;
    const term = searchTerm.toLowerCase();
    return itemList.filter(item =>
      (item.name && item.name.toLowerCase().includes(term)) ||
      (item.report_type && reportTypeLabels[item.report_type]?.label.toLowerCase().includes(term))
    );
  }, [itemList, searchTerm]);


  return (
    <div className="w-full">
      {/* Modern Dialog */}
      <Dialog
        dismissableMask
        header={
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <i className={`pi ${editing ? 'pi-pencil' : 'pi-plus'} text-blue-600`} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {editing ? "Edit Ticket" : "Create New Ticket"}
                </h3>
                <p className="text-sm text-gray-500">
                  {editing ? "Update the ticket name" : "Add a new ticket to your exploration"}
                </p>
              </div>
            </div>
            {editing && (
              <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium">
                ID: {formData?.id}
              </span>
            )}
          </div>
        }
        visible={!!formData}
        style={{ width: '480px' }}
        onHide={removeFormData}
        className="modern-dialog border-0 shadow-xl"
        contentClassName="p-0"
        headerClassName="border-b border-gray-100"
        footer={
          <div className="flex justify-end items-center gap-2">
            <Button 
              label="Cancel" 
              onClick={removeFormData} 
              className="p-button-text text-gray-600 hover:text-gray-800" 
              size="small"
            />
            <Button
              label={creating ? (
                <div className="flex items-center gap-2">
                  <i className="pi pi-spinner pi-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <i className={`pi ${editing ? 'pi-check' : 'pi-plus'}`} />
                  <span>{editing ? "Save Changes" : "Create Ticket"}</span>
                </div>
              )}
              onClick={editing ? handleEdit : handleCreate}
              disabled={creating || !formData?.name?.trim()}
              className="p-button-primary"
              size="small"
            />
          </div>
        }
      >
        <div className="p-6">
          {formErrors.message && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
              <i className="pi pi-exclamation-triangle" />
              <span className="text-sm font-medium">{formErrors.message}</span>
            </div>
          )}
          
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700">
              Ticket Name <span className='text-red-500'>*</span>
            </label>
            <InputText
              value={formData?.name || ""}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className={`w-full h-11 ${formErrors.name ? "border-red-300 focus:border-red-500 focus:ring-red-200" : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"}`}
              placeholder="Enter a descriptive name for your ticket"
              autoFocus
              maxLength={64}
            />
            <p className="text-xs text-gray-500 mt-1">
              Choose a clear, descriptive name that helps identify this ticket
            </p>
          </div>
        </div>
      </Dialog>

      {/* Modern Tab Navigation */}
      <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg mb-6 overflow-x-auto">
        {itemList.map((item, idx) => (
          <div
            key={item.id}
            className={`
              group relative flex items-center min-w-0 px-3 py-2 rounded-md 
              font-medium text-sm transition-all duration-200 cursor-pointer
              ${activeTab === idx
                ? "bg-white text-blue-600 shadow-sm border border-gray-200"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }
            `}
            onClick={() => {onClickTab(item.id); setActiveTab(idx)}}
          >
            {/* Tab Name */}
            <span className="truncate flex-1 max-w-32">{item.name}</span>
            
            {/* Action Buttons - Only show on hover or active */}
            <div className={`
              flex items-center ml-2 transition-opacity duration-200
              ${activeTab === idx || 'group-hover:opacity-100 opacity-0'}
            `}>
              <button
                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-blue-500"
                onClick={(e) => {
                  e.stopPropagation();
                  setFormData({ name: item.name, id: item.id });
                }}
                title="Edit metric name"
              >
                <i className="pi pi-pencil text-xs" />
              </button>
              <button
                className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(item);
                }}
                title="Delete metric"
              >
                <i className="pi pi-times text-xs" />
              </button>
            </div>
          </div>
        ))}
        
        {/* Add New Tab Button */}
        <button
          className="
            flex items-center gap-2 px-3 py-2 rounded-md
            text-sm font-medium text-gray-500 hover:text-blue-600
            hover:bg-gray-50 transition-colors duration-200
            border-2 border-dashed border-gray-300 hover:border-blue-300
            min-w-fit
          "
          onClick={() => setFormData({ name: "" })}
          title="Create new metric"
        >
          <i className="pi pi-plus text-xs" />
          <span>New</span>
        </button>
      </div>

    </div>
  );
}

export default MetricExplorationTabs;