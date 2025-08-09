import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useState, useEffect } from "react";
import "./variants-stat-table.css";

/**
 * Reusable VariantsStatTable component for displaying A/B test statistics
 * @param {Object} props
 * @param {Array} props.data - Array of variant statistics data
 * @param {string} props.title - Table title
 * @param {string} props.titleColor - Color class for the title accent bar (default: "bg-purple-500")
 * @param {string} props.scrollHeight - Table scroll height (default: "200px")
 * @param {boolean} props.loading - Loading state
 * @param {Object} props.tableProps - Additional props to pass to DataTable
 * @param {Array} props.columns - Custom column configuration (optional)
 * @param {boolean} props.showCard - Whether to wrap in card layout (default: true)
 * @param {string} props.className - Additional CSS classes
 */
const VariantsStatTable = ({
  data = [],
  title = "Variants Statistics",
  titleColor = "bg-purple-500",
  scrollHeight = "200px",
  loading = false,
  tableProps = {},
  columns = null,
  showCard = true,
  className = "",
  responsive = true,
}) => {
  // Responsive detection hook
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Default table props with responsive adjustments
  const defaultTableProps = {
    style: { 
      fontSize: isMobile ? "10px" : isTablet ? "11px" : "12px" 
    },
    className: `p-datatable-sm sticky-header border-0 variants-stat-table ${isMobile ? 'mobile-layout' : ''} ${isTablet ? 'tablet-layout' : ''}`,
    scrollable: true,
    scrollHeight,
    sortMode: "multiple",
    removableSort: true,
    rows: data?.length || 0,
    paginator: false,
    ...tableProps,
  };

  // Format confidence interval values
  const formatCI = (ciValue) => {
    if (typeof ciValue === "string" && ciValue.includes(",")) {
      const parts = ciValue.split(",");
      const lower = parseFloat(parts[0]);
      const upper = parseFloat(parts[1]);
      if (!isNaN(lower) && !isNaN(upper)) {
        return `[${(lower * 100).toFixed(2)}%, ${(upper * 100).toFixed(2)}%]`;
      }
    } else if (Array.isArray(ciValue) && ciValue.length >= 2) {
      const lower = parseFloat(ciValue[0]);
      const upper = parseFloat(ciValue[1]);
      if (!isNaN(lower) && !isNaN(upper)) {
        return `[${(lower * 100).toFixed(2)}%, ${(upper * 100).toFixed(2)}%]`;
      }
    }
    return ciValue || "N/A";
  };

  // Variant column template with significance indicator
  const variantBodyTemplate = (rowData) => {
    const variantNumber = parseInt(rowData.variant);
    const variantName = isNaN(variantNumber)
      ? rowData.variant
      : variantNumber === 0
      ? "Baseline"
      : `Variant ${variantNumber}`;

    return (
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`font-medium text-gray-900 dark:text-gray-100 ${isMobile ? 'text-xs' : 'text-sm'}`}>
          {isMobile ? (variantNumber === 0 ? "Base" : `V${variantNumber}`) : variantName}
        </span>
        {rowData.is_significant !== undefined && (
          <span
            className={`${isMobile ? 'text-xs px-1 py-0.5' : 'text-xs px-1.5 py-0.5'} rounded-full font-medium inline-block w-fit ${
              rowData.is_significant
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
            }`}
          >
            {isMobile 
              ? (rowData.is_significant ? "✔" : "✖") 
              : (rowData.is_significant ? "✔ Significant" : "✖ Insignificant")
            }
          </span>
        )}
      </div>
    );
  };

  // Difference percentage template
  const diffBodyTemplate = (rowData) => {
    if (rowData.diff === undefined || rowData.diff === null) return "N/A";

    const diffValue = parseFloat(rowData.diff);
    if (isNaN(diffValue)) return "N/A";

    const percentage = (diffValue * 100).toFixed(2);
    const colorClass =
      diffValue > 0
        ? "text-green-600 dark:text-green-400"
        : diffValue < 0
        ? "text-red-600 dark:text-red-400"
        : "text-gray-600 dark:text-gray-400";

    return <span className={`font-medium ${colorClass}`}>{percentage}%</span>;
  };

  // P-value template with color coding
  const pValueBodyTemplate = (rowData) => {
    if (rowData.p_value === undefined || rowData.p_value === null) return "N/A";

    const pValue = parseFloat(rowData.p_value);
    if (isNaN(pValue)) return "N/A";

    const colorClass =
      pValue < 0.05 ? "text-green-600 dark:text-green-400 font-semibold" : "text-gray-600 dark:text-gray-400";

    return <span className={colorClass}>{pValue.toFixed(4)}</span>;
  };

  // Responsive column widths
  const getColumnWidths = () => {
    if (isMobile) {
      return {
        variant: "80px",
        treatment_mean: "80px",
        baseline_mean: "80px",
        diff: "60px",
        p_value: "70px",
        ci_95: "80px",
        ci_99: "80px",
      };
    } else if (isTablet) {
      return {
        variant: "120px",
        treatment_mean: "90px",
        baseline_mean: "90px",
        diff: "70px",
        p_value: "80px",
        ci_95: "90px",
        ci_99: "90px",
      };
    } else {
      return {
        variant: "200px",
        treatment_mean: "80px",
        baseline_mean: "80px",
        diff: "80px",
        p_value: "90px",
        ci_95: "100px",
        ci_99: "100px",
      };
    }
  };

  const columnWidths = getColumnWidths();

  // Default columns configuration with responsive headers
  const defaultColumns = [
    {
      field: "variant",
      header: "Variant",
      style: { width: columnWidths.variant },
      body: variantBodyTemplate,
    },
    {
      field: "treatment_mean",
      header: isMobile ? "T.Mean" : "Treatment Mean",
      style: { width: columnWidths.treatment_mean },
      sortable: true,
    },
    {
      field: "baseline_mean",
      header: isMobile ? "B.Mean" : "Baseline Mean",
      style: { width: columnWidths.baseline_mean },
      sortable: true,
    },
    {
      field: "diff",
      header: "Diff",
      sortable: true,
      style: { width: columnWidths.diff },
      body: diffBodyTemplate,
    },
    {
      field: "p_value",
      header: isMobile ? "P-Val" : "P Value",
      style: { width: columnWidths.p_value },
      sortable: true,
      body: pValueBodyTemplate,
    },
    {
      field: "ci_95_pct",
      header: "CI 95%",
      style: { width: columnWidths.ci_95 },
      body: (rowData) => formatCI(rowData.ci_95_pct),
    },
    {
      field: "ci_99_pct",
      header: "CI 99%",
      style: { width: columnWidths.ci_99 },
      body: (rowData) => formatCI(rowData.ci_99_pct),
    },
  ];

  // Use custom columns if provided, otherwise use default
  const columnsToRender = columns || defaultColumns;

  const tableContent = (
    <DataTable
      value={data}
      loading={loading}
      {...defaultTableProps}
      className={`${defaultTableProps.className} ${className}`}
    >
      {columnsToRender.map((col, index) => (
        <Column
          key={col.field || index}
          field={col.field}
          header={col.header}
          sortable={col.sortable}
          style={col.style}
          body={col.body}
          {...col.columnProps}
        />
      ))}
    </DataTable>
  );

  if (!showCard) {
    return tableContent;
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200 ${isMobile ? 'p-2' : 'p-4'}`}>
      <div className={`flex items-center ${isMobile ? 'gap-2 mb-2' : 'gap-3 mb-4'}`}>
        <div className={`w-1 ${isMobile ? 'h-4' : 'h-5'} ${titleColor} rounded-full`}></div>
        <h5 className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-700 dark:text-gray-200`}>
          {title}
        </h5>
      </div>
      {tableContent}
    </div>
  );
};

export default VariantsStatTable;
