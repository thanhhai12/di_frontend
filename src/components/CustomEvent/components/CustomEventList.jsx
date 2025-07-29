import React, { useEffect, useState, useRef, useCallback, forwardRef, useImperativeHandle } from "react";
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
import InsetSpinner from "../../../components/InsetSpinner";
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

  // Responsive column configuration
  const getColumnStyle = (baseWidth, responsiveWidths = {}) => {
    const width = responsiveWidths[screenSize] || baseWidth;
    return {
      width: width,
      maxWidth: width,
      minWidth: screenSize === "sm" ? "auto" : width,
    };
  };

  // Determine which columns to show based on screen size
  const shouldShowColumn = (columnName) => {
    const columnVisibility = {
      id: { sm: true, md: true, lg: true, xl: true },
      metric_name: { sm: true, md: true, lg: true, xl: true },
      event_name: { sm: false, md: true, lg: true, xl: true },
      event_params: { sm: false, md: false, lg: true, xl: true },
      agg: { sm: true, md: true, lg: true, xl: true },
      start_date: { sm: false, md: false, lg: true, xl: true },
      is_active: { sm: true, md: true, lg: true, xl: true },
      is_new_cevent: { sm: false, md: true, lg: true, xl: true },
      created_by_display: { sm: false, md: false, lg: true, xl: true },
      actions: { sm: true, md: true, lg: true, xl: true },
    };
    return columnVisibility[columnName]?.[screenSize] ?? true;
  };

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
        <span className="text-sm text-gray-700 truncate block" title={displayText}>
          {displayText}
        </span>
      </div>
    );
  };

  const statusBodyTemplate = (rowData) => (
    <Tag value={rowData.is_active ? "Active" : "Inactive"} severity={getStatusSeverity(rowData.is_active)} />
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
      value={rowData.is_new_metric ? "Not Ready" : "Ready"}
      severity={getReportStatusSeverity(rowData.is_new_metric)}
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
    if (!rowData.event_params || !Array.isArray(rowData.event_params) || rowData.event_params.length === 0) {
      return <span className="text-gray-400 text-sm italic">No parameters</span>;
    }

    const toggleParam = (paramIndex) => {
      setExpandedParams((prev) => ({
        ...prev,
        [`${rowData.id}-${paramIndex}`]: !prev[`${rowData.id}-${paramIndex}`],
      }));
    };

    const params = rowData.event_params;
    const maxKeysToShow = screenSize === "sm" ? 2 : screenSize === "md" ? 3 : 5;
    const paramsToShow = params.slice(0, maxKeysToShow);
    const hasMore = params.length > maxKeysToShow;

    return (
      <div className="flex flex-col gap-1.5 max-w-full">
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
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded px-2 py-1 transition-colors max-w-full"
                onClick={() => toggleParam(index)}
              >
                <i
                  className={`pi ${
                    isExpanded ? "pi-chevron-down" : "pi-chevron-right"
                  } text-xs text-gray-500 transition-transform flex-shrink-0`}
                />
                <span
                  className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 truncate max-w-full"
                  title={key}
                >
                  {key}
                </span>
                <span className="text-xs text-gray-500 flex-shrink-0">
                  ({values.length} value{values.length !== 1 ? "s" : ""})
                </span>
              </div>

              {/* Expanded Values */}
              {isExpanded && (
                <div className="flex flex-wrap gap-1 ml-6 mt-1 p-2 bg-gray-50 rounded border-l-2 border-blue-200 max-w-full">
                  {values.slice(0, 10).map((value, valueIndex) => (
                    <span
                      key={valueIndex}
                      className="inline-flex items-center px-2 py-1 rounded text-xs bg-white text-gray-700 border border-gray-300 shadow-sm max-w-full"
                      title={value}
                    >
                      <span className="truncate max-w-32">{value}</span>
                    </span>
                  ))}
                  {values.length > 10 && (
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-yellow-50 text-yellow-700 border border-yellow-300 font-medium">
                      <i className="pi pi-ellipsis-h mr-1" />+{values.length - 10} more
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
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
        {/* Left side: My Events checkbox and Search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
          <div className="flex gap-2 items-center">
            <Checkbox
              inputId="show-my-events-header"
              checked={showMyEvents}
              onChange={(e) => setShowMyEvents(e.checked)}
              className="dark:border-gray-600"
            />
            <label htmlFor="show-my-events-header" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              My Events
            </label>
          </div>

          {/* Search Bar */}
          <span className="p-input-icon-left flex items-center">
            <i className="pi pi-search text-gray-500 dark:text-gray-400" style={{ left: "0.75rem" }} />
            <InputText
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search events..."
              className="p-inputtext-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
              style={{
                width: screenSize === "sm" ? "160px" : screenSize === "md" ? "180px" : "200px",
                paddingLeft: "2.5rem",
              }}
              aria-label="Global search for events"
            />
          </span>
        </div>

        {/* Right side: Report Status Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-start lg:justify-end">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-1">Report Status:</span>

          {/* Ready button */}
          <Button
            label={`Ready (${reportStatusCounts.ready})`}
            onClick={() => setReportStatusFilter("ready")}
            className={`px-2 sm:px-3 py-1 text-xs ${
              reportStatusFilter === "ready"
                ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
            outlined
            size="small"
          />

          {/* Not Ready button */}
          <Button
            label={`Not Ready (${reportStatusCounts.notReady})`}
            onClick={() => setReportStatusFilter("notReady")}
            className={`px-2 sm:px-3 py-1 text-xs ${
              reportStatusFilter === "notReady"
                ? "bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-700"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
            outlined
            size="small"
          />

          {/* All button */}
          <Button
            label={`All (${reportStatusCounts.total})`}
            onClick={() => setReportStatusFilter("all")}
            className={`px-2 sm:px-3 py-1 text-xs ${
              reportStatusFilter === "all"
                ? "bg-blue-600 dark:bg-blue-700 text-white border-blue-600 dark:border-blue-700"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
            outlined={reportStatusFilter !== "all"}
            size="small"
          />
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
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 sm:p-4 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-gray-700 dark:text-gray-300 text-sm font-mono">#{event.id}</span>
              <Tag
                value={event.is_active ? "Active" : "Inactive"}
                severity={getStatusSeverity(event.is_active)}
                className="text-xs"
              />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate" title={event.metric_name}>
              {event.metric_name}
            </h3>
            {event.event_name && (
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 truncate" title={event.event_name}>
                Event: {event.event_name}
              </p>
            )}
          </div>
          <div className="flex gap-1 flex-shrink-0">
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

        <div className="grid grid-cols-2 gap-3 text-xs mb-3">
          <div className="flex items-center gap-1">
            <span className="text-gray-600 dark:text-gray-400">Method:</span>
            <Tag
              value={getAggregationMethodText(event.agg)}
              severity={getAggregationMethodSeverity(event.agg)}
              className="text-xs"
            />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-gray-600 dark:text-gray-400">Status:</span>
            <Tag
              value={event.is_new_metric ? "Not Ready" : "Ready"}
              severity={getReportStatusSeverity(event.is_new_metric)}
              className="text-xs"
            />
          </div>
        </div>

        {/* Event Parameters - Simplified for mobile */}
        {event.event_params && event.event_params.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Parameters:</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">({event.event_params.length})</span>
            </div>
            <div className="space-y-2">
              {event.event_params.slice(0, 3).map((param, index) => {
                const key = param.event_params_key;
                const values = Array.isArray(param.event_params_value)
                  ? param.event_params_value
                  : [param.event_params_value];
                const paramKey = `${event.id}-${index}`;
                const isExpanded = expandedParams[paramKey];

                return (
                  <div key={index} className="border border-gray-200 dark:border-gray-600 rounded p-2">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => toggleParam(index)}>
                      <i
                        className={`pi ${
                          isExpanded ? "pi-chevron-down" : "pi-chevron-right"
                        } text-xs text-gray-500 dark:text-gray-400`}
                      />
                      <span
                        className="text-xs font-medium text-blue-700 dark:text-blue-300 truncate max-w-full"
                        title={key}
                      >
                        {key}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">({values.length})</span>
                    </div>
                    {isExpanded && (
                      <div className="mt-2 pl-4">
                        <div className="flex flex-wrap gap-1">
                          {values.slice(0, 5).map((value, valueIndex) => (
                            <span
                              key={valueIndex}
                              className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 max-w-full"
                              title={value}
                            >
                              <span className="truncate max-w-24">{value}</span>
                            </span>
                          ))}
                          {values.length > 5 && (
                            <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-yellow-50 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300">
                              +{values.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {event.event_params.length > 3 && (
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center py-1">
                  +{event.event_params.length - 3} more parameters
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
            ? `Are you sure you want to delete metric: '${confirmDelete.rowData.metric_name}'? This action cannot be undone.`
            : "Are you sure you want to delete this metric? This action cannot be undone."
        }
        type="danger"
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />

      <div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-3 sm:p-4 md:p-6">
          {renderHeader()}

          {/* Data Table for All Screen Sizes */}
          <div className="overflow-x-auto mt-4 relative">
            <div className="min-w-[900px] lg:min-w-0">
              <InsetSpinner loading={shouldShowLoading} />
              <DataTable
                ref={dt}
                value={filteredEvents}
                globalFilter={globalFilter}
                emptyMessage={!selectedGame?.id ? "Please select an app to view events" : "No custom events found"}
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
                  {shouldShowColumn("id") && (
                    <Column
                      field="id"
                      header="Id"
                      sortable
                      style={getColumnStyle("60px", { md: "60px", lg: "80px", xl: "80px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                    />
                  )}

                  {shouldShowColumn("metric_name") && (
                    <Column
                      field="metric_name"
                      header="Name"
                      sortable
                      filter
                      filterPlaceholder="Search by name"
                      style={getColumnStyle("180px", { md: "200px", lg: "200px", xl: "220px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                      body={(rowData) => (
                        <div className="max-w-full">
                          <span className="text-sm text-gray-700 truncate block" title={rowData.metric_name}>
                            {rowData.metric_name}
                          </span>
                        </div>
                      )}
                    />
                  )}

                  {shouldShowColumn("event_name") && (
                    <Column
                      field="event_name"
                      header="Base Event"
                      sortable
                      filter
                      filterPlaceholder="Search by event"
                      style={getColumnStyle("140px", { md: "140px", lg: "140px", xl: "150px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                      body={(rowData) => (
                        <div className="max-w-full">
                          <span className="text-sm text-gray-700 truncate block" title={rowData.event_name}>
                            {rowData.event_name}
                          </span>
                        </div>
                      )}
                    />
                  )}

                  {shouldShowColumn("event_params") && (
                    <Column
                      field="event_params"
                      header="Event Params"
                      body={eventParamsBodyTemplate}
                      style={getColumnStyle("220px", { lg: "280px", xl: "320px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                    />
                  )}

                  {shouldShowColumn("agg") && (
                    <Column
                      field="agg"
                      header="Method"
                      body={aggregationMethodBodyTemplate}
                      sortable
                      filter
                      filterPlaceholder="Filter by method"
                      style={getColumnStyle("120px", { md: "120px", lg: "120px", xl: "120px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                    />
                  )}

                  {shouldShowColumn("start_date") && (
                    <Column
                      field="start_date"
                      header="Start Date"
                      sortable
                      style={getColumnStyle("110px", { lg: "120px", xl: "120px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                    />
                  )}

                  {shouldShowColumn("is_active") && (
                    <Column
                      field="is_active"
                      header="Status"
                      body={statusBodyTemplate}
                      sortable
                      filter
                      filterElement={statusRowFilterTemplate}
                      filterMatchMode="equals"
                      style={getColumnStyle("90px", { md: "90px", lg: "100px", xl: "100px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                    />
                  )}

                  {shouldShowColumn("is_new_cevent") && (
                    <Column
                      field="is_new_cevent"
                      header="Report Status"
                      body={isNewEventBodyTemplate}
                      sortable
                      filter
                      filterPlaceholder="Filter by status"
                      filterElement={isNewEventRowFilterTemplate}
                      filterMatchMode="equals"
                      style={getColumnStyle("110px", { md: "110px", lg: "110px", xl: "110px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                    />
                  )}

                  {shouldShowColumn("created_by_display") && (
                    <Column
                      field="created_by_display"
                      header="Created By"
                      body={createdByBodyTemplate}
                      sortable
                      filter
                      filterPlaceholder="Search by creator"
                      style={getColumnStyle("140px", { lg: "160px", xl: "180px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                    />
                  )}

                  {shouldShowColumn("actions") && (
                    <Column
                      header="Actions"
                      body={actionsBodyTemplate}
                      style={getColumnStyle("90px", { md: "90px", lg: "100px", xl: "100px" })}
                      headerStyle={{ fontSize: "0.75rem" }}
                    />
                  )}
                </DataTable>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
});

export default CustomEventList;
