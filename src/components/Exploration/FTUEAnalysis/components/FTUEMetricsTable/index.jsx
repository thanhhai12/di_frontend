import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Card } from "primereact/card";
import InsetSpinner from "@/components/InsetSpinner";
import "./style.css";

/**
 * @typedef {Object} FTUEMetricItem
 * @property {string} event_name - The event name
 * @property {number} user_rate - User rate as decimal (0.999969893120578)
 * @property {number} user_triggered - Number of users who triggered the event
 * @property {number} total_users - Total number of users in the cohort
 */

/**
 * @typedef {Object} FTUEMetricsTableProps
 * @property {FTUEMetricItem[]} primaryData - Primary cohort data
 * @property {FTUEMetricItem[]} comparativeData - Comparative cohort data
 * @property {boolean} [loading=false] - Loading state
 * @property {string} [className] - Additional CSS classes
 */

/**
 * FTUEMetricsTable component for displaying FTUE metrics in a collapsible table
 * @param {FTUEMetricsTableProps} props - Component props
 * @returns {JSX.Element} FTUEMetricsTable component
 */
const FTUEMetricsTable = ({ primaryData = [], comparativeData = [], loading = false, className = "" }) => {
  // Helper function to extract numeric value from time_intervals
  const getTimeIntervalValue = (timeInterval) => {
    if (timeInterval === null || timeInterval === undefined) {
      return 0.0;
    }
    if (typeof timeInterval === "object" && timeInterval.parsedValue !== undefined) {
      return timeInterval.parsedValue;
    }
    return timeInterval;
  };

  // Transform data for table display
  const transformDataForTable = () => {
    // Create a map of comparative data for easy lookup
    const comparativeMap = new Map();
    comparativeData.forEach((item) => {
      comparativeMap.set(item.event_name, item);
    });

    // Transform primary data and merge with comparative
  return primaryData.map((primaryItem, index) => {
      const comparativeItem = comparativeMap.get(primaryItem.event_name) || {};

      return {
        id: index + 1,
        event_name: primaryItem.event_name,
        primary_rate: primaryItem.user_rate,
        primary_count: primaryItem.user_triggered || 0,
        primary_total: primaryItem.total_users || 0,
        primary_time_intervals: getTimeIntervalValue(primaryItem.time_intervals),
        comparative_rate: comparativeItem.user_rate || 0,
        comparative_count: comparativeItem.user_triggered || 0,
        comparative_total: comparativeItem.total_users || 0,
        comparative_time_intervals: getTimeIntervalValue(comparativeItem.time_intervals),
        rate_difference:
          primaryItem.user_rate !== 0 ? (comparativeItem.user_rate - primaryItem.user_rate) / primaryItem.user_rate : 0,
      };
    });
  };

  const tableData = transformDataForTable();

  // Event name column with text overflow handling
  const eventNameBodyTemplate = (rowData) => {
    return (
      <div className="event-name-cell flex items-center gap-2" title={rowData.event_name}>
        <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs text-gray-600">{rowData.id}</div>
        <div className="min-w-0">
          <div className="font-medium text-xs truncate">{rowData.event_name}</div>
          {/* <div className="text-xs text-gray-400 truncate" title={rowData.event_name}>Event</div> */}
        </div>
      </div>
    );
  };

  // Primary data column template - percentage, count, and time intervals
  const primaryBodyTemplate = (rowData) => {
    const percentage = Number(rowData.primary_rate || 0) * 100;
    const percentageStr = percentage.toFixed(1);
    const userCount = rowData.primary_count.toLocaleString();
    const totalUsers = rowData.primary_total.toLocaleString();
    const timeInterval =
      rowData.primary_time_intervals !== null ? `${rowData.primary_time_intervals.toFixed(1)}s` : null;

    return (
      <div className="text-left">
        <div className="flex items-center gap-1">
          <div className="font-semibold text-gray-800">{percentageStr}%</div>
          <div className="text-xs text-gray-400">{userCount} users</div>
          {timeInterval && <div className="text-xs text-gray-400">{timeInterval}</div>}
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded h-2 mt-2 overflow-hidden">
          <div
            className="h-2 rounded"
            style={{ width: `${Math.min(100, percentage)}%`, background: 'linear-gradient(90deg,#60a5fa,#2563eb)' }}
            title={`${percentageStr}%`}
          />
        </div>
      </div>
    );
  };

  // Comparative data column template with difference indicator, count, and time intervals
  const comparativeBodyTemplate = (rowData) => {
    const percentage = Number(rowData.comparative_rate || 0) * 100;
    const percentageStr = percentage.toFixed(1);
    const userCount = rowData.comparative_count.toLocaleString();
    const totalUsers = rowData.comparative_total.toLocaleString();
    const diff = rowData.rate_difference;
    const diffPercentage = Math.abs(diff * 100).toFixed(1);
    const isPositive = diff > 0;
    const showDiff = Math.abs(diff) >= 0.001;
    const timeInterval =
      rowData.comparative_time_intervals !== null ? `${rowData.comparative_time_intervals.toFixed(1)}s` : null;

    return (
      <div className="text-left">
        <div className="flex items-center justify-between gap-1">
          <div className="font-semibold text-gray-800">{percentageStr}%</div>
          <div className="flex items-center gap-1">
            {showDiff && (
              <div className={`text-xs font-medium px-0.5 py-0.5 rounded ${isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`} title={`${isPositive ? '+' : '-'}${diffPercentage}%`}>
                {isPositive ? '▲' : '▼'} {diffPercentage}%
              </div>
            )}
            <div className="text-xs text-gray-400">{userCount} users</div>
          </div>
          {timeInterval && <div className="text-xs text-gray-400">{timeInterval}</div>}
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded h-2 mt-2 overflow-hidden">
          <div
            className="h-2 rounded"
            style={{ width: `${Math.min(100, percentage)}%`, background: 'linear-gradient(90deg,#34d399,#059669)' }}
            title={`${percentageStr}%`}
          />
        </div>
      </div>
    );
  };

  // compute quick totals/averages for header summary
  const computeSummary = () => {
    const totalPrimaryUsers = primaryData.reduce((s, i) => s + (i.total_users || 0), 0);
    const totalComparativeUsers = comparativeData.reduce((s, i) => s + (i.total_users || 0), 0);
    const avgPrimaryRate = primaryData.length ? (primaryData.reduce((s, i) => s + (i.user_rate || 0), 0) / primaryData.length) : 0;
    const avgComparativeRate = comparativeData.length ? (comparativeData.reduce((s, i) => s + (i.user_rate || 0), 0) / comparativeData.length) : 0;
    return { totalPrimaryUsers, totalComparativeUsers, avgPrimaryRate, avgComparativeRate };
  };

  const summary = computeSummary();
  const hasComparative = Array.isArray(comparativeData) && comparativeData.length > 0;

  const panelContent = (
    <div className="p-0 flex-1 min-h-0">
      <DataTable
        value={tableData}
        // loading={loading}
        size="small"
        className="p-datatable-sm ftue-metrics-table"
        scrollable
        scrollHeight="flex"
        emptyMessage="No FTUE metrics data available"
        // loadingIcon="pi pi-spinner"
        sortMode="multiple"
      >
        <Column
          field="event_name"
          header="Event"
          body={eventNameBodyTemplate}
          style={{ maxWidth: '130px' }}
        />
        <Column
          field="primary_rate"
          header="Primary"
          body={primaryBodyTemplate}
          sortable
        />
        {hasComparative && (
          <Column
            field="comparative_rate"
            header="Comparative"
            body={comparativeBodyTemplate}
            sortable
          />
        )}
      </DataTable>
    </div>
  );

  return (
    <div className={className}>
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200 p-4 text-sm relative h-full flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <i className="pi pi-list text-blue-500"></i>
          <h3 className="text-base text-gray-800 dark:text-gray-100 font-bold">FTUE Metrics</h3>
        </div>
        {panelContent}
        <InsetSpinner loading={loading} />
      </div>
    </div>
  );
};

export default FTUEMetricsTable;
