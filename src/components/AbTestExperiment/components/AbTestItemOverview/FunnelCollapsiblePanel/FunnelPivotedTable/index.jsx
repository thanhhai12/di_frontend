import React, { useMemo } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tooltip } from "primereact/tooltip";
import { conditionOptions } from "../../../../../Common/SteppedEventParamSelector";

/**
 * @typedef {Object} FunnelStep
 * @property {string} event_name - The event name
 * @property {number} user_count - Number of users
 * @property {number} user_rate - User rate
 * @property {Array<{param?: string, key?: string, value?: string, operator?: string}>} [params] - Optional parameters
 */

/**
 * @typedef {Object} FunnelVariant
 * @property {FunnelStep[]} steps - Array of funnel steps
 */

/**
 * @typedef {Object} FunnelChartData
 * @property {string|number} funnel_id - Funnel ID
 * @property {Record<string, FunnelVariant>} variants - Variants data
 */

/**
 * @typedef {Object} FunnelChartResponse
 * @property {FunnelChartData[]} funnel_charts - Array of funnel chart data
 */

/**
 * @typedef {Object} FunnelData
 * @property {string|number} id - Funnel ID
 * @property {string} [name] - Optional funnel name
 * @property {number} index - Funnel index
 * @property {'S'|'NS'} funnel_type - Type of funnel
 */

/**
 * @typedef {Object} PivotedTableRow
 * @property {number} step_number - Step number
 * @property {string} event_name - Event name
 * @property {Array<any>} event_params - Event parameters
 * @property {Record<string, {user_count: number, user_rate: number}>} variant_data - Data for each variant
 */

/**
 * @typedef {Object} FunnelPivotedTableProps
 * @property {FunnelData} funnel - Funnel data
 * @property {FunnelChartResponse|undefined} chartData - Chart data for the funnel
 * @property {string[]} variantList - List of variants to display
 * @property {boolean} [loading=false] - Loading state
 * @property {boolean} [focusMode=false] - Focus mode state
 */

/**
 * FunnelPivotedTable component for displaying funnel data in a pivoted format
 * @param {FunnelPivotedTableProps} props - Component props
 * @returns {JSX.Element} FunnelPivotedTable component
 */
