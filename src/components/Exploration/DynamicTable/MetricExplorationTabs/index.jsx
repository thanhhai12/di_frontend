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
  const [formErrors, setFormErrors] = useState({ name: false, reportType: false, message: "" });

  const validateForm = () => {
    const errors = {
      name: !formData?.name,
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

  const removeFormData = () => {
    setFormData(null);
    setFormErrors({ name: false, reportType: false, message: "" });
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
      <Dialog
        dismissableMask
        header={
          <div className="flex items-center gap-2">
            <span className="text-xl font-semibold">
              {editing ? "Edit Metric" : "Create New Metric"}
            </span>
            {editing && (
              <span className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-700 ml-2">
                #{formData?.id}
              </span>
            )}
          </div>
        }
        visible={!!formData}
        style={{ width: '400px' }}
        onHide={removeFormData}
        className="modern-dialog"
        footer={
          <div className="flex justify-between items-center gap-2">
            <span className="text-sm text-gray-500">
              {editing ? "" : ""}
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
              placeholder="Metric name"
              autoFocus
              maxLength={64}
            />
          </div>
        </div>
      </Dialog>

      <div className="flex border-b border-gray-200 mb-4">
        {
          (itemList || []).map((item, idx) => (
            <div
              key={item.id || item.name}
              className={`cursor-pointer flex items-center px-4 py-2 -mb-px border-b-2 font-medium transition-colors duration-200 ${activeTab === idx
                ? "border-blue-500 text-blue-600 bg-blue-50"
                : "border-transparent text-gray-500 hover:text-blue-500"
                }`}
              onClick={() => {onClickTab(item.id); setActiveTab(idx)}}
              type="button"
            >
              {item.name}
              <button
                className="ml-2 text-xs"
                onClick={(e) => {
                  setFormData({ name: item.name, id: item.id });
                }}
              >
                <i className="pi pi-pencil" />
              </button>
              <button
                className="ml-2 text-xs text-red-500 hover:text-red-700"
                onClick={(e) => {
                  handleDelete(item);
                }}
              >
                ╳
              </button>
            </div>
          ))
        }
        <Button
          label="New metric"
          text
          icon="pi pi-plus"
          onClick={(e) => {
            setFormData({ name: "" });
          }}
        />
      </div>

    </div>
  );
}

export default MetricExplorationTabs;