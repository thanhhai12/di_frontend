import React from "react";
import PropTypes from "prop-types";
import { Toolbar } from "primereact/toolbar";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import MainCharts from "../MainCharts";
import PvalueViewer from "../PValueTable";

const MetricTabPanel = ({
  metric,
  metricActivityChartData,
  metricCohortChartData,
  pValueData,
  loading = false,
  compareMode = false,
  onCompareModeChange = () => { },
  onExportCSV = () => { },
  onRefresh = () => { },
}) => {
  return (
    <div className="space-y-6">
      {/* Toolbar with Controls */}
      <Toolbar
        className="py-1 px-2"
        end={
          <div className="flex items-center gap-3">
            {/* Compare Mode */}
            <div className="flex items-center gap-1">
              <InputSwitch
                inputId={`compare-mode-${metric?.id || 'default'}`}
                onChange={() => onCompareModeChange(!compareMode)}
                checked={compareMode}
                aria-label="Compare mode"
              />
              <label
                htmlFor={`compare-mode-${metric?.id || 'default'}`}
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
        }
      />

      {/* MainCharts Component */}
      <div className="bg-white dark:bg-gray-800 rounded-lg">
        <MainCharts
          chartId={`metric-${metric?.id || 'default'}`}
          metricByDateChartData={metricActivityChartData}
          metricByDateDiffChartData={metricCohortChartData}
          loading={loading}
          compareMode={compareMode}
          onCompareModeChange={onCompareModeChange}
          onExportCSV={onExportCSV}
          onRefresh={onRefresh}
          hideToolbar={true} // Hide toolbar since we have our own
        />
      </div>

      {/* P-Value Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <i className="pi pi-table text-purple-600 dark:text-purple-400" />
          <h3 className="font-semibold text-gray-700 dark:text-gray-200 text-base">
            Inference Statistics
          </h3>
        </div>
        <div className="relative">
          <PvalueViewer pValueData={pValueData} loading={loading} />
        </div>
      </div>
    </div>
  );
};

MetricTabPanel.propTypes = {
  metric: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    label: PropTypes.string,
    role: PropTypes.string,
  }).isRequired,
  metricActivityChartData: PropTypes.shape({
    data: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string,
        x: PropTypes.array,
        y: PropTypes.array,
        hovertemplate: PropTypes.string,
      })
    ),
  }),
  metricCohortChartData: PropTypes.shape({
    data: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string,
        x: PropTypes.array,
        y: PropTypes.array,
        hovertemplate: PropTypes.string,
      })
    ),
  }),
  pValueData: PropTypes.array,
  loading: PropTypes.bool,
  compareMode: PropTypes.bool,
  onCompareModeChange: PropTypes.func,
  onExportCSV: PropTypes.func,
  onRefresh: PropTypes.func,
};

MetricTabPanel.defaultProps = {
  loading: false,
  compareMode: false,
  onCompareModeChange: () => { },
  onExportCSV: () => { },
  onRefresh: () => { },
};

export default MetricTabPanel; 