import React, { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Badge } from 'primereact/badge';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { fetchCustomMetrics } from '../CustomMetricTicket/apis';
import { format } from 'date-fns';

const CustomMetricReportStatus = () => {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const data = await fetchCustomMetrics();
      setMetrics(data);
    } catch (error) {
      console.error('Error loading metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const statusTemplate = (rowData) => {
    const status = rowData.is_new_metric ? 'Processing' : 'Completed';
    const severity = rowData.is_new_metric ? 'warning' : 'success';
    
    return (
      <Badge 
        value={status} 
        severity={severity}
        className="px-3 py-1"
      />
    );
  };

  const dateTemplate = (rowData) => {
    return format(new Date(rowData.created_at), 'MMM dd, yyyy HH:mm');
  };

  const actionTemplate = (rowData) => {
    return (
      <div className="flex gap-2">
        <Button 
          icon="pi pi-refresh" 
          rounded 
          text 
          severity="info"
          tooltip="Refresh Status"
          tooltipOptions={{ position: 'top' }}
          onClick={() => loadMetrics()}
        />
        <Button 
          icon="pi pi-eye" 
          rounded 
          text 
          severity="info"
          tooltip="View Details"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const header = (
    <div className="flex justify-between items-center">
      <h2 className="text-xl font-semibold text-gray-800">Custom Metric Reports</h2>
      <div className="flex items-center gap-4">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search metrics..."
            className="p-inputtext-sm"
          />
        </span>
        <Button
          icon="pi pi-refresh"
          rounded
          text
          severity="info"
          tooltip="Refresh All"
          tooltipOptions={{ position: 'top' }}
          onClick={loadMetrics}
        />
      </div>
    </div>
  );

  return (
    <div className="p-4 bg-white rounded-lg shadow-sm">
      <DataTable
        value={metrics}
        paginator
        rows={10}
        rowsPerPageOptions={[5, 10, 25, 50]}
        loading={loading}
        globalFilter={globalFilter}
        header={header}
        emptyMessage="No custom metrics found"
        className="p-datatable-sm"
        stripedRows
        showGridlines
        sortMode="multiple"
        removableSort
        filterDisplay="menu"
        size="small"
      >
        <Column 
          field="metric_name" 
          header="Metric Name" 
          sortable 
          filter 
          style={{ minWidth: '200px' }}
        />
        <Column 
          field="metric_category" 
          header="Category" 
          sortable 
          filter 
          style={{ minWidth: '120px' }}
        />
        <Column 
          field="event_name" 
          header="Event Name" 
          sortable 
          filter 
          style={{ minWidth: '150px' }}
        />
        <Column 
          field="created_at" 
          header="Created At" 
          sortable 
          body={dateTemplate}
          style={{ minWidth: '150px' }}
        />
        <Column 
          field="is_new_metric" 
          header="Status" 
          body={statusTemplate}
          style={{ minWidth: '120px' }}
        />
        <Column 
          body={actionTemplate}
          style={{ width: '100px' }}
          className="text-center"
        />
      </DataTable>
    </div>
  );
};

export default CustomMetricReportStatus; 