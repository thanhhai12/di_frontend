import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useState, useEffect } from "react";

function VariantsStatTable({ pValueData, loading = false }) {
  const [screenSize, setScreenSize] = useState("lg");

  // Responsive breakpoint detection
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setScreenSize("sm");
      } else if (width < 768) {
        setScreenSize("md");
      } else if (width < 1024) {
        setScreenSize("lg");
      } else {
        setScreenSize("xl");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const formattedRawChartData = (pValueData || [])
    .filter((item) => item && typeof item === "object") // Filter out invalid items
    .map((item) => {
      try {
        return {
          variant: item.variant,
          treatment_mean: item.treatment_mean?.toFixed(4),
          baseline_mean: item.baseline_mean?.toFixed(4),
          diff: `${(item.diff * 100)?.toFixed(2)}%`,
          diff_raw: item.diff, // Keep raw value for color comparison
          t_stat: item.t_stat?.toFixed(4),
          p_value: item.p_value?.toFixed(4),
          ci_95_pct: [`${(item.ci_95_pct[0] * 100)?.toFixed(2)}%`, `${(item.ci_95_pct[1] * 100)?.toFixed(2)}%`],
          ci_99_pct: [`${(item.ci_99_pct[0] * 100)?.toFixed(2)}%`, `${(item.ci_99_pct[1] * 100)?.toFixed(2)}%`],
          is_significant: item.is_significant,
        };
      } catch (error) {
        return {
          variant: item.variant || "Unknown",
          treatment_mean: "N/A",
          baseline_mean: "N/A",
          diff: "N/A",
          diff_raw: 0,
          t_stat: "N/A",
          p_value: "N/A",
          ci_95_pct: ["N/A", "N/A"],
          ci_99_pct: ["N/A", "N/A"],
          is_significant: false,
        };
      }
    });

  // Determine which columns to show based on screen size
  const shouldShowColumn = (columnName) => {
    const columnVisibility = {
      variant: { sm: true, md: true, lg: true, xl: true },
      treatment_mean: { sm: false, md: true, lg: true, xl: true },
      baseline_mean: { sm: false, md: true, lg: true, xl: true },
      diff: { sm: true, md: true, lg: true, xl: true },
      t_stat: { sm: false, md: false, lg: true, xl: true },
      p_value: { sm: true, md: true, lg: true, xl: true },
      ci_95_pct: { sm: false, md: true, lg: true, xl: true },
      ci_99_pct: { sm: false, md: false, lg: true, xl: true },
      is_significant: { sm: true, md: true, lg: true, xl: true },
    };
    return columnVisibility[columnName]?.[screenSize] ?? true;
  };

  // Mobile card view for small screens
  if (screenSize === "sm") {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
        <div className="flex items-center gap-2 mb-4">
          <i className="pi pi-table text-purple-600 dark:text-purple-400" />
          <h3 className="font-semibold text-gray-700 dark:text-gray-200 text-base">Inference Statistics</h3>
        </div>
        
        <div className="w-full space-y-3">
          {formattedRawChartData.map((item, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{item.variant}</h3>
                <div
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                    item.is_significant
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                  }`}
                >
                  <i className={`pi ${item.is_significant ? "pi-check" : "pi-times"} text-xs`}></i>
                  {item.is_significant ? "Significant" : "INSIGNIFICANT"}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Diff:</span>
                  <span 
                    className={`ml-1 font-medium ${
                      item.diff_raw < 0 
                        ? "text-red-600 dark:text-red-400" 
                        : "text-green-600 dark:text-green-400"
                    }`}
                  >
                    {item.diff}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">P Value:</span>
                  <span className="ml-1 font-medium text-gray-900 dark:text-gray-100">{item.p_value}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
      <div className="flex items-center gap-2 mb-4">
        <i className="pi pi-table text-purple-600 dark:text-purple-400" />
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 text-base">Inference Statistics</h3>
      </div>
      
      <div className="w-full overflow-x-auto relative">
        <DataTable
          value={formattedRawChartData}
          size="small"
          className="w-full min-w-full"
          scrollable
          scrollHeight="400px"
          showGridlines={false}
          rowHover
          paginator={false}
          rowClassName={() => "hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"}
        >
        {shouldShowColumn("variant") && (
          <Column
            field="variant"
            header="Variant"
            sortable
            style={{ minWidth: screenSize === "md" ? "100px" : "80px" }}
            body={(rowData) => (
              <div className="font-medium text-gray-900 dark:text-gray-100 text-sm">{rowData.variant}</div>
            )}
          />
        )}

        {shouldShowColumn("treatment_mean") && (
          <Column
            field="treatment_mean"
            header="Treatment Mean"
            sortable
            style={{ minWidth: "120px" }}
            body={(rowData) => <div className="text-sm text-gray-700 dark:text-gray-300">{rowData.treatment_mean}</div>}
          />
        )}

        {shouldShowColumn("baseline_mean") && (
          <Column
            field="baseline_mean"
            header="Baseline Mean"
            sortable
            style={{ minWidth: "120px" }}
            body={(rowData) => <div className="text-sm text-gray-700 dark:text-gray-300">{rowData.baseline_mean}</div>}
          />
        )}

        {shouldShowColumn("diff") && (
          <Column
            field="diff"
            header="Diff (%)"
            sortable
            style={{ minWidth: "100px" }}
            body={(rowData) => (
              <div 
                className={`text-sm font-medium ${
                  rowData.diff_raw < 0 
                    ? "text-red-600 dark:text-red-400" 
                    : "text-green-600 dark:text-green-400"
                }`}
              >
                {rowData.diff}
              </div>
            )}
          />
        )}

        {shouldShowColumn("t_stat") && (
          <Column
            field="t_stat"
            header="T Stat"
            sortable
            style={{ minWidth: "100px" }}
            body={(rowData) => <div className="text-sm text-gray-700 dark:text-gray-300">{rowData.t_stat}</div>}
          />
        )}

        {shouldShowColumn("p_value") && (
          <Column
            field="p_value"
            header="P Value"
            sortable
            style={{ minWidth: "100px" }}
            body={(rowData) => (
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{rowData.p_value}</div>
            )}
          />
        )}

        {shouldShowColumn("ci_95_pct") && (
          <Column
            field="ci_95_pct"
            header="CI 95%"
            style={{ minWidth: "120px" }}
            body={(rowData) => (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                [{rowData.ci_95_pct[0]}, {rowData.ci_95_pct[1]}]
              </div>
            )}
          />
        )}

        {shouldShowColumn("ci_99_pct") && (
          <Column
            field="ci_99_pct"
            header="CI 99%"
            style={{ minWidth: "120px" }}
            body={(rowData) => (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                [{rowData.ci_99_pct[0]}, {rowData.ci_99_pct[1]}]
              </div>
            )}
          />
        )}

        {shouldShowColumn("is_significant") && (
          <Column
            field="is_significant"
            header="Significant"
            sortable
            style={{ minWidth: "100px" }}
            body={(rowData) => (
              <div
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                  rowData.is_significant
                    ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                    : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                }`}
              >
                <i className={`pi ${rowData.is_significant ? "pi-check" : "pi-times"} text-xs`}></i>
                {rowData.is_significant ? "Significant" : "INSIGNIFICANT"}
              </div>
            )}
          />
        )}
      </DataTable>
      </div>
    </div>
  );
}

export default VariantsStatTable;
