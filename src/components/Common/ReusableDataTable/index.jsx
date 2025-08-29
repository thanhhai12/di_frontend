import React, { useState, useMemo } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Card } from 'primereact/card';
import { Paginator } from 'primereact/paginator';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Toast } from 'primereact/toast';
import InsetSpinner from '../../InsetSpinner';
import ConfirmDialog from '../ConfirmDialog';

/**
 * Reusable DataTable component with common features
 * @param {Object} props - Component props
 * @param {Array} props.data - Table data
 * @param {Array} props.columns - Column configuration
 * @param {boolean} props.loading - Loading state
 * @param {boolean} props.paginator - Enable pagination
 * @param {number} props.rows - Rows per page
 * @param {boolean} props.sortable - Enable sorting
 * @param {boolean} props.filterable - Enable filtering
 * @param {boolean} props.exportable - Enable export
 * @param {string} props.emptyMessage - Empty state message
 * @param {Function} props.onRowSelect - Row selection handler
 * @param {Function} props.onRowEdit - Row edit handler
 * @param {Function} props.onRowDelete - Row delete handler
 * @param {Object} props.tableProps - Additional DataTable props
 */
const ReusableDataTable = ({
  data = [],
  columns = [],
  loading = false,
  paginator = true,
  rows = 10,
  sortable = true,
  filterable = true,
  exportable = false,
  emptyMessage = "No data available",
  onRowSelect,
  onRowEdit,
  onRowDelete,
  tableProps = {},
  ...props
}) => {
  const [globalFilterValue, setGlobalFilterValue] = useState('');
  const [first, setFirst] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(rows);

  // Render header with search and export
  const renderHeader = () => {
    if (!filterable && !exportable) return null;

    return (
      <div className="flex justify-between items-center mb-4">
        {filterable && (
          <div className="flex items-center">
            <span className="p-input-icon-left">
              <i className="pi pi-search" />
              <InputText
                value={globalFilterValue}
                onChange={(e) => setGlobalFilterValue(e.target.value)}
                placeholder="Search..."
                className="w-full sm:w-auto"
              />
            </span>
          </div>
        )}
        {exportable && (
          <div className="flex gap-2">
            <Button
              type="button"
              icon="pi pi-file-excel"
              severity="success"
              rounded
              onClick={() => exportExcel()}
              data-pr-tooltip="Export Excel"
              tooltip="Export Excel"
              tooltipOptions={{ position: 'bottom' }}
            />
            <Button
              type="button"
              icon="pi pi-file-pdf"
              severity="warning"
              rounded
              onClick={() => exportPdf()}
              data-pr-tooltip="Export PDF"
              tooltip="Export PDF"
              tooltipOptions={{ position: 'bottom' }}
            />
          </div>
        )}
      </div>
    );
  };

  // Render action column if needed
  const renderActionColumn = () => {
    if (!onRowEdit && !onRowDelete) return null;

    return (
      <Column
        header="Actions"
        body={(rowData) => (
          <div className="flex gap-2">
            {onRowEdit && (
              <Button
                icon="pi pi-pencil"
                className="p-button-rounded p-button-text p-button-sm"
                onClick={() => onRowEdit(rowData)}
                tooltip="Edit"
                tooltipOptions={{ position: 'bottom' }}
              />
            )}
            {onRowDelete && (
              <Button
                icon="pi pi-trash"
                className="p-button-rounded p-button-text p-button-sm p-button-danger"
                onClick={() => onRowDelete(rowData)}
                tooltip="Delete"
                tooltipOptions={{ position: 'bottom' }}
              />
            )}
          </div>
        )}
        style={{ width: '8rem', textAlign: 'center' }}
      />
    );
  };

  // Render columns
  const renderColumns = () => {
    return columns.map((col) => {
      const columnProps = {
        key: col.field || col.header,
        field: col.field,
        header: col.header,
        sortable: sortable && col.sortable !== false,
        filter: filterable && col.filterable !== false,
        style: col.style || {},
        ...col.props,
      };

      if (col.body) {
        columnProps.body = col.body;
      }

      if (col.filterElement) {
        columnProps.filterElement = col.filterElement;
      }

      return <Column {...columnProps} />;
    });
  };

  const onPage = (event) => {
    setFirst(event.first);
    setRowsPerPage(event.rows);
  };

  const exportExcel = () => {
    // TODO: Implement Excel export
    console.log('Excel export not implemented yet');
  };

  const exportPdf = () => {
    // TODO: Implement PDF export
    console.log('PDF export not implemented yet');
  };

  if (loading) {
    return <InsetSpinner />;
  }

  return (
    <div className="card">
      {renderHeader()}
      <DataTable
        value={data}
        paginator={paginator}
        rows={rowsPerPage}
        first={first}
        onPage={onPage}
        globalFilter={globalFilterValue}
        emptyMessage={emptyMessage}
        selectionMode={onRowSelect ? "single" : null}
        onSelectionChange={onRowSelect ? (e) => onRowSelect(e.value) : null}
        rowsPerPageOptions={[5, 10, 25, 50]}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
        {...tableProps}
        {...props}
      >
        {renderColumns()}
        {renderActionColumn()}
      </DataTable>
    </div>
  );
};

export default ReusableDataTable;
