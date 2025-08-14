import React, { useMemo, useState, useEffect } from "react";
import ReactECharts from "echarts-for-react"; // or your ECharts wrapper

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

  // Handle x-axis selection
  const handleXAxisClick = (optionValue) => {
    setXAxis(optionValue);
  };

  // Handle pivot selection with double-click to reset (same logic as table)
  const handlePivotClick = (optionValue) => {
    if (pivotColumn === optionValue) {
      // Double click - reset to no comparison
      setPivotColumn("NO_PIVOT");
    } else {
      // Single click - set new comparison
      setPivotColumn(optionValue);
    }
  };

  const pivotOptions = useMemo(() => {
    return groupedColumns
      .filter(col => !calculationList.includes(col)
        && col !== xAxis
      )
      .map(col => ({ label: col, value: col }));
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
        tooltip: { 
          trigger: "axis",
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#e5e7eb',
          borderWidth: 1,
          textStyle: { 
            color: '#374151',
            fontSize: 14,
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
          },
          padding: [12, 16],
          extraCssText: 'box-shadow: 0 10px 25px rgba(0,0,0,0.1); border-radius: 8px; backdrop-filter: blur(10px);',
          formatter: function(params) {
            const dataIndex = params[0].dataIndex;
            const rowData = pivotedTableData[dataIndex];
            let tooltipContent = `
              <div style="font-weight: 600; margin-bottom: 8px; color: #1f2937; font-size: 15px;">
                ${params[0].axisValueLabel}
              </div>`;
            
            // Add main metric with enhanced styling
            tooltipContent += `
              <div style="margin: 6px 0; padding: 6px 0; display: flex; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${params[0].color}; margin-right: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);"></span>
                  <span style="color: #374151; font-weight: 500;">${cellColumn}:</span>
                </div>
                <span style="font-weight: 600; color: #1f2937; font-size: 15px;">${params[0].value}</span>
              </div>`;
            
            // Define calculation relationships based on calculation method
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

              // If method is conversion or mean, replace event_count_denominator with total_users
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

            const calculationRelations = getCalculationRelations(rowData.calculation_method);
            
            // Add related values based on current cellColumn
            const relatedFields = calculationRelations[cellColumn] || [];
            if (relatedFields.length > 0) {
              tooltipContent += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(0,0,0,0.08);">`;
              relatedFields.forEach(field => {
                if (rowData[field] !== undefined && rowData[field] !== null) {
                  const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                  const value = typeof rowData[field] === 'number' ? rowData[field].toLocaleString() : rowData[field];
                  tooltipContent += `
                    <div style="padding: 3px 0; color: #6b7280; font-size: 13px; display: flex; justify-content: space-between; align-items: center;">
                      <span style="opacity: 0.8;">• ${formattedField}:</span>
                      <span style="font-weight: 500; color: #374151;">${value}</span>
                    </div>`;
                }
              });
              tooltipContent += `</div>`;
            }
            
            return tooltipContent;
          }
        },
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
        tooltip: { 
          trigger: "axis",
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#e5e7eb',
          borderWidth: 1,
          textStyle: { 
            color: '#374151',
            fontSize: 14,
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
          },
          padding: [12, 16],
          extraCssText: 'box-shadow: 0 10px 25px rgba(0,0,0,0.1); border-radius: 8px; backdrop-filter: blur(10px);',
          formatter: function(params) {
            const dataIndex = params[0].dataIndex;
            const rowData = pivotedTableData[dataIndex];
            let tooltipContent = `
              <div style="font-weight: 600; margin-bottom: 8px; color: #1f2937; font-size: 15px;">
                ${params[0].axisValueLabel}
              </div>`;
            
            // Add each series value with enhanced styling
            params.forEach(param => {
              tooltipContent += `
                <div style="margin: 4px 0; padding: 4px 0; display: flex; align-items: center; justify-content: space-between;">
                  <div style="display: flex; align-items: center;">
                    <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);"></span>
                    <span style="color: #374151; font-weight: 500;">${param.seriesName}:</span>
                  </div>
                  <span style="font-weight: 600; color: #1f2937;">${param.value}</span>
                </div>`;
            });
            
            // Define calculation relationships based on calculation method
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

            const calculationRelations = getCalculationRelations(rowData.calculation_method);
            
            // Add related values based on current cellColumn or series names
            const allRelatedFields = new Set();
            
            // Check cellColumn first
            if (calculationRelations[cellColumn]) {
              calculationRelations[cellColumn].forEach(field => allRelatedFields.add(field));
            }
            
            // Check each series name
            params.forEach(param => {
              if (calculationRelations[param.seriesName]) {
                calculationRelations[param.seriesName].forEach(field => allRelatedFields.add(field));
              }
            });
            
            // Display related fields with improved styling
            if (allRelatedFields.size > 0) {
              tooltipContent += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(0,0,0,0.08);">`;
              allRelatedFields.forEach(field => {
                if (rowData[field] !== undefined && rowData[field] !== null) {
                  const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                  const value = typeof rowData[field] === 'number' ? rowData[field].toLocaleString() : rowData[field];
                  tooltipContent += `
                    <div style="padding: 3px 0; color: #6b7280; font-size: 13px; display: flex; justify-content: space-between; align-items: center;">
                      <span style="opacity: 0.8;">• ${formattedField}:</span>
                      <span style="font-weight: 500; color: #374151;">${value}</span>
                    </div>`;
                }
              });
              tooltipContent += `</div>`;
            }
            
            return tooltipContent;
          }
        },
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
    <div className='space-y-4'>
      {/* Controls Container */}
      <div className='bg-white rounded-lg border border-gray-200 p-4'>
        <div className="flex items-center gap-4">
          {/* X-Axis Selection - Left Half */}
          <div className="flex items-center gap-4 flex-1">
            <div className="flex items-center gap-2 flex-shrink-0">
              <i className="pi pi-chart-line text-gray-600 text-sm"></i>
              <span className="text-sm font-semibold text-gray-700">X-Axis:</span>
            </div>
            
            <div className="flex gap-2 overflow-x-auto scrollbar-hide flex-1"
                 style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {xAxisOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleXAxisClick(option.value)}
                  className={`
                    flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    ${xAxis === option.value 
                      ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                      : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                    }
                  `}
                  type="button"
                  title={`Set ${option.label} as X-Axis`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="h-8 w-px bg-gray-300 flex-shrink-0"></div>

          {/* Compare by Selection - Right Half */}
          <div className="flex items-center gap-4 flex-1">
            <div className="flex items-center gap-2 flex-shrink-0">
              <i className="pi pi-sitemap text-gray-600 text-sm"></i>
              <span className="text-sm font-semibold text-gray-700">Compare by:</span>
            </div>
            
            <div className="flex gap-2 overflow-x-auto scrollbar-hide flex-1"
                 style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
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
                  title={pivotColumn === option.value ? "Click again to remove comparison" : `Compare by ${option.label}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <ReactECharts 
          option={chartOption} 
          style={{ width: '100%', height: 400 }}
          notMerge={true}
          lazyUpdate={true}
          theme={undefined}
          opts={{ renderer: 'canvas' }}
        />
      </div>
    </div>
  );
}

export default MELineChart;