const FunnelPivotedTable = ({ funnel, chartData, variantList = [], loading = false, focusMode = false }) => {
  // Transform data into pivoted format
  const pivotedData = useMemo(() => {
    if (!chartData || !chartData.funnel_charts || variantList.length === 0) {
      return [];
    }

    const funnelChart = chartData.funnel_charts.find((fc) => String(fc.funnel_id) === String(funnel.id));

    if (!funnelChart || !funnelChart.variants) {
      return [];
    }

    // Generate parameter key for step matching
    const generateStepKey = (step) => {
      const paramsKey = (step.params || [])
        .map((p) => `${p.param || p.key}:${p.operator || "="}:${p.value}`)
        .join("|");
      return `${step.event_name}:${paramsKey}`;
    };

    // Get all unique steps from all variants with parameters
    const allSteps = new Map(); // Use Map to store unique step keys with their data
    variantList.forEach((variant) => {
      const variantData = funnelChart.variants[variant];
      if (variantData && variantData.steps) {
        variantData.steps.forEach((step, stepIndex) => {
          const stepKey = generateStepKey(step);

          if (!allSteps.has(stepKey)) {
            allSteps.set(stepKey, {
              event_name: step.event_name,
              params: step.params || [],
              stepIndex: stepIndex,
            });
          }
        });
      }
    });

    // Create pivoted data structure
    const pivotedRows = Array.from(allSteps.values()).map((stepData, index) => {
      const row = {
        step_number: index + 1,
        event_name: stepData.event_name,
        event_params: stepData.params,
        variant_data: {},
      };

      // Get data for each variant
      variantList.forEach((variant) => {
        const variantData = funnelChart.variants[variant];
        if (variantData && variantData.steps) {
          // Find the step that matches both event name and parameters
          const step = variantData.steps.find((s) => {
            const sKey = generateStepKey(s);
            const stepDataKey = generateStepKey(stepData);
            return sKey === stepDataKey;
          });

          if (step) {
            row.variant_data[variant] = {
              user_count: step.user_count || 0,
              user_rate: step.user_rate || 0,
            };

            // Flatten variant data into row for direct field binding
            row[`variant_${variant}_rate`] = step.user_rate || 0;
            row[`variant_${variant}_users`] = step.user_count || 0;
          } else {
            row.variant_data[variant] = {
              user_count: 0,
              user_rate: 0,
            };
            row[`variant_${variant}_rate`] = 0;
            row[`variant_${variant}_users`] = 0;
          }
        } else {
          row.variant_data[variant] = {
            user_count: 0,
            user_rate: 0,
          };
          row[`variant_${variant}_rate`] = 0;
          row[`variant_${variant}_users`] = 0;
        }
      });

      return row;
    });

    return pivotedRows;
  }, [chartData, funnel.id, variantList]);

  // Calculate percentage change compared to baseline
  const calculatePercentageChange = (currentValue, baselineValue) => {
    if (baselineValue === 0) {
      return currentValue > 0 ? 100 : 0; // If baseline is 0, any positive value is 100% increase
    }
    return ((currentValue - baselineValue) / baselineValue) * 100;
  };

  // Create comparison element and tooltip for variants
  const createComparisonElement = (users, baselineUsers, rate, isBaseline) => {
    // Calculate churn rate as 1 - CVR
    const churnRate = (1 - rate) * 100;
    
    if (isBaseline) {
      return {
        element: null,
        tooltip: `${users?.toLocaleString()} users completed this step\nChurn rate: ${churnRate.toFixed(1)}%`
      };
    }

    const percentageChange = calculatePercentageChange(users, baselineUsers);
    
    if (baselineUsers > 0 || users > 0) {
      const isIncrease = percentageChange > 0;
      const isDecrease = percentageChange < 0;
      
      const arrowIcon = isIncrease ? "pi pi-arrow-up" : isDecrease ? "pi pi-arrow-down" : "pi pi-minus";
      const arrowColor = isIncrease
        ? "text-green-600 dark:text-green-400"
        : isDecrease
        ? "text-red-600 dark:text-red-400"
        : "text-gray-500 dark:text-gray-400";

      const element = (
        <div className="flex items-center gap-1">
          <i className={`${arrowIcon} ${arrowColor} text-xs`}></i>
          <span className={`text-xs font-medium ${arrowColor}`}>
            {Math.abs(percentageChange).toFixed(1)}%
          </span>
        </div>
      );

      const changeText = isIncrease ? "increase" : isDecrease ? "decrease" : "no change";
      const tooltip = `${users?.toLocaleString()} users completed this step\nChurn rate: ${churnRate.toFixed(1)}%\n${Math.abs(
        percentageChange
      ).toFixed(1)}% ${changeText} compared to baseline`;

      return { element, tooltip };
    }

    return {
      element: null,
      tooltip: `${users?.toLocaleString()} users completed this step\nChurn rate: ${churnRate.toFixed(1)}%`
    };
  };

  // Format event parameters for display
  const formatEventParams = (params) => {
    if (!params || params.length === 0) {
      return (
        <div className="flex items-center gap-2 text-gray-400 bg-gray-50 dark:bg-gray-700/50 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-600">
          <i className="pi pi-info-circle text-xs"></i>
          <span className="text-xs italic">No filters applied</span>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {params.map((param, index) => {
          const paramName = param.param || param.key || "Unknown";
          const operator = param.operator || "=";
          const value = Array.isArray(param.value) ? param.value.join(", ") : param.value;

          // Map operator to its description using conditionOptions
          const operatorDescription = conditionOptions.find((opt) => opt.value === operator)?.label || operator;

          return (
            <div
              key={index}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-700 rounded-lg px-3 py-2 text-xs shadow-sm hover:shadow-md transition-all duration-200"
            >
              {/* Parameter name with icon */}
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <i className="pi pi-filter text-blue-500 dark:text-blue-400 text-xs"></i>
                <span className="font-semibold text-blue-700 dark:text-blue-300 truncate">{paramName}</span>
              </div>

              {/* Operator badge */}
              <div className="flex-shrink-0">
                <span className="text-blue-600 dark:text-blue-400 text-xs font-medium px-2 py-0.5 bg-blue-100 dark:bg-blue-800 rounded-md border border-blue-200 dark:border-blue-600">
                  {operatorDescription}
                </span>
              </div>

              {/* Value with better styling */}
              <div className="flex-shrink-0 min-w-0 flex-1">
                <span className="text-green-700 dark:text-green-400 font-semibold truncate">{value}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Render variant cell content
  const renderVariantCell = (rowData, variant, isBaseline) => {
    const rate = rowData[`variant_${variant}_rate`];
    const users = rowData[`variant_${variant}_users`];

    if (rate === undefined || users === undefined) {
      return (
        <div className="text-center py-2">
          <span className="text-gray-400 text-sm">-</span>
        </div>
      );
    }

    const percentage = (rate * 100).toFixed(1);
    const isZero = rate === 0;

    // Get comparison data
    const baselineUsers = rowData[`variant_0_users`] || 0;
    const { element: comparisonElement, tooltip: tooltipText } = createComparisonElement(users, baselineUsers, rate, isBaseline);

    return (
      <div
        className={`text-center py-2 px-2 rounded-lg transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-help ${
          isZero ? "bg-gray-50 dark:bg-gray-800/50" : ""
        }`}
        data-pr-tooltip={tooltipText}
        data-pr-position="top"
        data-pr-show-delay="300"
      >
        <div className="flex items-center justify-center gap-2">
          <div className="font-bold text-sm">
            {percentage}% ({users?.toLocaleString()} users)
          </div>
          {comparisonElement}
        </div>
      </div>
    );
  };

  // Create dynamic columns for variants
  const createVariantColumns = () => {
    return variantList.map((variant) => {
      const variantLabel = variant === "0" ? "Baseline" : `Variant ${variant}`;
      const isBaseline = variant === "0";

      return (
        <Column
          key={`variant-${variant}-rate`}
          field={`variant_${variant}_rate`}
          header={
            <div className="text-center w-full">
              <div
                className={`font-semibold text-sm ${
                  isBaseline ? "text-gray-700 dark:text-gray-300" : "text-blue-700 dark:text-blue-300"
                }`}
              >
                CVR ({variantLabel})
              </div>
            </div>
          }
          alignHeader="center"
          headerClassName="text-center"
          body={(rowData) => renderVariantCell(rowData, variant, isBaseline)}
        />
      );
    });
  };

  // Common container styles
  const containerClasses = "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm";
  const headerClasses = "flex items-center justify-center gap-3 mb-4";
  const headerIconClasses = "pi pi-chart-funnel text-xl text-blue-500";
  const headerTitleClasses = "font-bold text-gray-900 dark:text-white text-lg";
  const contentClasses = "p-6";

  // Common header component
  const TableHeader = () => (
    <div className={headerClasses}>
      <i className={headerIconClasses}></i>
      <h4 className={headerTitleClasses}>Funnel Comparison Table</h4>
    </div>
  );

  if (loading) {
    return (
      <div className={containerClasses}>
        <div className={contentClasses}>
          <TableHeader />
          <div
            className="relative bg-gray-50 dark:bg-gray-700 rounded-lg p-4"
            style={{ height: focusMode ? "300px" : "200px" }}
          >
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500 dark:text-gray-400">Loading...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!pivotedData || pivotedData.length === 0) {
    return (
      <div className={containerClasses}>
        <div className={contentClasses}>
          <TableHeader />
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <i className="pi pi-table text-3xl text-gray-300 mb-3"></i>
              <p className="text-sm text-gray-500 dark:text-gray-400">No funnel data available yet</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Data will appear once users start interacting
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
      <Tooltip target=".funnel-comparison-table [data-pr-tooltip]" />

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-center gap-3">
          <i className="pi pi-chart-funnel text-xl text-blue-600 dark:text-blue-400"></i>
          <h4 className="font-bold text-gray-900 dark:text-white text-lg">Funnel Comparison Table</h4>
          <div className="text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-700 px-2 py-1 rounded-full">
            {pivotedData.length} steps
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="p-4">
        <DataTable
          value={pivotedData}
          size={focusMode ? "normal" : "small"}
          className="w-full overflow-x-auto funnel-comparison-table"
          showGridlines={true}
          rowHover
          paginator={false}
          dataKey="step_number"
          stripedRows
        >
          {/* Step Number Column */}
          <Column
            field="step_number"
            header="Step"
            className="text-center"
            body={(rowData) => (
              <div className="relative">
                <span className="font-bold text-sm text-white bg-blue-500 rounded-full w-8 h-8 flex items-center justify-center shadow-sm">
                  {rowData.step_number}
                </span>
              </div>
            )}
          />

          {/* Event Name Column */}
          <Column
            field="event_name"
            header="Event"
            className="text-left"
            body={(rowData) => (
              <div className="py-2">
                <div className="flex items-center gap-2">
                  <i className="pi pi-circle-fill text-xs text-blue-500"></i>
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">{rowData.event_name}</span>
                </div>
              </div>
            )}
          />

          {/* Event Parameters Column */}
          <Column
            field="event_params"
            header={
              <div className="flex items-center gap-2">
                <i className="pi pi-filter text-blue-500"></i>
                <span className="font-semibold">Filters</span>
              </div>
            }
            className="text-left"
            body={(rowData) => <div className="py-2">{formatEventParams(rowData.event_params)}</div>}
          />

          {/* Variant Columns */}
          {createVariantColumns()}
        </DataTable>
      </div>
    </div>
  );
};

export default FunnelPivotedTable;
