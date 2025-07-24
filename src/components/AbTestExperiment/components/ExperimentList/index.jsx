import React, { useCallback } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { selectExperiment } from "../../../../action/ExperimentSelect";
import { getTypeConfig, getStatusConfig, getSourceConfig, EXPERIMENT_SOURCE } from "../../constants";
import InsetSpinner from "../../../InsetSpinner";
import MetricBadge from "../MetricBadge";

function ExperimentList({ experiments, loading, onRefresh }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);

  const rowSelected = useCallback(
    (e) => {
      console.log(e);
      const experiment = e.value;
      // Use experiment_key for navigation (primary identifier)
      const experimentKey = experiment.experiment_key || experiment.name;

      // Navigate first, then update state to avoid render issues
      navigate(`/${selectedGame.app_id}/ab-test-overview/${experimentKey}`);

      // Update state after navigation
      dispatch(selectExperiment(experimentKey));
    },
    [navigate, selectedGame.app_id, dispatch]
  );

  const handleEdit = useCallback(
    (rowData) => {
      return (e) => {
        e.stopPropagation(); // Prevent row selection

        // Use the actual experiment ID for navigation to ensure accuracy
        const experimentId = rowData.id || rowData.experiment_key || rowData.name;
        console.log("Navigating to config with experiment:", experimentId, rowData);
        navigate(`/${selectedGame.app_id}/ab-test/experiment-config/${experimentId}`);
      };
    },
    [navigate, selectedGame.app_id]
  );

  return (
    <div className="relative">
      <InsetSpinner loading={loading} />
      <DataTable
        value={experiments}
        selectionMode="single"
        onSelectionChange={rowSelected}
        emptyMessage="No experiments found for this app. Try syncing from BigQuery."
        showGridlines={false}
        stripedRows={true}
        style={{
          border: "none",
          borderRadius: "0px",
        }}
        rowHover
        paginator={false}
        rowClassName={() => "hover:bg-gray-50 transition-colors duration-200"}
        scrollable={true}
        scrollHeight="flex"
      >
        <Column
          field="id"
          header="ID"
          style={{ width: "40px", maxWidth: "40px" }}
          body={(rowData) => <div className="text-gray-700 text-sm font-mono">#{rowData.id}</div>}
        />
        <Column
          field="name"
          header="Name"
          sortable
          style={{ width: "140px", maxWidth: "160px" }}
          body={(rowData) => (
            <div className="flex items-center gap-3 py-1">
              <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs">F</span>
              </div>
              <div>
                <span className="font-semibold text-gray-900 text-sm">{rowData.name}</span>
                {rowData.experiment_key && (
                  <div className="text-xs text-gray-500 font-mono">{rowData.experiment_key}</div>
                )}
              </div>
            </div>
          )}
        />
        <Column
          field="source"
          header="Source"
          sortable
          style={{ width: "120px", maxWidth: "120px" }}
          body={(rowData) => {
            const sourceConfig = getSourceConfig(rowData.source);
            const isDiCreated = rowData.source === EXPERIMENT_SOURCE.DI_CREATED;

            return (
              <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full">
                <div className={`w-2 h-2 rounded-full ${sourceConfig.color}`}></div>
                <span>{isDiCreated ? "DI" : "Firebase"}</span>
              </div>
            );
          }}
        />
        <Column
          field="primary_metric"
          header="Primary Metric"
          style={{ width: "140px", maxWidth: "140px" }}
          body={(rowData) => {
            const primaryMetric = rowData.primary_metric;
            if (!primaryMetric) {
              return <span className="text-gray-400 text-xs italic">No primary metric</span>;
            }

            // Determine if it's a built-in metric based on common metric patterns
            const builtInMetrics = [
              "banner_imp",
              "inter_imp",
              "appopen_imp",
              "reward_imp",
              "retention",
              "iap_count",
              "iap_rev",
              "reward_rev",
              "inter_rev",
              "banner_rev",
              "appopen_rev",
              "conversion_rate",
              "retention_rate",
              "revenue",
              "engagement_rate",
              "click_through_rate",
              "time_in_app",
              "session_length",
              "dau",
              "mau",
            ];
            const isBuiltIn = builtInMetrics.includes(primaryMetric);

            return <MetricBadge value={primaryMetric} label={primaryMetric} isBuiltIn={isBuiltIn} removable={false} />;
          }}
        />
        <Column
          field="variants"
          header="Variants"
          style={{ width: "60px", maxWidth: "80px", textAlign: "center" }}
          body={(rowData) => (
            <div className="flex justify-center">
              <div className="inline-flex items-center justify-center">
                <span className="text-sm text-gray-700">{rowData.variants_count || "2"}</span>
              </div>
            </div>
          )}
        />
        <Column
          field="users_count"
          header="Users"
          sortable
          style={{ width: "90px", maxWidth: "90px", textAlign: "center" }}
          body={(rowData) => (
            <div className="flex justify-center">
              <div className="inline-flex items-center justify-center">
                <i className="pi pi-users text-xs mr-1 text-gray-600"></i>
                <span className="text-sm text-gray-700">
                  {rowData.users_count ? rowData.users_count.toLocaleString() : "0"}
                </span>
              </div>
            </div>
          )}
        />
        <Column
          field="description"
          header="Description"
          style={{ width: "150px", maxWidth: "150px" }}
          body={(rowData) => (
            <div className="text-gray-600 text-xs leading-tight overflow-hidden">
              <div className="line-clamp-2 break-words">
                {rowData.description || <span className="text-gray-400 italic">No description</span>}
              </div>
            </div>
          )}
        />
        <Column
          field="type"
          header="Type"
          sortable
          style={{ width: "160px", maxWidth: "200px" }}
          body={(rowData) => {
            const config = getTypeConfig(rowData.type);

            return (
              <div className="flex items-center gap-2">
                <div className={`flex items-center justify-center w-7 h-7 ${config.bg} rounded-lg`}>
                  <i className={`pi ${config.icon} text-sm ${config.color}`}></i>
                </div>
                <span className="text-gray-700 text-sm font-medium">{config.label}</span>
              </div>
            );
          }}
        />
        <Column
          field="status"
          header="Status"
          sortable
          style={{ width: "120px", maxWidth: "120px" }}
          body={(rowData) => {
            const config = getStatusConfig(rowData.status);

            return (
              <div className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full ${config.bg} ${config.text}`}>
                <i className={`pi ${config.icon.split(" ")[0]} text-xs`}></i>
                <span className="text-xs font-semibold">{config.label}</span>
              </div>
            );
          }}
        />
        <Column
          field="start_date"
          header="Start"
          sortable
          style={{ width: "100px", maxWidth: "100px" }}
          body={(rowData) => {
            if (rowData.start_date) {
              return (
                <div className="text-gray-700 text-sm">
                  {new Date(rowData.start_date).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "2-digit",
                  })}
                </div>
              );
            }
            return <span className="text-gray-400 text-sm italic">Not set</span>;
          }}
        />
        <Column
          field="end_date"
          header="End"
          sortable
          style={{ width: "100px", maxWidth: "100px" }}
          body={(rowData) => {
            if (rowData.end_date) {
              return (
                <div className="text-gray-700 text-sm">
                  {new Date(rowData.end_date).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "2-digit",
                  })}
                </div>
              );
            }
            return <span className="text-gray-400 text-sm italic">Ongoing</span>;
          }}
        />
        <Column
          header="Actions"
          style={{ width: "60px", maxWidth: "60px" }}
          headerStyle={{ textAlign: "center" }}
          bodyStyle={{ textAlign: "center", verticalAlign: "middle" }}
          body={(rowData) => {
            return (
              <div className="flex items-center justify-center">
                <button
                  onClick={handleEdit(rowData)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors duration-200 text-gray-600 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                  title="Update experiment"
                >
                  <i className="pi pi-pencil text-sm"></i>
                </button>
              </div>
            );
          }}
        />
      </DataTable>
    </div>
  );
}

export default ExperimentList;
