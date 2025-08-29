import { useMemo } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tooltip } from "primereact/tooltip";
import SignificantBadge from "@/components/Common/SignificantBadge";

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
      const paramsKey = (step.params || []).map((p) => `${p.param || p.key}:${p.operator || "="}:${p.value}`).join("|");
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
              p_value: step.p_value ?? step.pValue ?? null,
              is_significant: step.is_significant ?? step.isSignificant ?? null,
            };

            // Flatten variant data into row for direct field binding
            row[`variant_${variant}_rate`] = step.user_rate || 0;
            row[`variant_${variant}_users`] = step.user_count || 0;
          } else {
            row.variant_data[variant] = {
              user_count: 0,
              user_rate: 0,
              p_value: null,
              is_significant: null,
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
  const calculatePercentageChange = (currentRate, baselineRate) => {
    if (baselineRate === 0) {
      return currentRate > 0 ? 100 : 0; // If baseline is 0, any positive value is 100% increase
    }
    return ((currentRate - baselineRate) / baselineRate) * 100;
  };

  // Create comparison element and tooltip for variants
  const createComparisonElement = (users, baselineUsers, rate, baselineRate, isBaseline, pValue, isSignificant) => {
    // Calculate churn rate as 1 - CVR
    const churnRate = (1 - rate) * 100;
    let pValueText = "";
    let sigText = "";
    
    // Only add p-value and significance info if not baseline
    if (!isBaseline) {
      if (pValue !== undefined && pValue !== null) {
        pValueText = `\nP-value: ${Number(pValue).toFixed(4)}`;
      }
      if (isSignificant !== undefined && isSignificant !== null) {
        sigText = `\nSignificant: ${isSignificant ? "True" : "False"}`;
      }
    }

    if (isBaseline) {
      return {
        element: null,
        tooltip: `Churn rate: ${churnRate.toFixed(1)}%`,
      };
    }

    const percentageChange = calculatePercentageChange(rate, baselineRate);

    if (baselineRate > 0 || rate > 0) {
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
          <span className={`text-xs font-medium ${arrowColor}`}>{Math.abs(percentageChange).toFixed(1)}%</span>
        </div>
      );

      const tooltip = `Churn rate: ${churnRate.toFixed(1)}%${pValueText}${sigText}`;

      return { element, tooltip };
    }

    return {
      element: null,
      tooltip: `Churn rate: ${churnRate.toFixed(1)}%${pValueText}${sigText}`,
    };
  };

  // Render variant cell content
  const renderVariantCell = (rowData, variant, isBaseline) => {
    const rate = rowData[`variant_${variant}_rate`];
    const users = rowData[`variant_${variant}_users`];

    // Try to get p_value and is_significant from rowData if present (flattened or nested)
    let pValue = null;
    let isSignificant = null;
    if (rowData.variant_data && rowData.variant_data[variant]) {
      if (rowData.variant_data[variant].p_value !== undefined) {
        pValue = rowData.variant_data[variant].p_value;
      }
      if (rowData.variant_data[variant].is_significant !== undefined) {
        isSignificant = rowData.variant_data[variant].is_significant;
      }
    }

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
    const baselineRate = rowData[`variant_0_rate`] || 0;
    const { element: comparisonElement, tooltip: tooltipText } = createComparisonElement(
      users,
      null,
      rate,
      baselineRate,
      isBaseline,
      pValue,
      isSignificant
    );

    return (
      <div
        className="text-center"
        data-pr-tooltip={tooltipText}
        data-pr-position="top"
        data-pr-show-delay="300"
      >
        <div className="flex items-center justify-center gap-2">
          <div className="font-bold text-sm">{percentage}%</div>
          <div>
            ({users?.toLocaleString()} <i className="pi pi-users"></i>)
          </div>
          {comparisonElement}
          {!isBaseline && isSignificant && (
            <SignificantBadge isSignificant={isSignificant} pValue={pValue} iconOnly={true} size="normal" />
          )}
        </div>
      </div>
    );
  };

  // Create dynamic columns for variants
  const createVariantColumns = () => {
    return variantList.map((variant) => {
      const variantLabel = variant === "0" ? "Baseline" : `Variant ${variant}`;
      const isBaseline = variant === "0";

      // Function to determine cell background
      const bodyClassName = (rowData) => {
        let isSignificant = null;
        if (rowData.variant_data && rowData.variant_data[variant]) {
          if (rowData.variant_data[variant].is_significant !== undefined) {
            isSignificant = rowData.variant_data[variant].is_significant;
          }
        }
        return isSignificant ? "bg-green-50" : "";
      };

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
          bodyClassName={bodyClassName}
        />
      );
    });
  };

  // Common container styles
  const containerClasses = "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm";
  const headerClasses = "flex items-center justify-center gap-3 mb-4";
  const headerIconClasses = "pi pi-chart-funnel text-xl text-blue-500";
  const headerTitleClasses = "font-bold text-gray-600 dark:text-gray-400 text-md";
  const contentClasses = "p-6";

  // Common header component
  const TableHeader = () => (
    <div className={headerClasses}>
      <i className={headerIconClasses}></i>
      <h3 className={headerTitleClasses}>Funnel Comparison Table</h3>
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
          <h4 className="font-bold text-gray-600 dark:text-gray-400 text-md">Funnel Comparison Table</h4>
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
          emptyMessage="No data available"
        >
          {/* Step Number Column */}
          <Column
            field="step_number"
            header="Step"
            className="text-center"
            body={(rowData) => (
              <div className="py-2">
                <span className="font-bold text-sm text-gray-600 dark:text-gray-400">{rowData.step_number}</span>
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
                  <span className="font-semibold text-gray-600 dark:text-gray-400 text-sm">{rowData.event_name}</span>
                  {rowData.event_params && rowData.event_params.length > 0 && (
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
                      +{rowData.event_params.length} param{rowData.event_params.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>
            )}
          />

          {/* Variant Columns */}
          {createVariantColumns()}
        </DataTable>
      </div>
    </div>
  );
};

export default FunnelPivotedTable;
