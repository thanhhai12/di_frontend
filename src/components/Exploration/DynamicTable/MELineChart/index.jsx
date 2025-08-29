import React, { useMemo, useState, useEffect } from "react";
import ReactECharts from "echarts-for-react"; // or your ECharts wrapper
import { standardTooltipStyle, generateAdditionalValues, formatTooltipValue, getCalculationRelations, getCalculationDisplayName } from '../shared/tooltipUtils';

// Utility function to check if a column contains date values
const isDateColumn = (columnName) => {
  const dateKeywords = ['date', 'time', 'created', 'updated', 'first_', 'last_'];
  return dateKeywords.some(keyword => columnName.toLowerCase().includes(keyword));
};

// Utility function to format date values
const formatDateValue = (value) => {
  if (!value) return value;
  
  try {
    const date = new Date(value);
    if (isNaN(date.getTime())) return value;
    
    const options = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  } catch (error) {
    return value;
  }
};

// Utility function to check if a metric should be displayed as percentage
const isPercentageMetric = (metricName) => {
  return ['cvr', 'ucn_ucd'].includes(metricName);
};

// Utility function to format values for chart display
const formatChartValue = (value, metricName) => {
  if (isPercentageMetric(metricName)) {
    return value * 100; // Convert to percentage for chart display
  }
  return value;
};

// Utility function to format values for tooltip display
const formatTooltipValueForMetric = (value, metricName) => {
  if (isPercentageMetric(metricName)) {
    return `${(value * 100).toFixed(2)}%`;
  }
  return value != null ? Number(value).toLocaleString() : '0';
};

// Utility function to group data by selected columns with proper metric calculation
const groupDataBy = (data, groupColumns, calculationList) => {
  if (!data || data.length === 0 || !groupColumns || groupColumns.length === 0) {
    return data;
  }

  const grouped = data.reduce((acc, row) => {
    // Create a key from the group columns
    const key = groupColumns.map(col => row[col]).join('|');
    
    if (!acc[key]) {
      // Initialize the grouped row with the first occurrence
      acc[key] = { ...row, _items: [] };
      // Reset calculation values to 0 for proper aggregation
      calculationList.forEach(calc => {
        if (typeof row[calc] === 'number') {
          acc[key][calc] = 0;
        }
      });
      
      // Initialize supporting metrics for ratio calculations
      acc[key].user_count_numerator = 0;
      acc[key].user_count_denominator = 0;
      acc[key].total_users = 0;
      acc[key].event_count_numerator = 0;
      acc[key].event_count_denominator = 0;
    }
    
    // Store all items for potential complex aggregations
    acc[key]._items.push(row);
    
    // Aggregate supporting metrics first
    ['user_count_numerator', 'user_count_denominator', 'total_users', 
     'event_count_numerator', 'event_count_denominator'].forEach(field => {
      if (typeof row[field] === 'number') {
        acc[key][field] += row[field];
      }
    });
    
    return acc;
  }, {});

  // Convert back to array and calculate derived metrics
  return Object.values(grouped).map(({ _items, ...group }) => {
    // Calculate ratio-based metrics after grouping
    if (group.user_count_numerator !== undefined && group.total_users !== undefined && group.total_users > 0) {
      group.cvr = group.user_count_numerator / group.total_users;
    }
    
    if (group.event_count_numerator !== undefined && group.total_users !== undefined && group.total_users > 0) {
      group.avg_rate = group.event_count_numerator / group.total_users;
    }
    
    if (group.event_count_numerator !== undefined && group.event_count_denominator !== undefined && group.event_count_denominator > 0) {
      group.ecn_ecd = group.event_count_numerator / group.event_count_denominator;
    }
    
    if (group.event_count_numerator !== undefined && group.user_count_denominator !== undefined && group.user_count_denominator > 0) {
      group.ecn_ucd = group.event_count_numerator / group.user_count_denominator;
    }
    
    if (group.user_count_numerator !== undefined && group.event_count_denominator !== undefined && group.event_count_denominator > 0) {
      group.ucn_ecd = group.user_count_numerator / group.event_count_denominator;
    }
    
    if (group.user_count_numerator !== undefined && group.user_count_denominator !== undefined && group.user_count_denominator > 0) {
      group.ucn_ucd = group.user_count_numerator / group.user_count_denominator;
    }
    
    return group;
  });
};

