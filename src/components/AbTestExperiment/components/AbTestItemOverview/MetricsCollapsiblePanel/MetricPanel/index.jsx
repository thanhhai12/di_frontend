import MainCharts from "../MainCharts";
import VariantsStatTable from "@/components/AbTestExperiment/components/AbTestItemOverview/MetricsCollapsiblePanel/VariantsStatTable";

/**
 * @typedef {Object} Metric
 * @property {string|number} id - Metric ID
 * @property {string} [label] - Metric label
 * @property {string} [role] - Metric role
 */

/**
 * @typedef {Object} ChartDataItem
 * @property {string} name - Data series name
 * @property {Array} x - X-axis data
 * @property {Array} y - Y-axis data
 * @property {string} hovertemplate - Hover template
 */

/**
 * @typedef {Object} ChartData
 * @property {ChartDataItem[]} data - Chart data array
 */

/**
 * @typedef {Object} MetricPanelProps
 * @property {Metric} metric - Metric data object
 * @property {ChartData} [metricActivityChartData] - Metric activity chart data
 * @property {ChartData} [metricCohortChartData] - Metric cohort chart data
 * @property {Array} [pValueData] - P-value data array
 * @property {boolean} [loading=false] - Loading state
 * @property {boolean} [compareMode=false] - Compare mode state
 */

/**
 * MetricPanel component for displaying metric data and charts
 * @param {MetricPanelProps} props - Component props
 * @returns {JSX.Element} MetricPanel component
 */
const MetricPanel = ({
  metric,
  metricActivityChartData,
  metricCohortChartData,
  pValueData,
  loading = false,
  compareMode = false,
}) => {
  return (
    <div className="space-y-6">
      {/* MainCharts Component */}
      <div className="bg-white dark:bg-gray-800 rounded-lg">
        <MainCharts
          chartId={`metric-${metric?.id || "default"}`}
          metricByDateChartData={metricActivityChartData}
          metricByDateDiffChartData={metricCohortChartData}
          loading={false}
          compareMode={compareMode}
          hideToolbar={true} // Hide toolbar since we have our own
        />
      </div>

      {/* Stats Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg">
        <div className="relative">
          <VariantsStatTable pValueData={pValueData} loading={loading} />
        </div>
      </div>
    </div>
  );
};

export default MetricPanel;
