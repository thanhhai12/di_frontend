import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useEffect, useMemo, useState, useRef } from 'react';
import './my-dynamic-table.css'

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

function MyDynamicTable({ tableData, cellColumn }) {
  const scrollContainerRef = useRef(null);

  const groupedColumns = useMemo(() => {
    return Object.keys(tableData[0] || {})
  }, [tableData]);

  const [pivotColumn, setPivotColumn] = useState("NO_PIVOT");
  useEffect(() => {
    setPivotColumn("NO_PIVOT");
  }, [tableData]);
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

    // Define calculation relationships for tooltips based on calculation method
    const getCalculationRelations = (calculationMethod) => {
      const baseRelations = {
        'cvr': ['user_count_numerator', 'total_users'],
        'avg_rate': ['event_count_numerator', 'event_count_denominator'], 
        'ecn_ecd': ['event_count_numerator', 'event_count_denominator'],
        'ecn_ucd': ['event_count_numerator', 'user_count_denominator'],
        'ucn_ecd': ['user_count_numerator', 'event_count_denominator'],
        'ucn_ucd': ['user_count_numerator', 'user_count_denominator'],
        'event_count_numerator': ['event_count_denominator'],
        'user_count_numerator': ['user_count_denominator', 'total_users']
      };

      if (calculationMethod === 'conversion' || calculationMethod === 'mean') {
        return {
          ...baseRelations,
          'avg_rate': ['event_count_numerator', 'total_users'],
          'ecn_ecd': ['event_count_numerator', 'total_users'],
          'ucn_ecd': ['user_count_numerator', 'total_users'],
          'event_count_numerator': ['total_users']
        };
      }
      
      return baseRelations;
    };

    const getTooltipContent = (rowData, column) => {
      const calculationRelations = getCalculationRelations(rowData.calculation_method);
      const relatedFields = calculationRelations[column] || [];
      let tooltip = `${column}: ${rowData[column]?.toLocaleString?.() || rowData[column]}`;
      
      relatedFields.forEach(field => {
        if (rowData[field] !== undefined && rowData[field] !== null) {
          const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          const value = typeof rowData[field] === 'number' ? rowData[field].toLocaleString() : rowData[field];
          tooltip += `\n${formattedField}: ${value}`;
        }
      });
      
      return tooltip;
    };

    const dynamicColumns = cols.map(col => {
      
      if (calculationList.includes(col)) {

        if (cellColumn == "cvr") {
          return <Column key={col} field={col} header={col} sortable
            style={{ minWidth: '120px' }}
            headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
            body={(rowData) => {
              const value = (rowData[col] * 100).toFixed(2)
              return (
                <div className="py-2 px-3 text-center" title={getTooltipContent(rowData, col)}>
                  <span className="text-green-600 font-medium">
                    {value}%
                  </span>
                </div>
              )
            }}
          />
        }
        if (cellColumn == "avg_rate") {
          return <Column key={col} field={col} header={col} sortable
            style={{ minWidth: '120px' }}
            headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
            body={(rowData) => {
              const val = rowData[col] || 0
              const formattedVal = val < 1 ? val.toFixed(4) : val.toFixed(2)
              return (
                <div className="py-2 px-3 text-center" title={getTooltipContent(rowData, col)}>
                  <span className="text-blue-600 font-medium">
                    {formattedVal}
                  </span>
                </div>
              )
            }}
          />
        }
        return <Column key={col} field={col} header={col} sortable
          style={{ minWidth: '120px' }}
          headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
          body={(rowData) => {
            return (
              <div className="py-2 px-3 text-center" title={getTooltipContent(rowData, col)}>
                <span className="text-gray-800 font-medium">
                  {rowData[col]?.toLocaleString?.() || rowData[col]}
                </span>
              </div>
            )
          }}
        />
      }
      
      if (groupedColumns.includes(col)) {
        return <Column key={col} field={col} header={col} sortable
          style={{ minWidth: '140px' }}
          headerClassName="text-gray-800 font-semibold border-b border-gray-200 bg-gray-50"
          body={(rowData) => {
            return (
              <div className="py-2 px-3 bg-gray-50 border-r border-gray-100">
                <span className="text-gray-800 font-semibold">
                  {rowData[col]}
                </span>
              </div>
            )
          }}
        />
      }

      if (cellColumn == "cvr") {
        return <Column key={col} field={col} header={col} sortable
          style={{ minWidth: '120px' }}
          headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
          body={(rowData) => {
            const value = (rowData[col] * 100).toFixed(2)
            return (
              <div className="py-2 px-3 text-center" title={getTooltipContent(rowData, col)}>
                <span className="text-green-600 font-medium">
                  {value}%
                </span>
              </div>
            )
          }}
        />
      }
      if (cellColumn == "avg_rate") {
        return <Column key={col} field={col} header={col} sortable
          style={{ minWidth: '120px' }}
          headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
          body={(rowData) => {
            const val = rowData[col] || 0
            const formattedVal = val < 1 ? val.toFixed(4) : val.toFixed(2)
            return (
              <div className="py-2 px-3 text-center" title={getTooltipContent(rowData, col)}>
                <span className="text-blue-600 font-medium">
                  {formattedVal}
                </span>
              </div>
            )
          }}
        />
      }

      return <Column key={col} field={col} header={col} sortable
        style={{ minWidth: '120px' }}
        headerClassName="text-gray-700 font-medium border-b border-gray-200 bg-white"
        body={(rowData) => {
          // Check if this column might be related to a calculation
          const calculationRelations = getCalculationRelations(rowData.calculation_method || 'default');
          const hasRelatedData = calculationRelations[col];
          const tooltipContent = hasRelatedData ? getTooltipContent(rowData, col) : `${col}: ${rowData[col]?.toLocaleString?.() || rowData[col]}`;
          
          return (
            <div className="py-2 px-3 text-center" title={tooltipContent}>
              <span className="text-gray-800">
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
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <i className="pi pi-arrows-alt text-gray-600 text-sm"></i>
            <span className="text-sm font-semibold text-gray-700">Pivot by:</span>
          </div>
          
          <div 
            ref={scrollContainerRef}
            className="flex gap-2 overflow-x-auto scrollbar-hide flex-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {pivotOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handlePivotClick(option.value)}
                className={`
                  flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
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
              bodyRow: { className: "hover:bg-gray-50 transition-colors" }
            }}
          >
            {columns}
          </DataTable>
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