import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useState, useEffect } from "react";
import { Tooltip } from "primereact/tooltip";
import InsetSpinner from "@/components/InsetSpinner";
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
 * @param {Array} props.displayColumns - Array of column field names to display (optional, shows all by default)
 * @param {string} props.baseLine - Baseline variant identifier (default: "0")
 * @param {string} props.value_suffix - Suffix to append to treatment_mean, baseline_mean, and metric_value (e.g., "%", "$")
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
  displayColumns = null,
  baseLine = "0",
  value_suffix = "",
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
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Default table props with responsive adjustments
  const defaultTableProps = {
    style: {
      fontSize: isMobile ? "10px" : isTablet ? "11px" : "12px",
    },
    className: `p-datatable-sm sticky-header border-0 variants-stat-table ${isMobile ? "mobile-layout" : ""} ${
      isTablet ? "tablet-layout" : ""
    }`,
    scrollable: true,
    scrollHeight,
    sortMode: "multiple",
    removableSort: true,
    rows: data?.length || 0,
    paginator: false,
    ...tableProps,
  };

  // Format confidence interval values
  const formatCI = (ciValue, rowData) => {
    // Show '-' for baseline variant
    const isBaseline = rowData?.variant === baseLine || rowData?.variant === parseInt(baseLine);
    if (isBaseline) return "-";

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
    const isBaseline = rowData.variant === baseLine || rowData.variant === parseInt(baseLine);
    const variantName = isNaN(variantNumber) ? rowData.variant : isBaseline ? "Baseline" : `Variant ${variantNumber}`;

    return (
      <div className="flex items-center gap-3 flex-wrap">
        <span className={`font-medium text-gray-900 dark:text-gray-100 ${isMobile ? "text-xs" : "text-sm"}`}>
          {isMobile ? (isBaseline ? "Base" : `V${variantNumber}`) : variantName}
        </span>
        {rowData.is_significant !== undefined && (
          <span
            className={`${
              isMobile ? "text-xs px-1 py-0.5" : "text-xs px-2 py-0.5"
            } rounded-full font-medium inline-block w-fit ${
              rowData.is_significant
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
            }`}
          >
            {isMobile
              ? rowData.is_significant
                ? "✔"
                : "✖"
              : rowData.is_significant
              ? "✔ Significant"
              : "✖ Insignificant"}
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
    // Show '-' for baseline variant
    const isBaseline = rowData.variant === baseLine || rowData.variant === parseInt(baseLine);
    if (isBaseline) return "-";

    if (rowData.p_value === undefined || rowData.p_value === null) return "-";

    const pValue = parseFloat(rowData.p_value);
    if (isNaN(pValue)) return "-";

    const colorClass =
      pValue < 0.05 ? "text-green-600 dark:text-green-400 font-semibold" : "text-gray-600 dark:text-gray-400";

    return <span className={colorClass}>{pValue.toFixed(4)}</span>;
  };

  // Winner template with trophy icon
  const winnerBodyTemplate = (rowData) => {
    const diffValue = parseFloat(rowData.diff);
    const isSignificant = rowData.is_significant;
    const isBaseline = rowData.variant === baseLine || rowData.variant === parseInt(baseLine);

    // Don't show trophy for baseline
    if (isBaseline) return "-";

    // Check if this variant is a winner (positive diff and significant)
    const isWinner = !isNaN(diffValue) && diffValue > 0 && isSignificant;

    return <div className="flex justify-start">{isWinner ? "Yes" : "No"}</div>;
  };

  // Responsive column widths
  const getColumnWidths = () => {
    if (isMobile) {
      return {
        variant: "120px",
        treatment_mean: "100px",
        diff: "60px",
        p_value: "70px",
        ci_95: "80px",
        ci_99: "80px",
        metric_value: "80px",
        total_installs: "80px",
        winner: "50px",
      };
    } else if (isTablet) {
      return {
        variant: "160px",
        treatment_mean: "110px",
        diff: "70px",
        p_value: "80px",
        ci_95: "100px",
        ci_99: "100px",
        metric_value: "100px",
        total_installs: "100px",
        winner: "70px",
      };
    } else {
      return {
        variant: "200px",
        treatment_mean: "100px",
        diff: "80px",
        p_value: "80px",
        ci_95: "120px",
        ci_99: "120px",
        metric_value: "120px",
        total_installs: "120px",
        winner: "80px",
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
      field: "total_installs",
      header: isMobile ? "Installs" : "Total Installs",
      style: { width: columnWidths.total_installs },
      sortable: true,
      body: (rowData) => (
        <span className="flex items-center gap-2">
          <i className="pi pi-user" />
          {rowData.total_installs ? Number(rowData.total_installs).toLocaleString() : "N/A"}
        </span>
      ),
    },
    {
      field: "winner",
      header: (
        <span 
          data-pr-tooltip="A variant is considered a winner if it has a GREATEST positive difference vs baseline AND is statistically significant"
          data-pr-position="top"
          data-pr-at="center top-2"
          className="cursor-help"
        >
          Is Winner?
        </span>
      ),
      style: { width: columnWidths.winner },
      body: winnerBodyTemplate,
    },
    {
      field: "treatment_mean",
      header: (
        <span 
          data-pr-tooltip="Average metric value for this variant"
          data-pr-position="top"
          data-pr-at="center top-2"
          className="cursor-help"
        >
          Mean
        </span>
      ),
      style: { width: columnWidths.treatment_mean },
      sortable: true,
      body: (rowData) => {
        const value = rowData.treatment_mean ? Number(rowData.treatment_mean).toFixed(3) : "N/A";
        return value === "N/A" ? value : `${value}${value_suffix}`;
      },
    },
    {
      field: "metric_value",
      header: isMobile ? "M.Value" : "Metric Value",
      style: { width: columnWidths.metric_value },
      sortable: true,
      body: (rowData) => {
        const value = rowData.metric_value ? Number(rowData.metric_value).toLocaleString() : "N/A";
        return value === "N/A" ? value : `${value}${value_suffix}`;
      },
    },
    {
      field: "diff",
      header: (
        <span 
          data-pr-tooltip="Percentage difference compared to baseline variant"
          data-pr-position="top"
          data-pr-at="center top-2"
          className="cursor-help"
        >
          Diff
        </span>
      ),
      sortable: true,
      style: { width: columnWidths.diff },
      body: diffBodyTemplate,
    },
    {
      field: "p_value",
      header: (
        <span 
          data-pr-tooltip="P-value indicates statistical significance. Values < 0.05 are considered significant"
          data-pr-position="top"
          data-pr-at="center top-2"
          className="cursor-help"
        >
          {isMobile ? "P-Val" : "P-Value"}
        </span>
      ),
      style: { width: columnWidths.p_value },
      sortable: true,
      body: pValueBodyTemplate,
    },
    {
      field: "ci_95_pct",
      header: (
        <span 
          data-pr-tooltip="Range where the true difference likely falls with 95% confidence"
          data-pr-position="top"
          data-pr-at="center top-2"
          className="cursor-help"
        >
          CI 95%
        </span>
      ),
      style: { width: columnWidths.ci_95 },
      body: (rowData) => formatCI(rowData.ci_95_pct, rowData),
    },
    {
      field: "ci_99_pct",
      header: (
        <span 
          data-pr-tooltip="Range where the true difference likely falls with 99% confidence"
          data-pr-position="top"
          data-pr-at="center top-2"
          className="cursor-help"
        >
          CI 99%
        </span>
      ),
      style: { width: columnWidths.ci_99 },
      body: (rowData) => formatCI(rowData.ci_99_pct, rowData),
    },
  ];

  // Filter columns based on displayColumns prop
  const filteredColumns = displayColumns
    ? defaultColumns.filter((col) => displayColumns.includes(col.field))
    : defaultColumns;

  // Use custom columns if provided, otherwise use filtered default columns
  const columnsToRender = columns || filteredColumns;

  const tableContent = (
    <>
      <Tooltip target="[data-pr-tooltip]" />
      <DataTable value={data} {...defaultTableProps} className={`${defaultTableProps.className} ${className}`}>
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
    </>
  );

  if (!showCard) {
    return tableContent;
  }

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200 relative ${
        isMobile ? "p-2" : "p-4"
      }`}
    >
      <InsetSpinner loading={loading} />
      <div className={`flex items-center ${isMobile ? "gap-2 mb-2" : "gap-3 mb-4"}`}>
        <div className={`w-1 ${isMobile ? "h-4" : "h-5"} ${titleColor} rounded-full`}></div>
        <h5 className={`${isMobile ? "text-xs" : "text-sm"} font-semibold text-gray-700 dark:text-gray-200`}>
          {title}
        </h5>
      </div>
      {tableContent}
    </div>
  );
};

export default VariantsStatTable;
