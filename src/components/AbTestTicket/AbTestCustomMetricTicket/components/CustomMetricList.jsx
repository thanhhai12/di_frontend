import React, { useEffect, useState, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Tag } from "primereact/tag";
import { fetchCustomMetrics, deleteCustomMetric } from "../api/customMetricApi";
import ConfirmDialog from "../../../Common/ConfirmDialog";


const CustomMetricList = () => {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ visible: false, rowData: null });
  const toast = useRef(null);
  const selectedGame = useSelector((state) => state.game.selectedGame);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const data = await fetchCustomMetrics(selectedGame?.id || undefined);
      setMetrics(data);
    } catch (error) {
      toast.current?.show({ severity: "error", summary: "Error", detail: error.message, life: 5000 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
    // Only reload when selectedGame changes
  }, [selectedGame]);

  const handleDelete = async () => {
    const rowData = confirmDelete.rowData;
    setConfirmDelete({ visible: false, rowData: null });
    if (!rowData) return;
    try {
      await deleteCustomMetric(rowData.id);
      toast.current?.show({
        severity: "success",
        summary: "Deleted",
        detail: `Metric '${rowData.metric_name}' deleted.`,
        life: 3000,
      });
      loadMetrics();
    } catch (error) {
      toast.current?.show({ severity: "error", summary: "Error", detail: error.message, life: 5000 });
    }
  };

  const createdByBodyTemplate = (rowData) => {
    if (!rowData.created_by) return "-";
    if (typeof rowData.created_by === "object") {
      return rowData.created_by.email || rowData.created_by.id || "-";
    }
    return rowData.created_by;
  };

  const statusBodyTemplate = (rowData) => (
    <Tag 
      value={rowData.is_active ? "Active" : "Inactive"} 
      severity={rowData.is_active ? "success" : "danger"} 
    />
  );

  const isNewMetricBodyTemplate = (rowData) => (
    <Tag 
      value={rowData.is_new_metric ? "True" : "False"} 
      severity={rowData.is_new_metric ? "info" : "secondary"} 
    />
  );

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

  return (
    <div className="w-full m-4 p-4 bg-white dark:bg-gray-900 rounded-lg shadow-lg">
      <Toast ref={toast} position="top-right" />
      <ConfirmDialog
        visible={confirmDelete.visible}
        onHide={() => setConfirmDelete({ visible: false, rowData: null })}
        onConfirm={handleDelete}
        title="Confirm Delete"
        message={
          confirmDelete.rowData
            ? `Are you sure you want to delete metric '${confirmDelete.rowData.metric_name}'?`
            : "Are you sure you want to delete this metric?"
        }
        type="danger"
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />
      <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-100">Custom Metrics</h2>
      <DataTable
        value={metrics}
        loading={loading}
        stripedRows
        rowHover
        emptyMessage="No custom metrics found."
        dataKey="id"
        paginator
        rows={10}
        rowsPerPageOptions={[10, 25, 50]}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} metrics"
        className="p-datatable-sm"
      >
        <Column field="id" header="Id" sortable className="min-w-[80px]" />
        <Column
          field="metric_name"
          header="Name"
          sortable
          className="min-w-[160px]"
        />
        <Column
          field="event_name"
          header="Event"
          sortable
          className="min-w-[120px]"
        />
        <Column
          field="agg"
          header="Aggregation"
          sortable
          className="min-w-[120px]"
        />
        <Column
          field="sql"
          header="SQL"
          className="min-w-[200px] max-w-[350px] text-wrap truncate"
        />
        <Column
          field="start_date"
          header="Start Date"
          sortable
          className="min-w-[120px]"
        />
        <Column 
          field="is_active" 
          header="Status" 
          body={statusBodyTemplate}
          sortable 
          className="min-w-[100px]" 
        />
        <Column
          field="is_new_metric"
          header="Is New"
          body={isNewMetricBodyTemplate}
          sortable
          className="min-w-[120px]"
        />
        <Column
          field="created_by"
          header="Created By"
          body={createdByBodyTemplate}
          sortable
          className="min-w-[160px]"
        />
        <Column header="Actions" body={actionsBodyTemplate} className="min-w-[160px] gap-x-1" />
      </DataTable>
    </div>
  );
};

export default CustomMetricList;
