import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useMemo } from 'react';
import './my-dynamic-table.css'

const virtualScrollRowHeight = 50
const calculationList = ["event_count", "user_count", "total_user_count"]

function MyDynamicTable({ tableData, cellColumn, pivotColumn }) {

  const groupedColumns = useMemo(() => {
    return Object.keys(tableData[0] || {})
  }, [tableData]);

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

    const dynamicColumns = cols.map(col => {
      if (calculationList.includes(col)) {
        return <Column key={col} field={col} header={col} sortable
          // style={{ width: '100px' }}
          body={(rowData) => {
            return (
              <div className={`flex  items-center h-[${virtualScrollRowHeight}px]`}>
                <div className='px-4 py-2 rounded-xl flex'>
                  {rowData[col]}
                </div>
              </div>
            )
          }}
        />
      }
      if (groupedColumns.includes(col)) {
        return <Column key={col} field={col} header={col} sortable
          style={{ width: '200px' }}
          body={(rowData) => {
            return (
              <div className={`border-r border-gray-300 flex  items-center bg-blue-100 h-[${virtualScrollRowHeight}px]`}>
                <div className='px-4 py-2 rounded-xl flex font-bold'>
                  {rowData[col]}
                </div>
              </div>
            )
          }}
        />
      }

      return <Column key={col} field={col} header={col} sortable
        style={{ width: '200px' }}
        body={(rowData) => {
          return (
            <div className={`flex  items-center h-[${virtualScrollRowHeight}px]`}>
              <div className='px-4 py-2 rounded-xl flex text-center'>
                {rowData[col]}
              </div>
            </div>
          )
        }}
      />
    }
    );

    return dynamicColumns
  }, [pivotedTableData, cellColumn, pivotColumn])



  return (
    <DataTable
      value={pivotedTableData}
      size="small"
      className='w-full my-dynamic-table'
      scrollable
      scrollHeight="500px"
      virtualScrollerOptions={{ itemSize: virtualScrollRowHeight }}
      showGridlines
      selectionMode="single"
      stripedRows // Use striped rows instead of gridlines
    >
      {columns}
    </DataTable>
  )
}

export default MyDynamicTable;