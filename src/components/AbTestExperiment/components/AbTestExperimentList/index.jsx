import React, { useCallback, useState, useEffect } from "react";
import PropTypes from "prop-types";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { selectExperiment } from "../../../../action/ExperimentSelect";
import { getTypeConfig, getStatusConfig, getSourceConfig, EXPERIMENT_SOURCE } from "../../constants";
import InsetSpinner from "../../../InsetSpinner";
import MetricBadge from "../MetricBadge";
import { Tooltip } from "primereact/tooltip";

function AbTestExperimentList({ experiments, loading, onLatestSyncTimeChange }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedApp = useSelector((state) => state.game.selectedGame);
  const [screenSize, setScreenSize] = useState("lg");

  // Calculate the latest sync time from experiments data
  const latestSyncTime = React.useMemo(() => {
    if (!experiments || experiments.length === 0) return null;
    
    const timestamps = experiments
      .map(exp => exp.updated_at)
      .filter(timestamp => timestamp) // Filter out null/undefined values
      .map(timestamp => new Date(timestamp));
    
    if (timestamps.length === 0) return null;
    
    return new Date(Math.max(...timestamps));
  }, [experiments]);

  // Notify parent component of latest sync time changes
  useEffect(() => {
    if (typeof onLatestSyncTimeChange === 'function') {
      onLatestSyncTimeChange(latestSyncTime);
    }
  }, [latestSyncTime, onLatestSyncTimeChange]);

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

  const rowSelected = useCallback(
    (e) => {
      console.log(e);
      const experiment = e.value;
      // Use experiment_key for navigation
      const experimentKey = experiment.experiment_key || null;

      // Navigate first, then update state to avoid render issues
      navigate(`/${selectedApp.app_id}/ab-test-experiments/${experimentKey}`);

      // Update state after navigation
      dispatch(selectExperiment(experimentKey));
    },
    [navigate, selectedApp.app_id, dispatch]
  );

  const handleEdit = useCallback(
    (rowData) => {
      return (e) => {
        e.stopPropagation(); // Prevent row selection

        // Use the actual experiment ID for navigation to ensure accuracy
        const experimentId = rowData.id || rowData.experiment_key || rowData.name;
        navigate(`/${selectedApp.app_id}/ab-test/experiment-config/${experimentId}`);
      };
    },
    [navigate, selectedApp.app_id]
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
      name: { sm: true, md: true, lg: true, xl: true },
      source: { sm: false, md: true, lg: true, xl: true },
      primary_metric: { sm: false, md: false, lg: true, xl: true },
      variants: { sm: true, md: true, lg: true, xl: true },
      users_count: { sm: false, md: true, lg: true, xl: true },
      type: { sm: false, md: true, lg: true, xl: true },
      status: { sm: true, md: true, lg: true, xl: true },
      start_date: { sm: false, md: false, lg: true, xl: true },
      end_date: { sm: false, md: false, lg: true, xl: true },
      actions: { sm: true, md: true, lg: true, xl: true },
    };
    return columnVisibility[columnName]?.[screenSize] ?? true;
  };

  return (
    <div className="relative w-full">
      {/* Overlay spinner when loading */}
      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/60 dark:bg-gray-900/60 pointer-events-auto rounded-lg">
          <InsetSpinner loading={true} />
        </div>
      )}
      <Tooltip target=".col-tooltip" position="top" />

      {/* Mobile Card View for Small Screens */}
      {screenSize === "sm" && (
        <div className="space-y-4">
          {experiments.map((experiment) => (
            <div
              key={experiment.id}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer active:scale-[0.98]"
              onClick={() => rowSelected({ value: experiment })}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-gray-700 dark:text-gray-300 text-sm font-mono">#{experiment.id}</span>
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${getSourceConfig(experiment.source).color}`}></div>
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        {experiment.source === EXPERIMENT_SOURCE.DI_CREATED ? "DI" : "Firebase"}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight mb-1">
                    {experiment.name}
                  </h3>
                  {experiment.experiment_key && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-mono truncate">
                      {experiment.experiment_key}
                    </p>
                  )}
                </div>
                <button
                  onClick={handleEdit(experiment)}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg transition-colors duration-200 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer flex-shrink-0 touch-manipulation"
                  title="Update experiment"
                >
                  <i className="pi pi-pencil text-sm"></i>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 dark:text-gray-400">Variants:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {experiment.variants_count || "2"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 dark:text-gray-400">Status:</span>
                  <div
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                      getStatusConfig(experiment.status).bg
                    } ${getStatusConfig(experiment.status).text}`}
                  >
                    <i className={`pi ${getStatusConfig(experiment.status).icon.split(" ")[0]}`}></i>
                    {getStatusConfig(experiment.status).label}
                  </div>
                </div>
              </div>

              {/* Show primary metric if available */}
              {experiment.primary_metric && (
                <div className="mb-3">
                  <span className="text-xs text-gray-600 dark:text-gray-400 block mb-1">Primary Metric:</span>
                  <MetricBadge
                    value={experiment.primary_metric.id}
                    label={experiment.primary_metric.name}
                    type={experiment.primary_metric.type}
                    removable={false}
                  />
                </div>
              )}

              {/* Show type if available */}
              {experiment.type && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 dark:text-gray-400">Type:</span>
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex items-center justify-center w-5 h-5 ${
                        getTypeConfig(experiment.type).bg
                      } rounded`}
                    >
                      <i
                        className={`pi ${getTypeConfig(experiment.type).icon} text-xs ${
                          getTypeConfig(experiment.type).color
                        }`}
                      ></i>
                    </div>
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">
                      {getTypeConfig(experiment.type).label}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tablet Card View for Medium Screens */}
      {screenSize === "md" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {experiments.map((experiment) => (
            <div
              key={experiment.id}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
              onClick={() => rowSelected({ value: experiment })}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-gray-700 dark:text-gray-300 text-sm font-mono">#{experiment.id}</span>
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${getSourceConfig(experiment.source).color}`}></div>
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        {experiment.source === EXPERIMENT_SOURCE.DI_CREATED ? "DI" : "Firebase"}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight mb-1">
                    {experiment.name}
                  </h3>
                  {experiment.experiment_key && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-mono truncate">
                      {experiment.experiment_key}
                    </p>
                  )}
                </div>
                <button
                  onClick={handleEdit(experiment)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors duration-200 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer flex-shrink-0"
                  title="Update experiment"
                >
                  <i className="pi pi-pencil text-sm"></i>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs mb-3">
                <div className="flex items-center gap-1">
                  <span className="text-gray-600 dark:text-gray-400">Variants:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {experiment.variants_count || "2"}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-gray-600 dark:text-gray-400">Users:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {experiment.users_count ? experiment.users_count.toLocaleString() : "N/A"}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-gray-600 dark:text-gray-400">Status:</span>
                  <div
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                      getStatusConfig(experiment.status).bg
                    } ${getStatusConfig(experiment.status).text}`}
                  >
                    <i className={`pi ${getStatusConfig(experiment.status).icon.split(" ")[0]}`}></i>
                    {getStatusConfig(experiment.status).label}
                  </div>
                </div>
              </div>

              {/* Show type and primary metric in a row */}
              <div className="flex items-center justify-between text-xs">
                {experiment.type && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600 dark:text-gray-400">Type:</span>
                    <div className="flex items-center gap-1">
                      <div
                        className={`flex items-center justify-center w-4 h-4 ${
                          getTypeConfig(experiment.type).bg
                        } rounded`}
                      >
                        <i
                          className={`pi ${getTypeConfig(experiment.type).icon} text-xs ${
                            getTypeConfig(experiment.type).color
                          }`}
                        ></i>
                      </div>
                      <span className="text-gray-700 dark:text-gray-300 font-medium">
                        {getTypeConfig(experiment.type).label}
                      </span>
                    </div>
                  </div>
                )}

                {experiment.primary_metric && (
                  <div className="flex items-center gap-1">
                    <span className="text-gray-600 dark:text-gray-400">Primary:</span>
                    <MetricBadge
                      value={experiment.primary_metric.id}
                      label={experiment.primary_metric.name}
                      type={experiment.primary_metric.type}
                      removable={false}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table View for Large Screens */}
      {screenSize !== "sm" && screenSize !== "md" && (
        <div className="overflow-x-auto">
          <div className="min-w-[600px] lg:min-w-0">
            <DataTable
              value={experiments}
              selectionMode="single"
              onSelectionChange={rowSelected}
              emptyMessage="No experiments found for this app. Try syncing from BigQuery or change filters."
              showGridlines={false}
              style={{
                border: "none",
                borderRadius: "4px",
              }}
              rowHover
              paginator={false}
              rowClassName={() => "hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"}
              scrollable={true}
              scrollHeight="flex"
            >
              {shouldShowColumn("id") && (
                <Column
                  field="id"
                  header="ID"
                  style={getColumnStyle("40px")}
                  body={(rowData) => (
                    <div className="text-gray-700 dark:text-gray-300 text-sm font-mono">#{rowData.id}</div>
                  )}
                />
              )}

              {shouldShowColumn("name") && (
                <Column
                  field="name"
                  header="Name"
                  sortable
                  style={getColumnStyle("140px", { md: "180px", lg: "160px", xl: "160px" })}
                  body={(rowData) => (
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate block">
                        {rowData.name}
                      </span>
                      {rowData.experiment_key && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-mono truncate">
                          {rowData.experiment_key}
                        </div>
                      )}
                    </div>
                  )}
                />
              )}

              {shouldShowColumn("source") && (
                <Column
                  field="source"
                  header={
                    <span className="flex items-center gap-1">
                      Source{" "}
                      <i
                        className="pi pi-info-circle text-gray-400 col-tooltip cursor-pointer"
                        data-pr-tooltip="Where the experiment was created (DI or Firebase)."
                      />
                    </span>
                  }
                  sortable
                  style={getColumnStyle("100px", { md: "100px", lg: "120px", xl: "120px" })}
                  body={(rowData) => {
                    const sourceConfig = getSourceConfig(rowData.source);
                    const isDiCreated = rowData.source === EXPERIMENT_SOURCE.DI_CREATED;

                    return (
                      <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full">
                        <div className={`w-2 h-2 rounded-full ${sourceConfig.color}`}></div>
                        <span>{isDiCreated ? "DI Platform" : "Firebase"}</span>
                      </div>
                    );
                  }}
                />
              )}

              {shouldShowColumn("primary_metric") && (
                <Column
                  field="primary_metric"
                  header={
                    <span className="flex items-center gap-1">
                      Primary Metric{" "}
                      <i
                        className="pi pi-info-circle text-gray-400 text-xs col-tooltip cursor-pointer"
                        data-pr-tooltip="The main metric used to evaluate experiment performance."
                      />
                    </span>
                  }
                  style={getColumnStyle("140px", { lg: "140px", xl: "140px" })}
                  body={(rowData) => {
                    const metric = rowData.primary_metric;
                    if (!metric) {
                      return <span className="text-gray-400 dark:text-gray-500 text-xs italic">No primary metric</span>;
                    }
                    return <MetricBadge value={metric.id} label={metric.name} type={metric.type} removable={false} />;
                  }}
                />
              )}

              {shouldShowColumn("variants") && (
                <Column
                  field="variants"
                  header={
                    <span className="flex items-center gap-1">
                      Variants{" "}
                      <i
                        className="pi pi-info-circle text-gray-400 text-xs col-tooltip cursor-pointer"
                        data-pr-tooltip="Number of groups (A/B/n) in the experiment."
                      />
                    </span>
                  }
                  style={getColumnStyle("80px", { md: "80px", lg: "80px", xl: "80px" })}
                  body={(rowData) => (
                    <div className="flex justify-center">
                      <div className="inline-flex items-center justify-center">
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {rowData.variants_count || "2"}
                        </span>
                      </div>
                    </div>
                  )}
                />
              )}

              {shouldShowColumn("users_count") && (
                <Column
                  field="users_count"
                  header={
                    <span className="flex items-center gap-1">
                      Users{" "}
                      <i
                        className="pi pi-info-circle text-gray-400 text-xs col-tooltip cursor-pointer"
                        data-pr-tooltip="Number of users included in the experiment."
                      />
                    </span>
                  }
                  sortable
                  style={getColumnStyle("100px", { md: "100px", lg: "100px", xl: "100px" })}
                  body={(rowData) => (
                    <div className="flex justify-center">
                      <div className="inline-flex items-center justify-center">
                        <i className="pi pi-users text-xs mr-1 text-gray-600 dark:text-gray-400"></i>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {rowData.users_count ? rowData.users_count.toLocaleString() : "N/A"}
                        </span>
                      </div>
                    </div>
                  )}
                />
              )}

              {shouldShowColumn("type") && (
                <Column
                  field="type"
                  header="Type"
                  sortable
                  style={getColumnStyle("100px", { md: "120px", lg: "140px", xl: "160px" })}
                  body={(rowData) => {
                    const config = getTypeConfig(rowData.type);

                    return (
                      <div className="flex items-center gap-2">
                        <div className={`flex items-center justify-center w-6 h-6 ${config.bg} rounded-lg`}>
                          <i className={`pi ${config.icon} text-xs ${config.color}`}></i>
                        </div>
                        <span className="text-gray-700 dark:text-gray-300 text-sm font-medium truncate">
                          {config.label}
                        </span>
                      </div>
                    );
                  }}
                />
              )}

              {shouldShowColumn("status") && (
                <Column
                  field="status"
                  header="Status"
                  sortable
                  style={getColumnStyle("100px", { md: "100px", lg: "120px", xl: "120px" })}
                  body={(rowData) => {
                    const config = getStatusConfig(rowData.status);

                    return (
                      <div
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full ${config.bg} ${config.text}`}
                      >
                        <i className={`pi ${config.icon.split(" ")[0]} text-xs`}></i>
                        <span className="text-xs font-semibold">{config.label}</span>
                      </div>
                    );
                  }}
                />
              )}

              {shouldShowColumn("start_date") && (
                <Column
                  field="start_date"
                  header="Start"
                  sortable
                  style={getColumnStyle("90px", { lg: "100px", xl: "100px" })}
                  body={(rowData) => {
                    if (rowData.start_date) {
                      return (
                        <div className="text-gray-700 dark:text-gray-300 text-sm">
                          {new Date(rowData.start_date).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "2-digit",
                          })}
                        </div>
                      );
                    }
                    return <span className="text-gray-400 dark:text-gray-500 text-sm italic">Not set</span>;
                  }}
                />
              )}

              {shouldShowColumn("end_date") && (
                <Column
                  field="end_date"
                  header="End"
                  sortable
                  style={getColumnStyle("90px", { lg: "100px", xl: "100px" })}
                  body={(rowData) => {
                    if (rowData.end_date) {
                      return (
                        <div className="text-gray-700 dark:text-gray-300 text-sm">
                          {new Date(rowData.end_date).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "2-digit",
                          })}
                        </div>
                      );
                    }
                    return <span className="text-gray-400 dark:text-gray-500 text-sm italic">Ongoing</span>;
                  }}
                />
              )}

              {shouldShowColumn("actions") && (
                <Column
                  header="Actions"
                  style={getColumnStyle("60px", { md: "60px", lg: "80px", xl: "80px" })}
                  headerStyle={{ textAlign: "center" }}
                  bodyStyle={{ textAlign: "center", verticalAlign: "middle" }}
                  body={(rowData) => {
                    return (
                      <div className="flex items-center justify-center">
                        <button
                          onClick={handleEdit(rowData)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors duration-200 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer"
                          title="Update experiment"
                        >
                          <i className="pi pi-pencil text-sm"></i>
                        </button>
                      </div>
                    );
                  }}
                />
              )}
            </DataTable>
          </div>
        </div>
      )}
    </div>
  );
}

AbTestExperimentList.propTypes = {
  experiments: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      experiment_key: PropTypes.string,
      name: PropTypes.string,
      source: PropTypes.string,
      primary_metric: PropTypes.object,
      variants: PropTypes.array,
      users_count: PropTypes.number,
      type: PropTypes.string,
      status: PropTypes.string,
      start_date: PropTypes.string,
      end_date: PropTypes.string,
      updated_at: PropTypes.string, // Add updated_at field
    })
  ),
  loading: PropTypes.bool,
  onLatestSyncTimeChange: PropTypes.func, // Add callback prop
};

AbTestExperimentList.defaultProps = {
  experiments: [],
  loading: false,
};

export default AbTestExperimentList;
