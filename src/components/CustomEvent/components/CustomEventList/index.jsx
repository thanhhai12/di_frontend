import React, { useEffect, useState, useRef, useCallback, forwardRef, useImperativeHandle } from "react";
import { useSelector } from "react-redux";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Tag } from "primereact/tag";
import { InputText } from "primereact/inputtext";
import { InputSwitch } from "primereact/inputswitch";
import { Dropdown } from "primereact/dropdown";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { fetchCustomEvents, deleteCustomEvent } from "../../api/customEventApi";
import InsetSpinner from "../../../InsetSpinner";
import ConfirmDialog from "../../../Common/ConfirmDialog";
import useCustomEventDag from "../../hooks/useCustomEventDag";
import {
  processEventsData,
  filterEventsByUser,
  getStatusSeverity,
  getReportStatusSeverity,
  getAggregationMethodText,
  getAggregationMethodSeverity,
} from "../../utils/customEventUtils";

const CustomEventList = forwardRef((props, ref) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({
    visible: false,
    rowData: null,
  });
  const [globalFilter, setGlobalFilter] = useState("");
  const [showMyEvents, setShowMyEvents] = useState(false);
  const [expandedParams, setExpandedParams] = useState({});
  const [screenSize, setScreenSize] = useState("lg");
  const [reportStatusFilter, setReportStatusFilter] = useState("all");
  const [reportStatusCounts, setReportStatusCounts] = useState({
    ready: 0,
    notReady: 0,
    total: 0,
  });

  const toast = useRef(null);
  const dt = useRef(null);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const userProfile = useSelector((state) => state.user.userProfile);
  const currentUser = useSelector((state) => state.auth?.user || null);

  // Use custom hook for DAG operations
  const { triggerDag, isTriggering } = useCustomEventDag(toast);

  // Responsive breakpoint detection
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setScreenSize("sm");
      } else if (width < 768) {
        setScreenSize("md");
      } else if (width < 1024) {
        setScreenSize("lg");
      } else {
        setScreenSize("xl");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const loadEvents = async () => {
    // Don't load if no selectedGame or if selectedGame.id is invalid
    if (!selectedGame?.id) {
      setEvents([]);
      setLoading(false);
      setInitialLoadComplete(true);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchCustomEvents(selectedGame.id);

      // Process data using utility function
      let processedData = processEventsData(data);

      // Filter by current user if needed
      processedData = filterEventsByUser(processedData, showMyEvents, userProfile, currentUser);

      setEvents(processedData);
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.message,
        life: 5000,
      });
      setEvents([]);
    } finally {
      setLoading(false);
      setInitialLoadComplete(true);
    }
  };

  // Calculate report status counts
  useEffect(() => {
    const counts = {
      ready: 0,
      notReady: 0,
      total: events.length,
    };

    events.forEach((event) => {
      if (event.is_new_metric) {
        counts.notReady++;
      } else {
        counts.ready++;
      }
    });

    setReportStatusCounts(counts);
  }, [events]);

  // Filter events based on report status
  const getFilteredEvents = () => {
    if (reportStatusFilter === "all") {
      return events;
    }

    return events.filter((event) => {
      if (reportStatusFilter === "ready") {
        return !event.is_new_metric;
      } else if (reportStatusFilter === "notReady") {
        return event.is_new_metric;
      }
      return true;
    });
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
    // Only load events if we have a valid selectedGame
    if (selectedGame?.id) {
      loadEvents();
    } else if (initialLoadComplete) {
      // If we've completed initial load but no selectedGame, clear events
      setEvents([]);
    }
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
        detail: `Custom event: '${rowData.metric_name}' deleted.`,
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
    let displayText = "";
    if (typeof rowData.created_by === "object") {
      displayText = rowData.created_by.email || rowData.created_by.username || rowData.created_by.id || "-";
    } else {
      displayText = rowData.created_by;
    }

    return (
      <div className="max-w-full">
        <span className="text-sm text-gray-700 dark:text-gray-300 truncate block" title={displayText}>
          {displayText}
        </span>
      </div>
    );
  };

  const statusBodyTemplate = (rowData) => (
    <Tag value={rowData.is_active ? "Active" : "Inactive"} severity={getStatusSeverity(rowData.is_active)} />
  );

  const isNewEventBodyTemplate = (rowData) => (
    <Tag
      value={rowData.is_new_metric ? "Not Ready" : "Ready"}
      severity={getReportStatusSeverity(rowData.is_new_metric)}
    />
  );

  const eventParamsBodyTemplate = (rowData) => {
    if (!rowData.event_params || !Array.isArray(rowData.event_params) || rowData.event_params.length === 0) {
      return <span className="text-gray-400 dark:text-gray-500 text-sm italic">No parameters</span>;
    }

    const toggleParam = (paramIndex) => {
      setExpandedParams((prev) => ({
        ...prev,
        [`${rowData.id}-${paramIndex}`]: !prev[`${rowData.id}-${paramIndex}`],
      }));
    };

    const params = rowData.event_params;
    const maxKeysToShow = 3;
    const paramsToShow = params.slice(0, maxKeysToShow);
    const hasMore = params.length > maxKeysToShow;

    return (
      <div className="flex flex-col gap-2 max-w-full">
        {paramsToShow.map((param, index) => {
          const key = param.event_params_key;
          const values = Array.isArray(param.event_params_value)
            ? param.event_params_value
            : [param.event_params_value];
          const paramKey = `${rowData.id}-${index}`;
          const isExpanded = expandedParams[paramKey];

          return (
            <div key={index} className="flex flex-col max-w-full">
              {/* Parameter Key with Toggle Icon */}
              <div
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 rounded px-2 py-1 transition-colors max-w-full"
                onClick={() => toggleParam(index)}
              >
                <i
                  className={`pi ${
                    isExpanded ? "pi-chevron-down" : "pi-chevron-right"
                  } text-xs text-gray-500 dark:text-gray-400 transition-transform flex-shrink-0`}
                />
                <span
                  className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700 truncate max-w-full"
                  title={key}
                >
                  {key}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                  ({values.length} value{values.length !== 1 ? "s" : ""})
                </span>
              </div>

              {/* Expanded Values */}
              {isExpanded && (
                <div className="flex flex-wrap gap-1 ml-6 mt-1 p-2 bg-gray-50 dark:bg-gray-700 rounded border-l-2 border-blue-200 dark:border-blue-600 max-w-full">
                  {values.slice(0, 8).map((value, valueIndex) => (
                    <span
                      key={valueIndex}
                      className="inline-flex items-center px-2 py-1 rounded text-xs bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 shadow-sm max-w-full"
                      title={value}
                    >
                      <span className="truncate max-w-28">{value}</span>
                    </span>
                  ))}
                  {values.length > 8 && (
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-yellow-50 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 border border-yellow-300 dark:border-yellow-700 font-medium">
                      <i className="pi pi-ellipsis-h mr-1" />+{values.length - 8} more
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* More Parameters Indicator */}
        {hasMore && (
          <div className="mt-1 pt-1 border-t border-gray-200 dark:border-gray-600">
            <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-orange-50 dark:bg-orange-900 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-700">
              <i className="pi pi-info-circle mr-1" />+{params.length - maxKeysToShow} more params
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
      <div className="flex gap-1 justify-center">
        <Button
          icon={isTriggering(rowData.id) ? "pi pi-spin pi-spinner" : "pi pi-refresh"}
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
      <div className="flex flex-col gap-4">
        {/* Top row: Search, Toggle, and Report Status */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {/* Left side: Search Bar and Toggle */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-1">
            {/* Search Bar */}
            <IconField iconPosition="left" className="w-full sm:w-auto">
              {/* <InputIcon className="pi pi-search text-gray-500 dark:text-gray-400" /> */}
              <InputText
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder="Search custom events..."
                className="p-inputtext-sm bg-white dark:bg-gray-700 border-blue-200 dark:border-gray-600 dark:text-gray-200 rounded-lg shadow-sm focus:border-blue-400 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/20 transition-all duration-200 w-full sm:w-64"
                aria-label="Global search for events"
              />
            </IconField>

            {/* My Events Toggle */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <InputSwitch
                checked={showMyEvents}
                onChange={(e) => setShowMyEvents(e.value)}
                inputId="my-custom-events-switch"
              />
              <label htmlFor="my-custom-events-switch" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                My Custom Events
              </label>
            </div>
          </div>

          {/* Right side: Report Status Filter Buttons */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Report Status:</span>

            <div className="flex flex-wrap items-center gap-2">
              {/* Ready button */}
              <Button
                label={`Ready (${reportStatusCounts.ready})`}
                onClick={() => setReportStatusFilter("ready")}
                className={`px-3 py-2 text-sm ${
                  reportStatusFilter === "ready"
                    ? "!bg-green-600 !dark:bg-green-700 !text-white hover:!bg-green-700 dark:hover:!bg-green-800"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
                outlined={reportStatusFilter !== "ready"}
                size="small"
              />

              {/* Not Ready button */}
              <Button
                label={`Not Ready (${reportStatusCounts.notReady})`}
                onClick={() => setReportStatusFilter("notReady")}
                className={`px-3 py-2 text-sm ${
                  reportStatusFilter === "notReady"
                    ? "!bg-orange-600 !dark:bg-orange-700 !text-white hover:!bg-orange-700 dark:hover:!bg-orange-800"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
                outlined={reportStatusFilter !== "notReady"}
                size="small"
              />

              {/* All button */}
              <Button
                label={`All (${reportStatusCounts.total})`}
                onClick={() => setReportStatusFilter("all")}
                className={`px-3 py-2 text-sm ${
                  reportStatusFilter === "all"
                    ? "!bg-blue-600 !dark:bg-blue-700 !text-white hover:!bg-blue-700 dark:hover:!bg-blue-800"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
                outlined={reportStatusFilter !== "all"}
                size="small"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Mobile card view for small screens
  const renderMobileCard = (event) => {
    const toggleParam = (paramIndex) => {
      setExpandedParams((prev) => ({
        ...prev,
        [`${event.id}-${paramIndex}`]: !prev[`${event.id}-${paramIndex}`],
      }));
    };

    return (
      <div
        key={event.id}
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
      >
        {/* Header with ID, Name, and Actions */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-gray-500 dark:text-gray-400 text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                #{event.id}
              </span>
              <Tag
                value={event.is_active ? "Active" : "Inactive"}
                severity={getStatusSeverity(event.is_active)}
                className="text-xs"
              />
              <Tag
                value={event.is_new_metric ? "Not Ready" : "Ready"}
                severity={getReportStatusSeverity(event.is_new_metric)}
                className="text-xs"
              />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base mb-1" title={event.metric_name}>
              {event.metric_name}
            </h3>
            {event.event_name && (
              <p className="text-sm text-gray-600 dark:text-gray-400" title={event.event_name}>
                Base Event: <span className="font-medium">{event.event_name}</span>
              </p>
            )}
          </div>
          <div className="flex gap-1 flex-shrink-0 ml-2">
            <Button
              icon={isTriggering(event.id) ? "pi pi-spin pi-spinner" : "pi pi-refresh"}
              className="p-button-sm p-button-info p-button-text"
              onClick={() => handleRetriggerDag(event)}
              tooltip="Re-run report"
              disabled={isTriggering(event.id)}
            />
            <Button
              icon="pi pi-trash"
              className="p-button-sm p-button-danger p-button-text"
              onClick={() => setConfirmDelete({ visible: true, rowData: event })}
              tooltip="Delete"
            />
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Method:</span>
            <Tag
              value={getAggregationMethodText(event.agg)}
              severity={getAggregationMethodSeverity(event.agg)}
              className="text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Start Date:</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">{event.start_date || "N/A"}</span>
          </div>
          {event.created_by && (
            <div className="flex items-center gap-2 sm:col-span-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Created By:</span>
              <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                {typeof event.created_by === "object"
                  ? event.created_by.email || event.created_by.username || event.created_by.id
                  : event.created_by}
              </span>
            </div>
          )}
        </div>

        {/* Event Parameters */}
        {event.event_params && event.event_params.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Event Parameters:</span>
              <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                {event.event_params.length} param{event.event_params.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="space-y-3">
              {event.event_params.slice(0, 3).map((param, index) => {
                const key = param.event_params_key;
                const values = Array.isArray(param.event_params_value)
                  ? param.event_params_value
                  : [param.event_params_value];
                const paramKey = `${event.id}-${index}`;
                const isExpanded = expandedParams[paramKey];

                return (
                  <div key={index} className="border border-gray-200 dark:border-gray-600 rounded-lg p-3">
                    <div
                      className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 rounded p-1 transition-colors"
                      onClick={() => toggleParam(index)}
                    >
                      <i
                        className={`pi ${
                          isExpanded ? "pi-chevron-down" : "pi-chevron-right"
                        } text-xs text-gray-500 dark:text-gray-400 transition-transform`}
                      />
                      <span
                        className="text-sm font-medium text-blue-700 dark:text-blue-300 truncate flex-1"
                        title={key}
                      >
                        {key}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {values.length} value{values.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    {isExpanded && (
                      <div className="mt-3 pl-6">
                        <div className="flex flex-wrap gap-2">
                          {values.slice(0, 6).map((value, valueIndex) => (
                            <span
                              key={valueIndex}
                              className="inline-flex items-center px-3 py-1 rounded-md text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
                              title={value}
                            >
                              <span className="truncate max-w-32">{value}</span>
                            </span>
                          ))}
                          {values.length > 6 && (
                            <span className="inline-flex items-center px-3 py-1 rounded-md text-xs bg-yellow-50 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-700">
                              +{values.length - 6} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {event.event_params.length > 3 && (
                <div className="text-center py-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                    +{event.event_params.length - 3} more parameters
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Get filtered events for display
  const filteredEvents = getFilteredEvents();

  // Show loading state if we haven't completed initial load or if loading
  // Also show loading if selectedGame is not yet available (Redux store not hydrated)
  const shouldShowLoading = !initialLoadComplete || loading || !selectedGame;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-2 sm:p-4">
      <Toast ref={toast} position="top-right" />
      <ConfirmDialog
        visible={confirmDelete.visible}
        onHide={() => setConfirmDelete({ visible: false, rowData: null })}
        onConfirm={handleDelete}
        title="Confirm Delete"
        message={
          confirmDelete.rowData
            ? `Are you sure you want to delete custom event: '${confirmDelete.rowData.metric_name}'? This action cannot be undone.`
            : "Are you sure you want to delete custom event? This action cannot be undone."
        }
        type="danger"
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />

      <div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3 sm:p-4 md:p-6">
          {renderHeader()}

          {/* Content Area */}
          <div className="mt-6">
            <InsetSpinner loading={shouldShowLoading} />

            {/* Empty State */}
            {!shouldShowLoading && filteredEvents.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 dark:text-gray-500 mb-4">
                  <i className="pi pi-inbox text-4xl"></i>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  {!selectedGame?.id ? "Please select an app to view events" : "No custom events found"}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {!selectedGame?.id
                    ? "Choose an app from the dropdown to see its custom events"
                    : "Create your first custom event to get started"}
                </p>
              </div>
            )}

            {/* Mobile Card View (sm screens) */}
            {!shouldShowLoading && filteredEvents.length > 0 && screenSize === "sm" && (
              <div className="space-y-4">{filteredEvents.map((event) => renderMobileCard(event))}</div>
            )}

            {/* Desktop Table View (md and larger screens) */}
            {!shouldShowLoading && filteredEvents.length > 0 && screenSize !== "sm" && (
              <div className="overflow-x-auto">
                <DataTable
                  ref={dt}
                  value={filteredEvents}
                  globalFilter={globalFilter}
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
                  breakpoint="960px"
                  responsiveLayout="stack"
                >
                  <Column
                    field="id"
                    header="Id"
                    sortable
                    style={{ width: "80px", minWidth: "80px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                  />

                  <Column
                    field="metric_name"
                    header="Name"
                    sortable
                    style={{ width: "180px", minWidth: "180px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                    body={(rowData) => (
                      <div className="max-w-full">
                        <span
                          className="text-sm text-gray-700 dark:text-gray-300 truncate block"
                          title={rowData.metric_name}
                        >
                          {rowData.metric_name}
                        </span>
                      </div>
                    )}
                  />

                  <Column
                    field="event_name"
                    header="Base Event"
                    sortable
                    filter
                    filterPlaceholder="Search by event"
                    style={{ width: "150px", minWidth: "150px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                    body={(rowData) => (
                      <div className="max-w-full">
                        <span
                          className="text-sm text-gray-700 dark:text-gray-300 truncate block"
                          title={rowData.event_name}
                        >
                          {rowData.event_name}
                        </span>
                      </div>
                    )}
                  />

                  <Column
                    field="event_params"
                    header="Event Params"
                    body={eventParamsBodyTemplate}
                    style={{ width: "180px", minWidth: "180px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                  />

                  <Column
                    field="agg"
                    header="Method"
                    body={aggregationMethodBodyTemplate}
                    sortable
                    style={{ width: "120px", minWidth: "120px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                  />

                  <Column
                    field="start_date"
                    header="Start Date"
                    sortable
                    style={{ width: "120px", minWidth: "120px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                  />

                  <Column
                    field="is_active"
                    header="Status"
                    body={statusBodyTemplate}
                    sortable
                    style={{ width: "100px", minWidth: "100px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                  />

                  <Column
                    field="is_new_cevent"
                    header="Report Status"
                    body={isNewEventBodyTemplate}
                    sortable
                    style={{ width: "110px", minWidth: "110px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                  />

                  <Column
                    field="created_by_display"
                    header="Created By"
                    body={createdByBodyTemplate}
                    sortable
                    filter
                    filterPlaceholder="Search by creator"
                    style={{ width: "80px", minWidth: "80px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                  />

                  <Column
                    header="Actions"
                    body={actionsBodyTemplate}
                    style={{ width: "80px", minWidth: "80px" }}
                    headerStyle={{ fontSize: "0.75rem" }}
                  />
                </DataTable>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default CustomEventList;
