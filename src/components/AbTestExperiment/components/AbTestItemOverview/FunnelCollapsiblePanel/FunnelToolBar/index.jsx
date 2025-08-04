import React from "react";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";

/**
 * @typedef {Object} FunnelsToolBarProps
 * @property {boolean} [focusMode=false] - Focus mode state
 * @property {Function} [onFocusModeChange] - Focus mode change handler
 * @property {Function} [onExportCSV] - Export CSV handler
 * @property {Function} [onRefresh] - Refresh handler
 * @property {boolean} [loading=false] - Loading state
 */

/**
 * FunnelsToolBar component for funnel action buttons
 * @param {FunnelsToolBarProps} props - Component props
 * @returns {JSX.Element} FunnelsToolBar component
 */
const FunnelsToolBar = ({
  focusMode = false,
  onFocusModeChange = () => {},
  onExportCSV = () => {},
  onRefresh = () => {},
  loading = false,
}) => {
  return (
    <div className="flex items-center justify-end gap-2">
      {/* Focus Mode */}
      <div className="flex items-center gap-1">
        <InputSwitch
          inputId="focus-mode-funnel-toolbar"
          onChange={() => onFocusModeChange(!focusMode)}
          checked={focusMode}
          aria-label="Focus mode"
        />
        <label
          htmlFor="focus-mode-funnel-toolbar"
          className="text-sm font-medium text-gray-700 dark:text-gray-200 whitespace-nowrap"
        >
          Focus mode
        </label>
      </div>

      {/* Export CSV */}
      <Button
        icon="pi pi-download"
        label="Export CSV"
        className="p-button-sm p-button-text text-sm"
        onClick={onExportCSV}
        tooltip="Export current funnels as CSV"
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

export default FunnelsToolBar; 