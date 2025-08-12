import React, { useMemo, useState, useEffect } from "react";
import ReactECharts from "echarts-for-react"; // or your ECharts wrapper
import MyMultipleSelector from "../../../Common/MyMultipleSelector";

function MELineChart({ tableData, cellColumn, calculationList }) {
  const groupedColumns = useMemo(() => {
    return Object.keys(tableData[0] || {})
  }, [tableData]);

  const [xAxis, setXAxis] = useState("");
  useEffect(() => {
    setPivotColumn("NO_PIVOT");
  }, [xAxis]);
  const xAxisOptions = useMemo(() => {
    return groupedColumns
      .filter(col => !calculationList.includes(col))
      .map(col => ({ label: col, value: col }));
  }, [groupedColumns]);

  const [pivotColumn, setPivotColumn] = useState("NO_PIVOT");
  useEffect(() => {
    setPivotColumn("NO_PIVOT");
  }, [tableData]);
  useEffect(() => {
    const col_list = xAxisOptions.map(option => option.value);
    if (col_list.includes("event_date")) {
      setXAxis("event_date");
    } else if (col_list.includes("date_diff")) {
      setXAxis("date_diff");
    } else if (col_list.includes("session")) {
      setXAxis("session");
    } else {
      const rowSample = tableData[0] || {};
      let found = false;
      for (const key of col_list) {
        if (typeof rowSample[key] === "number") {
          setXAxis(key);
          found = true;
          break;
        }
      }
      if (!found) {
        setXAxis(col_list[0]);
      }
    }
  }, [xAxisOptions, tableData]);
  useEffect(() => {
    if (!pivotColumn) {
      setPivotColumn("NO_PIVOT");
    }
  }, [pivotColumn]);

  const pivotOptions = useMemo(() => {
    return groupedColumns
      .filter(col => !calculationList.includes(col)
        && col !== xAxis
      )
      .map(col => ({ label: col, value: col }))
      .concat([{ label: "No Compare", value: "NO_PIVOT" }]);
  }, [tableData, groupedColumns, xAxis]);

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

  // Get x-axis and series keys
  const { xAxisKey, seriesKeys } = useMemo(() => {
    if (!pivotedTableData.length) return { xAxisKey: null, seriesKeys: [] };
    const keys = Object.keys(pivotedTableData[0]);
    // Assume the first key is the x-axis (row group), rest are series
    return { xAxisKey: keys[0], seriesKeys: keys.slice(1) };
  }, [pivotedTableData]);

  // Prepare ECharts option
  const chartOption = useMemo(() => {
    if (!pivotedTableData.length || !xAxis) return {};

    if (pivotColumn === "NO_PIVOT") {
      console.log("pivotedTableData");
      console.log(pivotedTableData);
      console.log("cellColumn");
      console.log(cellColumn);
      // Single line: y = cellColumn
      return {
        tooltip: { trigger: "axis" },
        legend: { data: [cellColumn] },
        xAxis: {
          type: "category",
          data: pivotedTableData.map(row => row[xAxis]),
        },
        yAxis: { type: "value" },
        series: [
          {
            name: cellColumn,
            type: "line",
            data: pivotedTableData.map(row => row[cellColumn]),
            connectNulls: true,
            smooth: true,
          }
        ],
      };
    } else {
      // Multiple lines: each pivot value is a line
      const keys = Object.keys(pivotedTableData[0] || {});
      const seriesKeys = keys.filter(k => k !== xAxis && !calculationList.includes(k));
      return {
        tooltip: { trigger: "axis" },
        legend: { data: seriesKeys },
        xAxis: {
          type: "category",
          data: pivotedTableData.map(row => row[xAxis]),
        },
        yAxis: { type: "value" },
        series: seriesKeys.map(key => ({
          name: key,
          type: "line",
          data: pivotedTableData.map(row => row[key]),
          connectNulls: true,
          smooth: true,
        })),
      };
    }
  }, [pivotedTableData, xAxis, cellColumn, pivotColumn]);

  return (
    <div>
      <div className='flex items-center gap-4 mb-4'>
        <div>
          <div>
            x-axis
          </div>
          <div className='w-[200px]'>
            <MyMultipleSelector
              options={xAxisOptions}
              value={xAxis}
              onChange={setXAxis}
              showSearch={false}
            />
          </div>
        </div>
        <div>
          <div>
            Comparison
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
      </div>
      <ReactECharts option={chartOption} style={{ height: 400 }} />
    </div>
  );
}

export default MELineChart;