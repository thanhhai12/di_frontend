import React, { useMemo } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tooltip } from "primereact/tooltip";
import InsetSpinner from "../../../../../InsetSpinner";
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

    // Get all unique steps from all variants with parameters
    const allSteps = new Map(); // Use Map to store unique step keys with their data
    variantList.forEach((variant) => {
      const variantData = funnelChart.variants[variant];
      if (variantData && variantData.steps) {
        variantData.steps.forEach((step, stepIndex) => {
          // Create a unique key that includes event name and parameters
          const paramsKey = (step.params || []).map(p => `${p.param || p.key}:${p.operator || '='}:${p.value}`).join('|');
          const stepKey = `${step.event_name}:${paramsKey}`;
          
          if (!allSteps.has(stepKey)) {
            allSteps.set(stepKey, {
              event_name: step.event_name,
              params: step.params || [],
              stepIndex: stepIndex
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
            const sParamsKey = (s.params || []).map(p => `${p.param || p.key}:${p.operator || '='}:${p.value}`).join('|');
            const sKey = `${s.event_name}:${sParamsKey}`;
            return sKey === `${stepData.event_name}:${stepData.params.map(p => `${p.param || p.key}:${p.operator || '='}:${p.value}`).join('|')}`;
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

  // Format event parameters for display
  const formatEventParams = (params) => {
    if (!params || params.length === 0) {
      return <span className="text-gray-400 text-sm italic">No parameters</span>;
    }

    return (
      <div className="space-y-1">
        {params.map((param, index) => {
          const paramName = param.param || param.key || "Unknown";
          const operator = param.operator || "=";
          const value = Array.isArray(param.value) ? param.value.join(", ") : param.value;

          // Map operator to its description using conditionOptions
          const operatorDescription = conditionOptions.find((opt) => opt.value === operator)?.label || operator;

          return (
            <div
              key={index}
              className="text-xs bg-gray-50 dark:bg-gray-700 rounded px-2 py-1"
            >
              <div className="flex items-center gap-1">
                <span className="font-medium text-gray-700 dark:text-gray-300 min-w-0 flex-1 truncate">
                  {paramName}
                </span>
                <span className="text-gray-500 dark:text-gray-400 text-xs flex-shrink-0">{operatorDescription}</span>
                <span className="text-green-600 dark:text-green-400 font-medium min-w-0 flex-1 truncate">{value}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Create dynamic columns for variants
  const createVariantColumns = () => {
    return variantList.map((variant) => {
      const variantLabel = variant === "0" ? "Baseline" : `Variant ${variant}`;
      return (
        <Column
          key={`variant-${variant}-rate`}
          field={`variant_${variant}_rate`}
          header={`${variantLabel} Conversion Rate`}
          className="text-center"
          body={(rowData) => {
            const rate = rowData[`variant_${variant}_rate`];
            const users = rowData[`variant_${variant}_users`];
            
            if (rate === undefined || users === undefined) {
              return (
                <div className="text-center py-2">
                  <span className="text-gray-400 text-sm">-</span>
                </div>
              );
            }

            return (
              <div 
                className="text-center py-2 cursor-help"
                data-pr-tooltip={`${users?.toLocaleString()} users`}
                data-pr-position="top"
                data-pr-show-delay="300"
              >
                <div className="font-bold text-base text-blue-600 dark:text-blue-400">
                  {(rate * 100).toFixed(2)}%
                </div>
              </div>
            );
          }}
        />
      );
    });
  };

  if (loading) {
    return (
      <div
        className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${
          focusMode ? "p-6" : "p-4"
        }`}
      >
        <div className="mb-3">
          <h4
            className={`font-semibold text-gray-900 dark:text-white text-center ${focusMode ? "text-lg" : "text-md"}`}
          >
            Funnel Comparison Table
          </h4>
        </div>
        <div className="relative dark:bg-gray-700 rounded-lg p-2" style={{ height: focusMode ? "300px" : "200px" }}>
          <InsetSpinner loading={loading} />
        </div>
      </div>
    );
  }

  if (!pivotedData || pivotedData.length === 0) {
    return (
      <div
        className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${
          focusMode ? "p-6" : "p-4"
        }`}
      >
        <div className="mb-3">
          <h4
            className={`font-semibold text-gray-900 dark:text-white text-center ${focusMode ? "text-lg" : "text-md"}`}
          >
            Funnel Comparison Table
          </h4>
        </div>
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <i className="pi pi-table text-2xl text-gray-400 mb-2"></i>
            <p className="text-sm text-gray-500 dark:text-gray-400">No data available</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="p-4 bg-white dark:bg-gray-800 dark:border-gray-700 rounded-lg shadow-sm"
    >
      <div className="mb-2">
        <h4 className={`font-bold text-gray-900 dark:text-white text-center ${focusMode ? "text-lg" : "text-base"} mb-2`}>
          Funnel Comparison Table
        </h4>
      </div>

      <DataTable
        value={pivotedData}
        size={focusMode ? "normal" : "small"}
        className="w-full overflow-x-auto"
        showGridlines={true}
        rowHover
        paginator={false}
        dataKey="step_number"
        responsiveLayout="scroll"
      >
        <Tooltip target="[data-pr-tooltip]" />
        <Column
          field="step_number"
          header="Step"
          className="text-center font-semibold text-gray-700 dark:text-gray-300"
          body={(rowData) => (
            <div className="flex justify-center items-center py-2">
              <span className="font-bold text-sm text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 rounded-full w-7 h-7 flex items-center justify-center border border-gray-200 dark:border-gray-600">
                {rowData.step_number}
              </span>
            </div>
          )}
        />
        <Column
          field="event_name"
          header="Event Name"
          className="text-left font-semibold text-gray-700 dark:text-gray-300"
          body={(rowData) => (
            <div className="py-2">
              <span className="font-semibold text-gray-900 dark:text-white text-sm">
                {rowData.event_name}
              </span>
            </div>
          )}
        />
        <Column
          field="event_params"
          header="Event Params"
          className="text-left font-semibold text-gray-700 dark:text-gray-300"
          body={(rowData) => (
            <div className="py-2">
              {formatEventParams(rowData.event_params)}
            </div>
          )}
        />
        {createVariantColumns()}
      </DataTable>
    </div>
  );
};

export default FunnelPivotedTable;
