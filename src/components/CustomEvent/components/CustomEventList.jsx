import React, { useEffect, useState, useRef, useCallback, forwardRef, useImperativeHandle } from "react";
import { useSelector } from "react-redux";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Tag } from "primereact/tag";
import { InputText } from "primereact/inputtext";
import { Checkbox } from "primereact/checkbox";
import { fetchCustomEvents, deleteCustomEvent } from "../api/customEventApi";
import ConfirmDialog from "../../Common/ConfirmDialog";


const CustomEventList = forwardRef((props, ref) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ visible: false, rowData: null });
  const [globalFilter, setGlobalFilter] = useState("");
  const [showMyEvents, setShowMyEvents] = useState(false);
  const [expandedParams, setExpandedParams] = useState({});
  const toast = useRef(null);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const userProfile = useSelector((state) => state.user.userProfile);
  const currentUser = useSelector((state) => state.auth?.user || null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await fetchCustomEvents(selectedGame?.id || undefined);
      // Process data to ensure proper filtering for created_by field
      let processedData = data.map(event => ({
        ...event,
        created_by_display: event.created_by && typeof event.created_by === "object" 
          ? (event.created_by.email || event.created_by.username || event.created_by.id || "-")
          : (event.created_by || "-")
      }));
      
      // Filter by current user if showMyEvents is enabled
      if (showMyEvents && (userProfile || currentUser)) {
        const currentUserIdentifier = userProfile?.email || userProfile?.username || currentUser?.email || currentUser?.id;
        processedData = processedData.filter(event => {
          const eventCreator = event.created_by && typeof event.created_by === "object" 
            ? (event.created_by.email || event.created_by.username || event.created_by.id)
            : event.created_by;
          return eventCreator === currentUserIdentifier;
        });
      }
      
      setEvents(processedData);
    } catch (error) {
      toast.current?.show({ severity: "error", summary: "Error", detail: error.message, life: 5000 });
    } finally {
      setLoading(false);
    }
  };

  // Expose refresh function to parent component
  useImperativeHandle(ref, () => ({
    refreshEvents: loadEvents
  }), [selectedGame, showMyEvents, userProfile, currentUser]);

  useEffect(() => {
    loadEvents();
    // Reload when selectedGame, showMyEvents, or userProfile changes
  }, [selectedGame, showMyEvents, userProfile]);

  const handleDelete = async () => {
    const rowData = confirmDelete.rowData;
    setConfirmDelete({ visible: false, rowData: null });
    if (!rowData) return;
    
    try {
      await deleteCustomEvent(rowData.id);
      toast.current?.show({
        severity: "success",
        summary: "Deleted",
        detail: `Metric '${rowData.metric_name}' deleted.`,
        life: 3000,
      });
      
      // Refresh the table data
      await loadEvents();
    } catch (error) {
      toast.current?.show({ severity: "error", summary: "Error", detail: error.message, life: 5000 });
    }
  };

  const createdByBodyTemplate = (rowData) => {
    if (!rowData.created_by) return "-";
    if (typeof rowData.created_by === "object") {
      return rowData.created_by.email || rowData.created_by.username || rowData.created_by.id || "-";
    }
    return rowData.created_by;
  };

  const statusBodyTemplate = (rowData) => (
    <Tag 
      value={rowData.is_active ? "Active" : "Inactive"} 
      severity={rowData.is_active ? "success" : "danger"} 
    />
  );

  const isNewEventBodyTemplate = (rowData) => (
    <Tag 
      value={rowData.is_new_metric ? "Not Ready" : "Ready"} 
      severity={rowData.is_new_metric ? "warning" : "success"} 
    />
  );

  const eventParamsBodyTemplate = (rowData) => {
    if (!rowData.event_params || !Array.isArray(rowData.event_params) || rowData.event_params.length === 0) {
      return <span className="text-gray-400 text-sm italic">No parameters</span>;
    }

    const toggleParam = (paramIndex) => {
      setExpandedParams(prev => ({
        ...prev,
        [`${rowData.id}-${paramIndex}`]: !prev[`${rowData.id}-${paramIndex}`]
      }));
    };

    const params = rowData.event_params;
    const maxKeysToShow = 5;
    const paramsToShow = params.slice(0, maxKeysToShow);
    const hasMore = params.length > maxKeysToShow;

    return (
      <div className="flex flex-col gap-1.5">
        {paramsToShow.map((param, index) => {
          const key = param.event_params_key;
          const values = Array.isArray(param.event_params_value) ? param.event_params_value : [param.event_params_value];
          const paramKey = `${rowData.id}-${index}`;
          const isExpanded = expandedParams[paramKey];
          
          return (
            <div key={index} className="flex flex-col">
              {/* Parameter Key with Toggle Icon */}
              <div 
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded px-2 py-1 transition-colors"
                onClick={() => toggleParam(index)}
              >
                <i 
                  className={`pi ${isExpanded ? 'pi-chevron-down' : 'pi-chevron-right'} text-xs text-gray-500 transition-transform`}
                />
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                  {key}
                </span>
                <span className="text-xs text-gray-500">
                  ({values.length} value{values.length !== 1 ? 's' : ''})
                </span>
              </div>
              
              {/* Expanded Values */}
              {isExpanded && (
                <div className="flex flex-wrap gap-1 ml-6 mt-1 p-2 bg-gray-50 rounded border-l-2 border-blue-200">
                  {values.map((value, valueIndex) => (
                    <span 
                      key={valueIndex}
                      className="inline-flex items-center px-2 py-1 rounded text-xs bg-white text-gray-700 border border-gray-300 shadow-sm"
                    >
                      {value}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        
        {/* More Parameters Indicator */}
        {hasMore && (
          <div className="mt-1 pt-1 border-t border-gray-200">
            <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200">
              <i className="pi pi-info-circle mr-1" />
              +{params.length - maxKeysToShow} more params
            </span>
          </div>
        )}
      </div>
    );
  };

  const actionsBodyTemplate = useCallback((rowData) => (
    <div className="flex gap-1">
      <Button
        icon="pi pi-trash"
        className="p-button-sm p-button-danger p-button-text"
        onClick={() => setConfirmDelete({ visible: true, rowData })}
        tooltip="Delete"
      />
    </div>
  ), []);

  // Header template for global search and actions
  const renderHeader = () => {
    return (
      <div className="flex justify-end items-center mb-4">
        <div className="flex gap-4 items-center h-full">
          <div className="flex gap-2 items-center h-full">
            <Checkbox
              inputId="show-my-events-header"
              checked={showMyEvents}
              onChange={(e) => setShowMyEvents(e.checked)}
            />
            <label htmlFor="show-my-events-header" className="text-sm font-medium">My Events</label>
          </div>
          <span className="p-input-icon-left flex items-center h-full">
            <i className="pi pi-search" style={{ left: "0.75rem" }} />
            <InputText
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search events..."
              className="p-inputtext-sm"
              style={{ width: "200px", paddingLeft: "2.5rem" }}
              aria-label="Global search for events"
            />
          </span>
        </div>
      </div>
    );
  };

  // ...existing code...

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <Toast ref={toast} position="top-right" />
      <ConfirmDialog
        visible={confirmDelete.visible}
        onHide={() => setConfirmDelete({ visible: false, rowData: null })}
        onConfirm={handleDelete}
        title="Confirm Delete"
        message={
          confirmDelete.rowData
            ? `Are you sure you want to delete custom event: '${confirmDelete.rowData.metric_name}'? This action cannot be undone.`
            : "Are you sure you want to delete this custom event? This action cannot be undone."
        }
        type="danger"
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />
      
      <div>
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
          {renderHeader()}
          <DataTable
            value={events}
            loading={loading}
            globalFilter={globalFilter}
            stripedRows
            rowHover
            emptyMessage="No custom events found."
            dataKey="id"
            paginator
            rows={10}
            rowsPerPageOptions={[10, 25, 50]}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} events"
            className="p-datatable-sm"
            size="small"
            showGridlines
          >
        <Column field="id" header="Id" sortable style={{ minWidth: "80px" }} />
        <Column
          field="metric_name"
          header="Name"
          sortable
          filter
          filterPlaceholder="Search by name"
          style={{ minWidth: "160px" }}
        />
        <Column
          field="event_name"
          header="Base Event"
          sortable
          filter
          filterPlaceholder="Search by event"
          style={{ minWidth: "120px" }}
        />
        <Column
          field="event_params"
          header="Event Params"
          body={eventParamsBodyTemplate}
          style={{ minWidth: "250px", maxWidth: "350px" }}
        />
        <Column
          field="sql"
          header="SQL"
          style={{ minWidth: "200px", maxWidth: "350px" }}
        />
        <Column
          field="start_date"
          header="Start Date"
          sortable
          style={{ minWidth: "120px" }}
        />
        <Column 
          field="is_active" 
          header="Status" 
          body={statusBodyTemplate}
          sortable 
          filter
          filterPlaceholder="Filter by status"
          style={{ minWidth: "100px" }}
        />
        <Column
          field="is_new_metric"
          header="Report Status"
          body={isNewEventBodyTemplate}
          sortable
          filter
          filterPlaceholder="Filter by status"
          style={{ minWidth: "120px" }}
        />
        <Column
          field="created_by_display"
          header="Created By"
          body={createdByBodyTemplate}
          sortable
          filter
          filterPlaceholder="Search by creator"
          style={{ minWidth: "160px" }}
        />
        <Column header="Actions" body={actionsBodyTemplate} style={{ minWidth: "120px" }} />
      </DataTable>
        </div>
      </div>
    </div>
  );
});

export default CustomEventList;
