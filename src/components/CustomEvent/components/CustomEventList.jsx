import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useSelector } from "react-redux";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Tag } from "primereact/tag";
import { InputText } from "primereact/inputtext";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { fetchCustomEvents, deleteCustomEvent } from "../api/customEventApi";
import ConfirmDialog from "../../Common/ConfirmDialog";
import useCustomEventDag from "../hooks/useCustomEventDag";
import {
  processEventsData,
  filterEventsByUser,
  getStatusSeverity,
  getReportStatusSeverity,
  getAggregationMethodText,
  getAggregationMethodSeverity,
} from "../utils/customEventUtils";

const CustomEventList = forwardRef((props, ref) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({
    visible: false,
    rowData: null,
  });
  const [globalFilter, setGlobalFilter] = useState("");
  const [showMyEvents, setShowMyEvents] = useState(false);
  const [expandedParams, setExpandedParams] = useState({});

  const toast = useRef(null);
  const dt = useRef(null);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const userProfile = useSelector((state) => state.user.userProfile);
  const currentUser = useSelector((state) => state.auth?.user || null);

  // Use custom hook for DAG operations
  const { triggerDag, isTriggering } = useCustomEventDag(toast);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await fetchCustomEvents(selectedGame?.id || undefined);

      // Process data using utility function
      let processedData = processEventsData(data);

      // Filter by current user if needed
      processedData = filterEventsByUser(
        processedData,
        showMyEvents,
        userProfile,
        currentUser
      );

      setEvents(processedData);
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.message,
        life: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  // Expose refresh function to parent component
  useImperativeHandle(
    ref,
    () => ({
      refreshEvents: loadEvents,
    }),
    [selectedGame, showMyEvents, userProfile, currentUser]
  );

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
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.message,
        life: 5000,
      });
    }
  };

  const handleRetriggerDag = useCallback(
    async (rowData) => {
      await triggerDag(rowData, rowData.id);
    },
    [triggerDag]
  );

  const createdByBodyTemplate = (rowData) => {
    if (!rowData.created_by) return "-";
    if (typeof rowData.created_by === "object") {
      return (
        rowData.created_by.email ||
        rowData.created_by.username ||
        rowData.created_by.id ||
        "-"
      );
    }
    return rowData.created_by;
  };

  const statusBodyTemplate = (rowData) => (
    <Tag
      value={rowData.is_active ? "Active" : "Inactive"}
      severity={getStatusSeverity(rowData.is_active)}
    />
  );

  const statusRowFilterTemplate = (options) => {
    return (
      <Dropdown
        value={options.value}
        options={[
          { label: "All", value: null },
          { label: "Active", value: true },
          { label: "Inactive", value: false },
        ]}
        onChange={(e) => options.filterCallback(e.value)}
        placeholder="Select Status"
        className="p-column-filter"
        showClear
      />
    );
  };

  const isNewEventBodyTemplate = (rowData) => (
    <Tag
      value={rowData.is_new_cevent ? "Not Ready" : "Ready"}
      severity={getReportStatusSeverity(rowData.is_new_cevent)}
    />
  );

  const isNewEventRowFilterTemplate = (options) => {
    return (
      <Dropdown
        value={options.value}
        options={[
          { label: "All", value: null },
          { label: "Ready", value: false },
          { label: "Not Ready", value: true },
        ]}
        onChange={(e) => options.filterCallback(e.value)}
        placeholder="Select Report Status"
        className="p-column-filter"
        showClear
      />
    );
  };

  const eventParamsBodyTemplate = (rowData) => {
    if (
      !rowData.event_params ||
      !Array.isArray(rowData.event_params) ||
      rowData.event_params.length === 0
    ) {
      return (
        <span className="text-gray-400 text-sm italic">No parameters</span>
      );
    }

    const toggleParam = (paramIndex) => {
      setExpandedParams((prev) => ({
        ...prev,
        [`${rowData.id}-${paramIndex}`]: !prev[`${rowData.id}-${paramIndex}`],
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
          const values = Array.isArray(param.event_params_value)
            ? param.event_params_value
            : [param.event_params_value];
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
                  className={`pi ${
                    isExpanded ? "pi-chevron-down" : "pi-chevron-right"
                  } text-xs text-gray-500 transition-transform`}
                />
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                  {key}
                </span>
                <span className="text-xs text-gray-500">
                  ({values.length} value{values.length !== 1 ? "s" : ""})
                </span>
              </div>

              {/* Expanded Values */}
              {isExpanded && (
                <div className="flex flex-wrap gap-1 ml-6 mt-1 p-2 bg-gray-50 rounded border-l-2 border-blue-200">
                  {values.slice(0, 10).map((value, valueIndex) => (
                    <span
                      key={valueIndex}
                      className="inline-flex items-center px-2 py-1 rounded text-xs bg-white text-gray-700 border border-gray-300 shadow-sm"
                    >
                      {value}
                    </span>
                  ))}
                  {values.length > 10 && (
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-yellow-50 text-yellow-700 border border-yellow-300 font-medium">
                      <i className="pi pi-ellipsis-h mr-1" />+
                      {values.length - 10} more
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* More Parameters Indicator */}
        {hasMore && (
          <div className="mt-1 pt-1 border-t border-gray-200">
            <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200">
              <i className="pi pi-info-circle mr-1" />+
              {params.length - maxKeysToShow} more params
            </span>
          </div>
        )}
      </div>
    );
  };

  const aggregationMethodBodyTemplate = (rowData) => {
    if (!rowData.agg) return "-";

    return (
      <Tag
        value={getAggregationMethodText(rowData.agg)}
        severity={getAggregationMethodSeverity(rowData.agg)}
        className="text-xs"
      />
    );
  };

  const actionsBodyTemplate = useCallback(
    (rowData) => (
      <div className="flex gap-1">
        <Button
          icon={
            isTriggering(rowData.id) ? "pi pi-spin pi-spinner" : "pi pi-refresh"
          }
          className="p-button-sm p-button-info p-button-text"
          onClick={() => handleRetriggerDag(rowData)}
          tooltip="Re-run report"
          disabled={isTriggering(rowData.id)}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-sm p-button-danger p-button-text"
          onClick={() => setConfirmDelete({ visible: true, rowData })}
          tooltip="Delete"
        />
      </div>
    ),
    [isTriggering, handleRetriggerDag]
  );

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
            <label
              htmlFor="show-my-events-header"
              className="text-sm font-medium"
            >
              My Events
            </label>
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
            ref={dt}
            value={events}
            loading={loading}
            globalFilter={globalFilter}
            emptyMessage="No custom events found"
            dataKey="id"
            size="small"
            stripedRows
            showGridlines
            paginator
            rows={10}
            rowsPerPageOptions={[10, 25, 50]}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} events"
            className="p-datatable-sm"
            style={{ fontSize: "0.875rem" }}
          >
            <Column
              field="id"
              header="Id"
              sortable
              style={{ minWidth: "80px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              field="metric_name"
              header="Name"
              sortable
              filter
              filterPlaceholder="Search by name"
              style={{ minWidth: "160px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              field="event_name"
              header="Base Event"
              sortable
              filter
              filterPlaceholder="Search by event"
              style={{ minWidth: "120px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              field="event_params"
              header="Event Params"
              body={eventParamsBodyTemplate}
              style={{ minWidth: "250px", maxWidth: "350px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              field="agg"
              header="Method"
              body={aggregationMethodBodyTemplate}
              sortable
              filter
              filterPlaceholder="Filter by method"
              style={{ minWidth: "120px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              field="start_date"
              header="Start Date"
              sortable
              style={{ minWidth: "120px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              field="is_active"
              header="Status"
              body={statusBodyTemplate}
              sortable
              filter
              filterElement={statusRowFilterTemplate}
              filterMatchMode="equals"
              style={{ minWidth: "100px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              field="is_new_cevent"
              header="Report Status"
              body={isNewEventBodyTemplate}
              sortable
              filter
              filterPlaceholder="Filter by status"
              filterElement={isNewEventRowFilterTemplate}
              filterMatchMode="equals"
              style={{ minWidth: "100px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              field="created_by_display"
              header="Created By"
              body={createdByBodyTemplate}
              sortable
              filter
              filterPlaceholder="Search by creator"
              style={{ minWidth: "160px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
            <Column
              header="Actions"
              body={actionsBodyTemplate}
              style={{ minWidth: "100px", width: "100px" }}
              headerStyle={{ fontSize: "0.75rem" }}
            />
          </DataTable>
        </div>
      </div>
    </div>
  );
});

export default CustomEventList;
