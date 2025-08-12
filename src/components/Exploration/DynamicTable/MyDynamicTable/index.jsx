import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useEffect, useMemo, useState } from 'react';
import './my-dynamic-table.css'
import MyMultipleSelector from '../../../Common/MyMultipleSelector';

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
      .map(col => ({ label: col, value: col }))
      .concat([{ label: "No Pivot", value: "NO_PIVOT" }]);
  }, [tableData, groupedColumns]);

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
      const cvrCol = <Column key={col} field={col} header={col} sortable
        style={{ width: '200px' }}
        body={(rowData) => {
          return (
            <div className={`flex  items-center h-[${virtualScrollRowHeight}px]`}>
              <div className='px-4 py-2 rounded-xl flex text-center'>
                {(rowData[col] * 100).toFixed(2)}%
              </div>
            </div>
          )
        }}
      />
      const avgCol = <Column key={col} field={col} header={col} sortable
        style={{ width: '200px' }}
        body={(rowData) => {
          const val = rowData[col] || 0
          return (
            <div className={`flex  items-center h-[${virtualScrollRowHeight}px]`}>
              <div className='px-4 py-2 rounded-xl flex text-center'>
                {val < 1 ? val.toFixed(4) : val.toFixed(2)}
              </div>
            </div>
          )
        }}
      />
      if (calculationList.includes(col)) {
        if (cellColumn == "cvr") {
          return cvrCol
        }
        if (cellColumn == "avg_rate") {
          return avgCol
        }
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

      if (cellColumn == "cvr") {
        return cvrCol
      }
      if (cellColumn == "avg_rate") {
        return avgCol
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
    <div className='flex flex-col gap-4'>
      <div className='flex items-center gap-4'>
        <div>
          Pivot
        </div>
        <div className='w-[200px]'>
          <MyMultipleSelector
            options={pivotOptions}
            value={pivotColumn}
            onChange={setPivotColumn}
            showSearch={false}
          />
        </div>
      </div>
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

    </div>
  )
}

export default MyDynamicTable;