function MELineChart({ tableData, cellColumn, calculationList }) {
  const [xAxis, setXAxis] = useState("");
  const [pivotColumn, setPivotColumn] = useState("NO_PIVOT");
  
  // Group data based on selected axes before any other processing
  const processedTableData = useMemo(() => {
    if (!tableData || tableData.length === 0) return [];
    
    // Always group by xAxis if it exists, and add pivotColumn if it's not "NO_PIVOT"
    const groupColumns = [];
    if (xAxis) groupColumns.push(xAxis);
    if (pivotColumn && pivotColumn !== "NO_PIVOT") groupColumns.push(pivotColumn);
    
    // If no grouping columns are selected, return original data
    if (groupColumns.length === 0) return tableData;
    
    // Group data by the selected columns and aggregate calculation values
    return groupDataBy(tableData, groupColumns, calculationList);
  }, [tableData, xAxis, pivotColumn, calculationList]);

  const groupedColumns = useMemo(() => {
    // Use original tableData to get available columns, not processed data
    return Object.keys(tableData[0] || {});
  }, [tableData]);

  const xAxisOptions = useMemo(() => {
    return groupedColumns
      .filter(col => !calculationList.includes(col))
      .map(col => ({ label: col, value: col }));
  }, [groupedColumns, calculationList]);

  useEffect(() => {
    const col_list = xAxisOptions.map(option => option.value);
    // Only set default xAxis if it's empty or not in the available options
    if (!xAxis || !col_list.includes(xAxis)) {
      if (col_list.includes("event_date")) {
        setXAxis("event_date");
      } else if (col_list.includes("first_date")) {
        setXAxis("first_date");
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
        if (!found && col_list.length > 0) {
          setXAxis(col_list[0]);
        }
      }
    }
  }, [xAxisOptions, tableData, xAxis]);

  useEffect(() => {
    setPivotColumn("NO_PIVOT");
  }, [xAxis]);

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
  }, [processedTableData, groupedColumns, xAxis]);

  const pivotedTableData = useMemo(() => {
    // Guard against empty or invalid data
    if (!processedTableData || processedTableData.length === 0 || !pivotColumn || !cellColumn) {
      return [];
    }
    
    if (pivotColumn === "NO_PIVOT") {
      // When no pivot is selected, ensure data is still properly grouped by xAxis
      if (!xAxis) return processedTableData;
      
      // Group by xAxis only and aggregate calculation values properly
      const grouped = processedTableData.reduce((acc, row) => {
        const key = row[xAxis];
        
        if (!acc[key]) {
          acc[key] = { ...row };
          // Initialize supporting metrics
          acc[key].user_count_numerator = 0;
          acc[key].user_count_denominator = 0;
          acc[key].total_users = 0;
          acc[key].event_count_numerator = 0;
          acc[key].event_count_denominator = 0;
        }
        
        // Aggregate supporting metrics
        ['user_count_numerator', 'user_count_denominator', 'total_users', 
         'event_count_numerator', 'event_count_denominator'].forEach(field => {
          if (typeof row[field] === 'number') {
            acc[key][field] += row[field];
          }
        });
        
        return acc;
      }, {});
      
      // Calculate derived metrics after grouping
      Object.values(grouped).forEach(group => {
        // Calculate ratio-based metrics after grouping
        if (group.user_count_numerator !== undefined && group.total_users !== undefined && group.total_users > 0) {
          group.cvr = group.user_count_numerator / group.total_users;
          console.log(`CVR calculation: ${group.user_count_numerator} / ${group.total_users} = ${group.cvr}`);
        }
        
        if (group.event_count_numerator !== undefined && group.total_users !== undefined && group.total_users > 0) {
          group.avg_rate = group.event_count_numerator / group.total_users;
        }
        
        if (group.event_count_numerator !== undefined && group.event_count_denominator !== undefined && group.event_count_denominator > 0) {
          group.ecn_ecd = group.event_count_numerator / group.event_count_denominator;
        }
        
        if (group.event_count_numerator !== undefined && group.user_count_denominator !== undefined && group.user_count_denominator > 0) {
          group.ecn_ucd = group.event_count_numerator / group.user_count_denominator;
        }
        
        if (group.user_count_numerator !== undefined && group.event_count_denominator !== undefined && group.event_count_denominator > 0) {
          group.ucn_ecd = group.user_count_numerator / group.event_count_denominator;
        }
        
        if (group.user_count_numerator !== undefined && group.user_count_denominator !== undefined && group.user_count_denominator > 0) {
          group.ucn_ucd = group.user_count_numerator / group.user_count_denominator;
        }
      });
      
      // Sort data by x-axis for consistent chart display
      const sortedData = Object.values(grouped).sort((a, b) => {
        const aVal = a[xAxis];
        const bVal = b[xAxis];
        
        // Handle date sorting
        if (isDateColumn(xAxis)) {
          return new Date(aVal) - new Date(bVal);
        }
        
        // Handle numeric sorting
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return aVal - bVal;
        }
        
        // Handle string sorting
        return String(aVal).localeCompare(String(bVal));
      });
        
      return sortedData;
    }

    // Dynamically find all columns to group rows by. These are all columns
    // that are neither the pivot column nor calculation columns.
    const rowGroupColumns = Object.keys(processedTableData[0]).filter(
      key => key !== pivotColumn && !calculationList.includes(key)
    );

    if (rowGroupColumns.length === 0) {
      // If no grouping columns are found, aggregate all data into a single row.
      const singleRow = {};
      
      // Get unique pivot values
      const pivotValues = [...new Set(processedTableData.map(item => item[pivotColumn]))].sort();
      
      // Aggregate data for each pivot value with proper metric calculation
      pivotValues.forEach(pivotValue => {
        const rowsForPivot = processedTableData.filter(item => item[pivotColumn] === pivotValue);
        
        // Aggregate supporting metrics
        let numerator = 0, denominator = 0, events = 0, eventDenom = 0, userDenom = 0;
        rowsForPivot.forEach(row => {
          numerator += row.user_count_numerator || 0;
          denominator += row.total_users || 0;
          events += row.event_count_numerator || 0;
          eventDenom += row.event_count_denominator || 0;
          userDenom += row.user_count_denominator || 0;
        });
        
        // Calculate metric based on cellColumn type
        if (cellColumn === 'cvr' && denominator > 0) {
          singleRow[pivotValue] = numerator / denominator;
        } else if (cellColumn === 'avg_rate' && denominator > 0) {
          singleRow[pivotValue] = events / denominator;
        } else if (cellColumn === 'ecn_ecd' && eventDenom > 0) {
          singleRow[pivotValue] = events / eventDenom;
        } else if (cellColumn === 'ecn_ucd' && userDenom > 0) {
          singleRow[pivotValue] = events / userDenom;
        } else if (cellColumn === 'ucn_ecd' && eventDenom > 0) {
          singleRow[pivotValue] = numerator / eventDenom;
        } else if (cellColumn === 'ucn_ucd' && userDenom > 0) {
          singleRow[pivotValue] = numerator / userDenom;
        } else {
          // For other metrics, sum directly
          singleRow[pivotValue] = rowsForPivot.reduce((sum, row) => sum + (row[cellColumn] || 0), 0);
        }
      });
      
      return [singleRow];
    }

    // 1. Get unique values from the pivot column for the new headers.
    const pivotValues = [...new Set(processedTableData.map(item => item[pivotColumn]))].sort();

    // 2. Group data by the unique combination of values in `rowGroupColumns`.
    const groupedData = processedTableData.reduce((acc, item) => {
      // Create a composite key from all grouping columns to uniquely identify a row.
      const groupKey = rowGroupColumns.map(col => item[col]).join('|');

      // If this group doesn't exist yet, create its base object.
      if (!acc[groupKey]) {
        acc[groupKey] = {};
        rowGroupColumns.forEach(col => {
          acc[groupKey][col] = item[col];
        });
        // Initialize supporting metrics for each pivot value
        pivotValues.forEach(pivotValue => {
          acc[groupKey][`${pivotValue}_user_count_numerator`] = 0;
          acc[groupKey][`${pivotValue}_user_count_denominator`] = 0;
          acc[groupKey][`${pivotValue}_total_users`] = 0;
          acc[groupKey][`${pivotValue}_event_count_numerator`] = 0;
          acc[groupKey][`${pivotValue}_event_count_denominator`] = 0;
        });
      }

      // Aggregate supporting metrics for this pivot value
      const pivotValue = item[pivotColumn];
      ['user_count_numerator', 'user_count_denominator', 'total_users', 
       'event_count_numerator', 'event_count_denominator'].forEach(field => {
        if (typeof item[field] === 'number') {
          acc[groupKey][`${pivotValue}_${field}`] += item[field];
        }
      });

      return acc;
    }, {});

    // 3. Convert the grouped object into an array and calculate metrics for each pivot value.
    const finalData = Object.values(groupedData).map(group => {
      pivotValues.forEach(pivotValue => {
        const numerator = group[`${pivotValue}_user_count_numerator`] || 0;
        const denominator = group[`${pivotValue}_total_users`] || 0;
        
        // Calculate conversion rate for this pivot value
        if (cellColumn === 'cvr' && denominator > 0) {
          group[pivotValue] = numerator / denominator;
        } else if (cellColumn === 'avg_rate' && denominator > 0) {
          const events = group[`${pivotValue}_event_count_numerator`] || 0;
          group[pivotValue] = events / denominator;
        } else if (cellColumn === 'ecn_ecd') {
          const events = group[`${pivotValue}_event_count_numerator`] || 0;
          const eventDenom = group[`${pivotValue}_event_count_denominator`] || 0;
          group[pivotValue] = eventDenom > 0 ? events / eventDenom : 0;
        } else if (cellColumn === 'ecn_ucd') {
          const events = group[`${pivotValue}_event_count_numerator`] || 0;
          const userDenom = group[`${pivotValue}_user_count_denominator`] || 0;
          group[pivotValue] = userDenom > 0 ? events / userDenom : 0;
        } else if (cellColumn === 'ucn_ecd') {
          const eventDenom = group[`${pivotValue}_event_count_denominator`] || 0;
          group[pivotValue] = eventDenom > 0 ? numerator / eventDenom : 0;
        } else if (cellColumn === 'ucn_ucd') {
          const userDenom = group[`${pivotValue}_user_count_denominator`] || 0;
          group[pivotValue] = userDenom > 0 ? numerator / userDenom : 0;
        } else {
          // For other metrics, use the direct field value
          group[pivotValue] = group[`${pivotValue}_${cellColumn}`] || 0;
        }
        
        // Clean up temporary fields
        ['user_count_numerator', 'user_count_denominator', 'total_users', 
         'event_count_numerator', 'event_count_denominator'].forEach(field => {
          delete group[`${pivotValue}_${field}`];
        });
      });
      
      return group;
    });

    // Sort final data by the first row group column (usually x-axis)
    const sortColumn = rowGroupColumns[0];
    if (sortColumn) {
      finalData.sort((a, b) => {
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        
        // Handle date sorting
        if (isDateColumn(sortColumn)) {
          return new Date(aVal) - new Date(bVal);
        }
        
        // Handle numeric sorting
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return aVal - bVal;
        }
        
        // Handle string sorting
        return String(aVal).localeCompare(String(bVal));
      });
    }

    return finalData;

  }, [processedTableData, cellColumn, pivotColumn, xAxis, calculationList]);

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
      console.log("=== NO_PIVOT Mode Debug ===");
      console.log("Original tableData:", tableData?.slice(0, 3));
      console.log("processedTableData:", processedTableData?.slice(0, 3));
      console.log("xAxis:", xAxis, "cellColumn:", cellColumn);
      console.log("calculationList:", calculationList);
      console.log("pivotedTableData result:", pivotedTableData?.slice(0, 3));
      // Single line: y = cellColumn
      return {
        tooltip: { 
          trigger: "axis",
          ...standardTooltipStyle,
          formatter: function(params) {
            const dataIndex = params[0].dataIndex;
            const rowData = pivotedTableData[dataIndex];
            const additionalValues = generateAdditionalValues(rowData, cellColumn);
            const displayName = getCalculationDisplayName(cellColumn);
            
            // Get original value from rowData, not the formatted chart value
            const originalValue = rowData[cellColumn];
            
            return `<div style="min-width:200px;max-width:320px;line-height:1.4;font-size:14px;">
              <div style="color:#6b7280;margin-bottom:6px;font-size:13px;opacity:0.8;">${params[0].axisValueLabel}</div>
              <div style="margin: 6px 0; padding: 6px 0; display: flex; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${params[0].color}; margin-right: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);"></span>
                  <span style="color: #374151; font-weight: 500;">${displayName}:</span>
                </div>
                <span style="font-weight: 600; color: #1f2937; font-size: 15px;">${formatTooltipValueForMetric(originalValue, cellColumn)}</span>
              </div>
              ${additionalValues}
            </div>`;
          }
        },
        // Không hiển thị legend khi không chọn Compare by
        legend: { show: false },
        xAxis: {
          type: "category",
          data: pivotedTableData.map(row => {
            const value = row[xAxis];
            return isDateColumn(xAxis) ? formatDateValue(value) : value;
          }),
        },
        yAxis: { 
          type: "value",
          axisLabel: {
            formatter: function(value) {
              if (isPercentageMetric(cellColumn)) {
                return `${value.toFixed(1)}%`;
              }
              return value;
            }
          }
        },
        series: [
          {
            name: getCalculationDisplayName(cellColumn),
            type: "line",
            data: pivotedTableData.map(row => formatChartValue(row[cellColumn], cellColumn)),
            connectNulls: true,
            smooth: true,
          }
        ],
      };
    } else {
      console.log("=== PIVOT Mode Debug ===");
      console.log("Original tableData:", tableData?.slice(0, 3));
      console.log("processedTableData:", processedTableData?.slice(0, 3));
      console.log("xAxis:", xAxis, "pivotColumn:", pivotColumn, "cellColumn:", cellColumn);
      console.log("calculationList:", calculationList);
      console.log("pivotedTableData result:", pivotedTableData?.slice(0, 3));
      
      // Multiple lines: each pivot value is a line
      // Lấy đúng các giá trị thực tế của cột pivotColumn làm seriesKeys để legend không bị thừa
      const seriesKeys = [...new Set(processedTableData.map(item => item[pivotColumn]))].sort();
      return {
        tooltip: { 
          trigger: "axis",
          ...standardTooltipStyle,
          formatter: function(params) {
            const dataIndex = params[0].dataIndex;
            const rowData = pivotedTableData[dataIndex];
            
            let tooltipContent = `<div style="min-width:200px;max-width:320px;line-height:1.4;font-size:14px;">
              <div style="color:#6b7280;margin-bottom:6px;font-size:13px;opacity:0.8;">${params[0].axisValueLabel}</div>`;
            
            // Add each series value with enhanced styling
            params.forEach(param => {
              // Get original value from rowData, not the formatted chart value
              const originalValue = rowData[param.seriesName];
              tooltipContent += `
                <div style="margin: 4px 0; padding: 4px 0; display: flex; align-items: center; justify-content: space-between;">
                  <div style="display: flex; align-items: center;">
                    <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);"></span>
                    <span style="color: #374151; font-weight: 500;">${param.seriesName}:</span>
                  </div>
                  <span style="font-weight: 600; color: #1f2937;">${formatTooltipValueForMetric(originalValue, cellColumn)}</span>
                </div>`;
            });
            
            // Add related values using shared utility
            const calculationRelations = getCalculationRelations(rowData.calculation_method);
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
            
            tooltipContent += `</div>`;
            return tooltipContent;
          }
        },
        legend: { data: seriesKeys },
        xAxis: {
          type: "category",
          data: pivotedTableData.map(row => {
            const value = row[xAxis];
            return isDateColumn(xAxis) ? formatDateValue(value) : value;
          }),
        },
        yAxis: { 
          type: "value",
          axisLabel: {
            formatter: function(value) {
              if (isPercentageMetric(cellColumn)) {
                return `${value.toFixed(1)}%`;
              }
              return value;
            }
          }
        },
        series: seriesKeys.map(key => ({
          name: key,
          type: "line",
          data: pivotedTableData.map(row => formatChartValue(row[key], cellColumn)),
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
          option={{
              ...chartOption,
              grid: {
                ...chartOption.grid,
                bottom: 30, // giảm bottom để trục x sát mép dưới hơn
                left: 60, // tăng left để trục y không bị che bởi legend
                right: 30, // tăng right để trục y không bị che bởi legend
              }
            }}
          style={{ width: '100%', height: 480 }}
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