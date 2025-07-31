import React from "react";
import PropTypes from "prop-types";
import PvalueViewer from "../PValueTable";
import MainCharts from "../MainCharts";

const MetricPanel = ({
  metricActivityChartData,
  metricCohortChartData,
  pValueData,
  activityChartLoading = false,
  cohortChartLoading = false,
  pValueDataLoading = false,
  compareMode = false,
  onCompareModeChange = () => {},
  onExportCSV = () => {},
  onRefresh = () => {},
  metric, // Add metric prop to get unique identifier
}) => {
  return (
    <div className="space-y-4">
      {/* Charts Section */}
      <div className="bg-white dark:bg-gray-800">
        <MainCharts
          chartId={`metric-${metric?.id || 'default'}`}
          metricByDateChartData={metricActivityChartData}
          metricByDateDiffChartData={metricCohortChartData}
          loading={activityChartLoading || cohortChartLoading || pValueDataLoading}
          compareMode={compareMode}
          onCompareModeChange={onCompareModeChange}
          onExportCSV={onExportCSV}
          onRefresh={onRefresh}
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
          <PvalueViewer pValueData={pValueData} loading={pValueDataLoading} />
        </div>
      </div>
    </div>
  );
};

MetricPanel.propTypes = {
  metricActivityChartData: PropTypes.array,
  metricCohortChartData: PropTypes.array,
  pValueData: PropTypes.array,
  activityChartLoading: PropTypes.bool,
  cohortChartLoading: PropTypes.bool,
  pValueDataLoading: PropTypes.bool,
  compareMode: PropTypes.bool,
  onCompareModeChange: PropTypes.func,
  onExportCSV: PropTypes.func,
  onRefresh: PropTypes.func,
  metric: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    label: PropTypes.string,
    role: PropTypes.string,
  }),
};

MetricPanel.defaultProps = {
  activityChartLoading: false,
  cohortChartLoading: false,
  pValueDataLoading: false,
  compareMode: false,
  onCompareModeChange: () => {},
  onExportCSV: () => {},
  onRefresh: () => {},
};

export default MetricPanel;
