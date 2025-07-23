import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { selectExperiment } from "../../../../action/ExperimentSelect";
import InsetSpinner from "../../../InsetSpinner";
import ExperimentUpdateForm from "../ExperimentUpdateForm";
import { getTypeConfig, getStatusConfig } from "../../constants";

function ExperimentList({ experiments, loading, onRefresh }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedExperimentForUpdate, setSelectedExperimentForUpdate] = useState(null);

  const rowSelected = (e) => {
    console.log(e);
    const experiment = e.value;
    // Use name field first for navigation (our primary field)
    const experimentName = experiment.name;
    dispatch(selectExperiment(experimentName));
    navigate(`/${selectedGame.app_id}/ab-test-overview/${experimentName}`);
  };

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
          field="name"
          header="Name"
          sortable
          style={{ width: "200px", maxWidth: "200px" }}
          body={(rowData) => (
            <div className="flex items-center gap-3 py-1">
              <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {(rowData.name || rowData.ab_test || "EX")[0].toUpperCase()}
                </span>
              </div>
              <div>
                <span className="font-semibold text-gray-900 text-sm">
                  {rowData.name || rowData.ab_test || `Experiment ${rowData.id}`}
                </span>
              </div>
            </div>
          )}
        />
        <Column
          field="variants"
          header="Variants"
          style={{ width: "80px", maxWidth: "80px", textAlign: "center" }}
          body={(rowData) => (
            <div className="flex justify-center">
              <div className="inline-flex items-center justify-center w-7 h-7 bg-indigo-100 text-indigo-700 rounded-lg">
                <span className="text-sm font-bold">{rowData.variants_count || "2"}</span>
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
                  <i className={`${config.icon} ${config.color} text-sm`}></i>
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
                <div className={`w-2 h-2 rounded-full ${config.dot}`}></div>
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
          style={{ width: "100px", maxWidth: "100px" }}
          headerStyle={{ textAlign: "center" }}
          bodyStyle={{ textAlign: "center" }}
          body={(rowData) => {
            const handleEdit = (e) => {
              e.stopPropagation(); // Prevent row selection

              // Use the actual database ID if available, otherwise fall back to name
              const experimentId = rowData.id || rowData.name;
              setSelectedExperimentForUpdate(experimentId);
              setShowUpdateForm(true);
            };

            return (
              <div className="flex items-center justify-center">
                <button
                  onClick={handleEdit}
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

      {/* Update Form Dialog */}
      <ExperimentUpdateForm
        experimentId={selectedExperimentForUpdate}
        visible={showUpdateForm}
        onClose={() => {
          setShowUpdateForm(false);
          setSelectedExperimentForUpdate(null);
        }}
        onSuccess={() => {
          // Refresh the experiments list if callback provided
          if (onRefresh) {
            onRefresh();
          }
        }}
      />
    </div>
  );
}

export default ExperimentList;
