import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useEffect, useMemo, useState, useRef } from 'react';
import './my-dynamic-table.css';
import { createTableTooltipContent, getCalculationDisplayName } from '../shared/tooltipUtils';

const virtualScrollRowHeight = 50
const calculationList = [
  "avg_rate",
  "cvr",
  "ecn_ecd",
  "ecn_ucd",
  "event_count_denominator",
  "event_count_numerator",
  "total_users",
  "ucn_ecd",
  "ucn_ucd",
  "user_count_denominator",
  "user_count_numerator",
]

function MyDynamicTable({ tableData, cellColumn, pivotColumn: initialPivotColumn }) {
  const scrollContainerRef = useRef(null);

  const groupedColumns = useMemo(() => {
    return Object.keys(tableData[0] || {})
  }, [tableData]);

  const [pivotColumn, setPivotColumn] = useState("NO_PIVOT");
  useEffect(() => {
    // Use initial pivot column from props if available, otherwise reset to NO_PIVOT
    setPivotColumn(initialPivotColumn || "NO_PIVOT");
  }, [tableData, initialPivotColumn]);
  useEffect(() => {
    if (!pivotColumn) {
      setPivotColumn("NO_PIVOT");
    }
  }, [pivotColumn]);

  const pivotOptions = useMemo(() => {
    return groupedColumns
      .filter(col => !calculationList.includes(col))
      .map(col => ({ label: col, value: col }));
  }, [tableData, groupedColumns]);

  // Handle pivot selection with double-click to reset
  const handlePivotClick = (optionValue) => {
    if (pivotColumn === optionValue) {
      // Double click - reset to no pivot
      setPivotColumn("NO_PIVOT");
    } else {
      // Single click - set new pivot
      setPivotColumn(optionValue);
    }
  };

  const pivotedTableData = useMemo(() => {
    // Guard against empty or invalid data
    if (!tableData || tableData.length === 0 || !pivotColumn || !cellColumn) {
      return [];
    }
    if (pivotColumn === "NO_PIVOT") {
      return tableData;
    }

    // Dynamically find all columns to group rows by. These are all columns
    // that are neither the pivot column nor the cell value column.
    const rowGroupColumns = Object.keys(tableData[0]).filter(
      key => key !== pivotColumn && !calculationList.includes(key)
    );

    if (rowGroupColumns.length === 0) {
      // If no grouping columns are found, shift all data into a single row.
      const singleRow = tableData.reduce((acc, item) => {
        acc[item[pivotColumn]] = item[cellColumn];
        return acc;
      }, {});
      return [singleRow];
    }

    // 1. Get unique values from the pivot column for the new headers.
    const pivotValues = [...new Set(tableData.map(item => item[pivotColumn]))].sort();

    // 2. Group data by the unique combination of values in `rowGroupColumns`.
    const groupedData = tableData.reduce((acc, item) => {
      // Create a composite key from all grouping columns to uniquely identify a row.
      // e.g., "Mexico|ProductA"
      const groupKey = rowGroupColumns.map(col => item[col]).join('|');

      // If this group doesn't exist yet, create its base object.
      if (!acc[groupKey]) {
        acc[groupKey] = {};
        rowGroupColumns.forEach(col => {
          acc[groupKey][col] = item[col];
        });
      }

      // Add the pivoted value to the group.
      // e.g., acc["Mexico|ProductA"]["2024"] = 1500;
      acc[groupKey][item[pivotColumn]] = item[cellColumn];

      return acc;
    }, {});

    // 3. Convert the grouped object into an array and ensure all rows have all pivot columns.
    const finalData = Object.values(groupedData).map(group => {
      pivotValues.forEach(pivotValue => {
        if (!group.hasOwnProperty(pivotValue)) {
          group[pivotValue] = null; // or 0, or '', depending on desired default
        }
      });
      return group;
    });

    return finalData;

  }, [tableData, cellColumn, pivotColumn]);

  const columns = useMemo(() => {
    const sampleRow = pivotedTableData[0] || {}
    const cols = Object.keys(sampleRow).filter(col =>
      !calculationList.includes(col)
    )
    if (pivotColumn == "NO_PIVOT") {
      cols.push(cellColumn)
    }

    const getTooltipContent = (rowData, column) => {
      return createTableTooltipContent(rowData, column);
    };

    const dynamicColumns = cols.map(col => {
      // Get display name for column headers
      const displayName = calculationList.includes(col) ? getCalculationDisplayName(col) : col;
      
      if (calculationList.includes(col)) {

        if (cellColumn == "cvr") {
          return <Column key={col} field={col} header={displayName} sortable
            style={{ minWidth: '100px', width: '120px' }}
            headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
            body={(rowData) => {
              const value = (rowData[col] * 100).toFixed(2)
              return (
                <div className="py-2 px-2 text-center" title={getTooltipContent(rowData, col)}>
                  <span className="text-blue-600 font-medium text-sm">
                    {value}%
                  </span>
                </div>
              )
            }}
          />
        }
        if (cellColumn == "avg_rate") {
          return <Column key={col} field={col} header={displayName} sortable
            style={{ minWidth: '100px', width: '120px' }}
            headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
            body={(rowData) => {
              const val = rowData[col] || 0
              const formattedVal = val < 1 ? val.toFixed(4) : val.toFixed(2)
              return (
                <div className="py-2 px-2 text-center" title={getTooltipContent(rowData, col)}>
                  <span className="text-blue-600 font-medium text-sm">
                    {formattedVal}
                  </span>
                </div>
              )
            }}
          />
        }
        return <Column key={col} field={col} header={displayName} sortable
          style={{ minWidth: '100px', width: '120px' }}
          headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
          body={(rowData) => {
            return (
              <div className="py-2 px-2 text-center" title={getTooltipContent(rowData, col)}>
                <span className="text-blue-800 font-medium text-sm">
                  {rowData[col]?.toLocaleString?.() || rowData[col]}
                </span>
              </div>
            )
          }}
        />
      }
      
      if (groupedColumns.includes(col)) {
        return <Column key={col} field={col} header={displayName} sortable
          style={{ minWidth: '120px', width: '150px' }}
          headerClassName="text-gray-800 font-semibold border-b border-gray-200 bg-gray-50"
          body={(rowData) => {
            return (
              <div className="py-2 px-2 bg-gray-50 border-r border-gray-100">
                <span className="text-gray-800 font-semibold text-sm truncate block">
                  {rowData[col]}
                </span>
              </div>
            )
          }}
        />
      }

      if (cellColumn == "cvr") {
        return <Column key={col} field={col} header={displayName} sortable
          style={{ minWidth: '100px', width: '120px' }}
          headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
          body={(rowData) => {
            const value = (rowData[col] * 100).toFixed(2)
            return (
              <div className="py-2 px-2 text-center" title={getTooltipContent(rowData, col)}>
                <span className="text-green-600 font-medium text-sm">
                  {value}%
                </span>
              </div>
            )
          }}
        />
      }
      if (cellColumn == "avg_rate") {
        return <Column key={col} field={col} header={displayName} sortable
          style={{ minWidth: '100px', width: '120px' }}
          headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
          body={(rowData) => {
            const val = rowData[col] || 0
            const formattedVal = val < 1 ? val.toFixed(4) : val.toFixed(2)
            return (
              <div className="py-2 px-2 text-center" title={getTooltipContent(rowData, col)}>
                <span className="text-blue-600 font-medium text-sm">
                  {formattedVal}
                </span>
              </div>
            )
          }}
        />
      }

      return <Column key={col} field={col} header={displayName} sortable
        style={{ minWidth: '100px', width: '120px' }}
        headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
        body={(rowData) => {
          const tooltipContent = getTooltipContent(rowData, col);
          
          return (
            <div className="py-2 px-2 text-center" title={tooltipContent}>
              <span className="text-gray-800 text-sm">
                {rowData[col]?.toLocaleString?.() || rowData[col]}
              </span>
            </div>
          )
        }}
      />
    })

    return dynamicColumns
  }, [pivotedTableData, cellColumn, pivotColumn])

  return (
    <div className='space-y-4'>
      {/* Pivot Tabs */}
      <div className='bg-white rounded-lg border border-gray-200 p-4'>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <i className="pi pi-arrows-alt text-gray-600 text-sm"></i>
            <span className="text-sm font-semibold text-gray-700">Pivot by:</span>
          </div>
          
          <div 
            ref={scrollContainerRef}
            className="flex gap-2 overflow-x-auto scrollbar-hide flex-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <style jsx>{`
              .scrollbar-hide::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            {pivotOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handlePivotClick(option.value)}
                className={`
                  flex-shrink-0 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap
                  ${pivotColumn === option.value 
                    ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                    : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }
                `}
                type="button"
                title={pivotColumn === option.value ? "Click again to remove pivot" : `Pivot by ${option.label}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {pivotedTableData.length > 0 ? (
          <>
            {/* Show indicator when displaying aggregated result (single row with only calculation columns) */}
            {pivotedTableData.length === 1 && 
             Object.keys(pivotedTableData[0]).filter(col => !calculationList.includes(col)).length === 0 && (
              <div className="bg-blue-50 border-b border-blue-200 px-4 py-2 text-sm text-blue-700 flex items-center gap-2">
                <i className="pi pi-info-circle"></i>
                <span>Showing aggregated result (no breakdown dimensions selected)</span>
              </div>
            )}
            <div className="overflow-x-auto my-dynamic-table-container">
              <DataTable
                value={pivotedTableData}
                size="small"
                className='my-dynamic-table'
                scrollable
                scrollHeight="500px"
                virtualScrollerOptions={{ itemSize: virtualScrollRowHeight }}
                showGridlines
                stripedRows
                pt={{
                  root: { className: "border-0" },
                  header: { className: "bg-white" },
                  tbody: { className: "text-sm" },
                  bodyRow: { className: "hover:bg-gray-50 transition-colors" },
                  wrapper: { className: "max-w-full" }
                }}
              >
                {columns}
              </DataTable>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <i className="pi pi-chart-bar text-4xl mb-4 block text-gray-300"></i>
            <h3 className="text-lg font-medium text-gray-600 mb-2">No Data Available</h3>
            <p className="text-sm">Configure your filters and apply the configuration to see results.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default MyDynamicTable;
