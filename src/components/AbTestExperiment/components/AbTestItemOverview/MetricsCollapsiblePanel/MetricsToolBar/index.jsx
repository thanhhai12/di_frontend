import React from "react";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";

/**
 * @typedef {Object} MetricsToolBarProps
 * @property {boolean} [compareMode=false] - Compare mode state
 * @property {Function} [onCompareModeChange] - Compare mode change handler
 * @property {Function} [onExportCSV] - Export CSV handler
 * @property {Function} [onRefresh] - Refresh handler
 * @property {boolean} [loading=false] - Loading state
 */

/**
 * MetricsToolBar component for metrics action buttons
 * @param {MetricsToolBarProps} props - Component props
 * @returns {JSX.Element} MetricsToolBar component
 */
const MetricsToolBar = ({
  compareMode = false,
  onCompareModeChange = () => {},
  onExportCSV = () => {},
  onRefresh = () => {},
  loading = false,
}) => {
  return (
    <div className="flex items-center justify-end gap-2">
      {/* Compare Mode */}
      <div className="flex items-center gap-1">
        <InputSwitch
          inputId="compare-mode-toolbar"
          onChange={() => onCompareModeChange(!compareMode)}
          checked={compareMode}
          aria-label="Compare mode"
        />
        <label
          htmlFor="compare-mode-toolbar"
          className="text-sm font-medium text-gray-700 dark:text-gray-200 whitespace-nowrap"
        >
          Compare mode
        </label>
      </div>

      {/* Export CSV */}
      <Button
        icon="pi pi-download"
        label="Export CSV"
        className="p-button-sm p-button-text text-sm"
        onClick={onExportCSV}
        tooltip="Export current metrics as CSV"
        tooltipOptions={{ position: "top" }}
      />

      {/* Refresh */}
      <Button
        label="Refresh"
        icon="pi pi-refresh"
        className="p-button-primary p-button-sm rounded-lg shadow-sm"
        onClick={onRefresh}
        loading={loading}
      />
    </div>
  );
};

export default MetricsToolBar;
