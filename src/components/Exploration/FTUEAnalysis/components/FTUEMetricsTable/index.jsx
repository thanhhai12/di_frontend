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
      <div className="event-name-cell" title={rowData.event_name}>
        <span className="font-medium text-sm truncate">{rowData.event_name}</span>
      </div>
    );
  };

  // Primary data column template - percentage, count, and time intervals
  const primaryBodyTemplate = (rowData) => {
    const percentage = (rowData.primary_rate * 100).toFixed(1);
    const userCount = rowData.primary_count.toLocaleString();
    const totalUsers = rowData.primary_total.toLocaleString();
    const timeInterval =
      rowData.primary_time_intervals !== null ? `${rowData.primary_time_intervals.toFixed(1)}s` : null;

    return (
      <div className="text-center">
        <div className="font-semibold text-gray-800">
          {percentage}% (
          <span className="text-gray-400" title={`${userCount} out of ${totalUsers} total users`}>
            {userCount} <i className="pi pi-users text-xs"></i>
          </span>
          )
        </div>
        {timeInterval && <div className="text-xs text-gray-400">{timeInterval}</div>}
      </div>
    );
  };

  // Comparative data column template with difference indicator, count, and time intervals
  const comparativeBodyTemplate = (rowData) => {
    const percentage = (rowData.comparative_rate * 100).toFixed(1);
    const userCount = rowData.comparative_count.toLocaleString();
    const totalUsers = rowData.comparative_total.toLocaleString();
    const diff = rowData.rate_difference;
    const diffPercentage = Math.abs(diff * 100).toFixed(1);
    const isPositive = diff > 0;
    const showDiff = Math.abs(diff) >= 0.001;
    const timeInterval =
      rowData.comparative_time_intervals !== null ? `${rowData.comparative_time_intervals.toFixed(1)}s` : null;

    return (
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <div className="font-semibold text-gray-800">
            {percentage}% (
            <span className="text-gray-400" title={`${userCount} out of ${totalUsers} total users`}>
              {userCount} <i className="pi pi-users text-xs"></i>
            </span>
            )
          </div>
          {showDiff && (
            <div className="flex items-center gap-1">
              <i 
                className={`pi ${isPositive ? 'pi-arrow-up text-green-600' : 'pi-arrow-down text-red-600'} text-xs`}
                title={`${isPositive ? '+' : '-'}${diffPercentage}%`}
              ></i>
              <span className={`text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {diffPercentage}%
              </span>
            </div>
          )}
        </div>
        {timeInterval && <div className="text-xs text-gray-400">{timeInterval}</div>}
      </div>
    );
  };

  const panelContent = loading ? (
    <div className="relative bg-gray-50 dark:bg-gray-700 rounded-lg" style={{ height: "400px" }}>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-gray-500 dark:text-gray-400">Loading FTUE chart data...</div>
      </div>
    </div>
  ) : (
    <div className="p-0" style={{ height: "400px" }}>
      <DataTable
        value={tableData}
        loading={loading}
        size="small"
        className="p-datatable-sm ftue-metrics-table"
        scrollable
        scrollHeight="400px"
        emptyMessage="No FTUE metrics data available"
        loadingIcon="pi pi-spinner"
        style={{ height: "400px" }}
      >
        <Column
          field="event_name"
          header="Event Name"
          body={eventNameBodyTemplate}
          style={{ minWidth: "120px", maxWidth: "150px" }}
          className="border-r"
        />
        <Column
          field="primary_rate"
          header="Primary"
          body={primaryBodyTemplate}
          style={{ minWidth: "60px" }}
          className="text-center border-r"
        />
        <Column
          field="comparative_rate"
          header="Comparative"
          body={comparativeBodyTemplate}
          style={{ minWidth: "160px" }}
          className="text-center"
        />
      </DataTable>
    </div>
  );

  return (
    <div className={className}>
      <Card
        className="shadow-sm text-sm relative"
        pt={{
          header: { style: { padding: "1rem" } },
          body: { style: { padding: "0.75rem" } },
          content: { style: { padding: "0.25rem" } },
        }}
      >
        <div className="flex items-center gap-2 mb-4">
          <i className="pi pi-list text-blue-500"></i>
          <h3 className="text-base text-gray-800 font-bold">FTUE Metrics</h3>
        </div>
        {panelContent}
        <InsetSpinner loading={loading} />
      </Card>
    </div>
  );
};

export default FTUEMetricsTable;
