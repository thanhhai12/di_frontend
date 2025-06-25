import React, { useEffect, useState, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Tag } from "primereact/tag";
import { fetchCustomMetrics, updateCustomMetric, deleteCustomMetric } from "../api/customMetricApi";

const CustomMetricList = () => {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(false);
  const toast = useRef(null);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const data = await fetchCustomMetrics();
      setMetrics(data);
    } catch (error) {
      toast.current?.show({ severity: "error", summary: "Error", detail: error.message, life: 5000 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  const handleSetInactive = async (rowData) => {
    try {
      await updateCustomMetric(rowData.metric_id, { is_active: false });
      toast.current?.show({ severity: "success", summary: "Set Inactive", detail: `Metric '${rowData.metric_name}' set to inactive.`, life: 3000 });
      loadMetrics();
    } catch (error) {
      toast.current?.show({ severity: "error", summary: "Error", detail: error.message, life: 5000 });
    }
  };

  const handleDelete = async (rowData) => {
    if (!window.confirm(`Are you sure you want to delete metric '${rowData.metric_name}'?`)) return;
    try {
      await deleteCustomMetric(rowData.metric_id);
      toast.current?.show({ severity: "success", summary: "Deleted", detail: `Metric '${rowData.metric_name}' deleted.`, life: 3000 });
      loadMetrics();
    } catch (error) {
      toast.current?.show({ severity: "error", summary: "Error", detail: error.message, life: 5000 });
    }
  };

  const handleUpdate = (rowData) => {
    // You can open a dialog or navigate to an edit page here
    toast.current?.show({ severity: "info", summary: "Update", detail: `Update metric '${rowData.metric_name}' (not implemented)`, life: 3000 });
  };

  const statusBodyTemplate = (rowData) => (
    <Tag value={rowData.is_active ? "Active" : "Inactive"} severity={rowData.is_active ? "success" : "danger"} />
  );

  const actionsBodyTemplate = (rowData) => (
    <div className="flex gap-2">
      <Button icon="pi pi-pencil" className="p-button-sm p-button-text" onClick={() => handleUpdate(rowData)} tooltip="Update" />
      <Button icon="pi pi-trash" className="p-button-sm p-button-danger p-button-text" onClick={() => handleDelete(rowData)} tooltip="Delete" />
      {rowData.is_active && (
        <Button icon="pi pi-ban" className="p-button-sm p-button-warning p-button-text" onClick={() => handleSetInactive(rowData)} tooltip="Set Inactive" />
      )}
    </div>
  );

  return (
    <div className="w-full m-4 p-4 bg-white dark:bg-gray-900 rounded-lg shadow-lg">
      <Toast ref={toast} position="top-right" />
      <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-100">Custom Metrics</h2>
      <DataTable
        value={metrics}
        loading={loading}
        paginator
        rows={10}
        className="p-datatable-sm"
        stripedRows
        rowHover
        emptyMessage="No custom metrics found."
        dataKey="metric_id"
      >
        <Column field="metric_id" header="Id" sortable className="min-w-[80px]" />
        <Column field="metric_name" header="Name" sortable className="min-w-[160px]" />
        <Column field="event_name" header="Event" sortable className="min-w-[120px]" />
        <Column field="agg" header="Aggregation" sortable className="min-w-[120px]" />
        <Column field="sql" header="SQL" className="min-w-[200px] max-w-[400px] truncate" />
        <Column field="start_date" header="Start Date" sortable className="min-w-[120px]" />
        <Column field="is_active" header="Status" body={statusBodyTemplate} sortable className="min-w-[100px]" />
        <Column header="Actions" body={actionsBodyTemplate} className="min-w-[160px]" />
      </DataTable>
    </div>
  );
};

export default CustomMetricList; 