import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useEffect, useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { standardTooltipStyle, generateAdditionalValues, formatTooltipValue, getCalculationDisplayName } from '../shared/tooltipUtils';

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

// Utility function to check if a metric should be displayed as percentage
const isPercentageMetric = (metricName) => {
  return ['cvr', 'ucn_ucd'].includes(metricName);
};

// Utility function to aggregate data by grouping columns and calculate proper metrics
const aggregateDataByGroups = (data, groupColumns, cellColumn) => {
  if (!data || data.length === 0) return [];

  const grouped = data.reduce((acc, row) => {
    // Create a key from the group columns
    const key = groupColumns.map(col => row[col] || "Unknown").join('|');
    
    if (!acc[key]) {
      // Initialize the grouped row
      acc[key] = { ...row };
      // Reset supporting metrics
      acc[key].user_count_numerator = 0;
      acc[key].user_count_denominator = 0;
      acc[key].total_users = 0;
      acc[key].event_count_numerator = 0;
      acc[key].event_count_denominator = 0;
      // Set group column values
      groupColumns.forEach((col, index) => {
        acc[key][col] = row[col] || "Unknown";
      });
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
  return Object.values(grouped).map(group => {
    // Calculate derived metrics after grouping
    if (group.user_count_numerator !== undefined && group.total_users !== undefined && group.total_users > 0) {
      group.cvr = group.user_count_numerator / group.total_users;
      console.log(`Sunburst CVR calculation for ${groupColumns.map(col => group[col]).join('|')}: ${group.user_count_numerator} / ${group.total_users} = ${group.cvr}`);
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

function MESunburstChart({ tableData, cellColumn }) {
  const groupedColumns = useMemo(() => {
    return Object.keys(tableData[0] || {})
  }, [tableData]);


  const ringOptions = useMemo(() => {
    return groupedColumns
      .filter(col => !calculationList.includes(col))
      .map(col => ({ label: col, value: col }))
  }, [tableData, groupedColumns]);

  const [selectedRings, setSelectedRings] = useState([]);

  useEffect(() => {
    // Initialize with first 3 available options
    if (ringOptions.length > 0) {
      setSelectedRings(ringOptions.slice(0, Math.min(3, ringOptions.length)).map(opt => opt.value));
    }
  }, [ringOptions]);

  const ring1 = selectedRings[0] || "";
  const ring2 = selectedRings[1] || "";
  const ring3 = selectedRings[2] || "";

  const handleOptionClick = (optionValue) => {
    setSelectedRings(prev => {
      const currentIndex = prev.indexOf(optionValue);
      
      if (currentIndex !== -1) {
        // Option is already selected, remove it and shift others down
        return prev.filter(ring => ring !== optionValue);
      } else {
        // Option is not selected, add it (max 3 levels)
        if (prev.length < 3) {
          return [...prev, optionValue];
        } else {
          // Replace the last level if already at max
          return [...prev.slice(0, 2), optionValue];
        }
      }
    });
  };


  // ECharts sunburst data transform
  const sunburstOption = useMemo(() => {
    const chartData2 = tableData || [];
    
    // Debug: Check the raw data first
    console.log("Raw tableData for sunburst:", chartData2);
    const filtered2025_08_04 = chartData2.filter(item => item.event_date === '2025-08-04');
    console.log("2025-08-04 data:", filtered2025_08_04);
    console.log("Sum of user_count_numerator for 2025-08-04:", 
      filtered2025_08_04.reduce((sum, item) => sum + (item.user_count_numerator || 0), 0));
    
    // Check for duplicates in raw data
    const uniqueKeys = new Set();
    const duplicates = [];
    chartData2.forEach((item, index) => {
      const key = `${item.event_date}-${item.app_version}`;
      if (uniqueKeys.has(key)) {
        duplicates.push({ index, key, item });
      } else {
        uniqueKeys.add(key);
      }
    });
    
    if (duplicates.length > 0) {
      console.log("🚨 FOUND DUPLICATES in raw data:", duplicates);
    } else {
      console.log("✅ No duplicates found in raw data");
    }
    
    console.log("=== EXPECTED vs ACTUAL DEBUG ===");
    // Calculate what the total SHOULD be for 2025-08-04
    const expected2025_08_04 = chartData2
      .filter(item => item.event_date === '2025-08-04')
      .reduce((sum, item) => sum + (item[cellColumn] || 0), 0);
    console.log(`Expected total for 2025-08-04: ${expected2025_08_04}`);
    
    // Build hierarchy structure directly from raw data, then calculate metrics for each level
    const ring1Map = new Map();
    
    // First pass: collect all unique combinations and build structure
    chartData2.forEach((item, index) => {
      const r1 = item[ring1] ?? "Unknown";
      const r2 = item[ring2] ?? "Unknown";
      const r3 = item[ring3] ?? "Unknown";
      
      console.log(`Processing item ${index}:`, {
        event_date: item.event_date,
        app_version: item.app_version,
        [cellColumn]: item[cellColumn],
        willAddTo: ring3 ? 'level3' : ring2 ? 'level2' : 'level1'
      });
      
      // Initialize level 1
      if (!ring1Map.has(r1)) {
        ring1Map.set(r1, { 
          items: [], 
          children: new Map(),
          name: r1
        });
      }
      
      // Only add item to the deepest level to avoid double counting
      if (ring3) {
        // If we have 3 levels, only add to level 3
        if (!ring1Map.get(r1).children.has(r2)) {
          ring1Map.get(r1).children.set(r2, { 
            items: [], 
            children: new Map(),
            name: r2
          });
        }
        if (!ring1Map.get(r1).children.get(r2).children.has(r3)) {
          ring1Map.get(r1).children.get(r2).children.set(r3, { 
            items: [],
            name: r3
          });
        }
        ring1Map.get(r1).children.get(r2).children.get(r3).items.push(item);
      } else if (ring2) {
        // If we have 2 levels, only add to level 2
        if (!ring1Map.get(r1).children.has(r2)) {
          ring1Map.get(r1).children.set(r2, { 
            items: [], 
            children: new Map(),
            name: r2
          });
        }
        ring1Map.get(r1).children.get(r2).items.push(item);
        console.log(`Added item ${index} to level 2: ${r1} -> ${r2}, now has ${ring1Map.get(r1).children.get(r2).items.length} items`);
      } else {
        // If we have only 1 level, add to level 1
        ring1Map.get(r1).items.push(item);
      }
    });
    
    // Second pass: calculate aggregated metrics for each level (bottom-up)
    const calculateMetricsForItems = (items) => {
      if (!items || items.length === 0) return { value: 0, data: null };
      
      console.log(`Calculating metrics for ${items.length} items:`, items.map(item => ({
        event_date: item.event_date,
        app_version: item.app_version,
        [cellColumn]: item[cellColumn]
      })));
      
      // Aggregate supporting metrics first
      const aggregated = {
        user_count_numerator: 0,
        user_count_denominator: 0,
        total_users: 0,
        event_count_numerator: 0,
        event_count_denominator: 0
        // Don't copy from items[0] here - this was causing the double counting!
      };
      
      // Copy non-numeric properties from first item
      if (items.length > 0) {
        const firstItem = items[0];
        Object.keys(firstItem).forEach(key => {
          if (!['user_count_numerator', 'user_count_denominator', 'total_users', 
                'event_count_numerator', 'event_count_denominator'].includes(key)) {
            aggregated[key] = firstItem[key];
          }
        });
      }
      
      items.forEach(item => {
        ['user_count_numerator', 'user_count_denominator', 'total_users', 
         'event_count_numerator', 'event_count_denominator'].forEach(field => {
          if (typeof item[field] === 'number') {
            aggregated[field] += item[field];
          }
        });
      });
      
      console.log(`Aggregated result: ${aggregated[cellColumn]} (from individual values: ${items.map(i => i[cellColumn]).join(' + ')})`);
      
      // Calculate derived metrics
      if (aggregated.user_count_numerator !== undefined && aggregated.total_users !== undefined && aggregated.total_users > 0) {
        aggregated.cvr = aggregated.user_count_numerator / aggregated.total_users;
      }
      
      if (aggregated.event_count_numerator !== undefined && aggregated.total_users !== undefined && aggregated.total_users > 0) {
        aggregated.avg_rate = aggregated.event_count_numerator / aggregated.total_users;
      }
      
      if (aggregated.event_count_numerator !== undefined && aggregated.event_count_denominator !== undefined && aggregated.event_count_denominator > 0) {
        aggregated.ecn_ecd = aggregated.event_count_numerator / aggregated.event_count_denominator;
      }
      
      if (aggregated.event_count_numerator !== undefined && aggregated.user_count_denominator !== undefined && aggregated.user_count_denominator > 0) {
        aggregated.ecn_ucd = aggregated.event_count_numerator / aggregated.user_count_denominator;
      }
      
      if (aggregated.user_count_numerator !== undefined && aggregated.event_count_denominator !== undefined && aggregated.event_count_denominator > 0) {
        aggregated.ucn_ecd = aggregated.user_count_numerator / aggregated.event_count_denominator;
      }
      
      if (aggregated.user_count_numerator !== undefined && aggregated.user_count_denominator !== undefined && aggregated.user_count_denominator > 0) {
        aggregated.ucn_ucd = aggregated.user_count_numerator / aggregated.user_count_denominator;
      }
      
      return {
        value: aggregated[cellColumn] || 0,
        data: aggregated
      };
    };
    
    console.log("=== Sunburst Debug ===");
    console.log("Selected rings:", { ring1, ring2, ring3 });
    console.log("Cell column:", cellColumn);

    // Build ECharts sunburst data with proper hierarchy
    const sunburstData = [];
    
    ring1Map.forEach((r1Data, r1Name) => {
      const r1Node = { 
        name: r1Name, 
        children: [],
        value: 0
      };
      
      if (ring2 && r1Data.children.size > 0) {
        // Has level 2 children
        r1Data.children.forEach((r2Data, r2Name) => {
          const r2Node = { 
            name: r2Name, 
            children: [],
            value: 0
          };
          
          if (ring3 && r2Data.children.size > 0) {
            // Has level 3 children - calculate from level 3 items
            const sortedR3 = Array.from(r2Data.children.entries())
              .map(([r3Name, r3Data]) => {
                const metrics = calculateMetricsForItems(r3Data.items);
                return {
                  name: r3Name,
                  value: metrics.value,
                  data: metrics.data
                };
              })
              .sort((a, b) => (b.value || 0) - (a.value || 0));
            
            // Top 10 + Others
            const topR3 = sortedR3.slice(0, 10);
            const otherR3 = sortedR3.slice(10);
            
            topR3.forEach(child => {
              r2Node.children.push(child);
              r2Node.value += child.value || 0;
            });
            
            if (otherR3.length > 0) {
              const othersValue = otherR3.reduce((sum, child) => sum + (child.value || 0), 0);
              r2Node.children.push({ 
                name: 'Others', 
                value: othersValue 
              });
              r2Node.value += othersValue;
            }
          } else {
            // No level 3, calculate metrics for level 2 directly
            const metrics = calculateMetricsForItems(r2Data.items);
            r2Node.value = metrics.value;
            r2Node.data = metrics.data;
            console.log(`Level 2 calculation - ${r1Name} -> ${r2Name}: ${metrics.value} from ${r2Data.items.length} items`);
          }
          
          r1Node.children.push(r2Node);
          r1Node.value += r2Node.value;
          console.log(`Added ${r2Node.value} to ${r1Name}, new total: ${r1Node.value}`);
        });
      } else {
        // No level 2 children, calculate metrics for level 1 directly
        const metrics = calculateMetricsForItems(r1Data.items);
        r1Node.value = metrics.value;
        r1Node.data = metrics.data;
      }
      
      sunburstData.push(r1Node);
    });
    
    // Debug final results
    const result2025_08_04 = sunburstData.find(node => node.name === '2025-08-04');
    if (result2025_08_04) {
      console.log(`Actual sunburst total for 2025-08-04: ${result2025_08_04.value}`);
    }

    return {
      series: [
        {
          type: 'sunburst',
          data: sunburstData,
          radius: [0, '100%'],
          sort: null,
          highlightPolicy: 'ancestor',
          levels: [
          ],
          label: {
            show: true,
            formatter: '{b}',
            fontFamily: 'Inter, Arial',
            fontWeight: 400,
            fontSize: 9,
            overflow: 'truncate',
            minAngle: 6,
            align: 'center',
          },
          itemStyle: {
            borderWidth: 1,
            borderColor: '#fff',
          },
          emphasis: {
            focus: 'ancestor',
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0,0,0,0.2)',
            },
          },
        },
      ],
      tooltip: {
        trigger: 'item',
        ...standardTooltipStyle,
        formatter: function (params) {
          const { data, treePathInfo } = params;
          const path = treePathInfo.map(x => x.name).filter(Boolean).join(' → ');
          let percent = '';
          if (treePathInfo.length > 1) {
            const parent = treePathInfo[treePathInfo.length - 2].value;
            if (parent && parent > 0) {
              percent = ` (${((data.value / parent) * 100).toFixed(1)}% of parent)`;
            }
          }
          let percentRoot = '';
          const root = treePathInfo[0]?.value;
          if (root && root > 0) {
            percentRoot = ` (${((data.value / root) * 100).toFixed(1)}% of total)`;
          }
          
          // Format value based on metric type
          let valStr;
          if (isPercentageMetric(cellColumn)) {
            valStr = `${(data.value * 100).toFixed(2)}%`;
          } else {
            valStr = formatTooltipValue(data.value);
          }
          
          // Use aggregated data if available
          let additionalValues = '';
          // Don't show additional values for primary metrics (Event occurrences, Users who triggered event)
          if (cellColumn !== 'event_count_numerator' && cellColumn !== 'user_count_numerator') {
            if (data.data) {
              additionalValues = generateAdditionalValues(data.data, cellColumn);
            } else if (tableData && tableData.length > 0) {
              // Fallback: try to find matching row based on the path
              const pathNames = treePathInfo.map(x => x.name).filter(Boolean);
              const matchingRow = tableData.find(row => {
                return pathNames.every((name, index) => {
                  const rings = [ring1, ring2, ring3].filter(Boolean);
                  return rings[index] && row[rings[index]] === name;
                });
              });
              
              if (matchingRow) {
                additionalValues = generateAdditionalValues(matchingRow, cellColumn);
              }
            }
          }
          const displayName = getCalculationDisplayName(cellColumn);
          
          return `<div style="min-width:200px;max-width:320px;line-height:1.4;font-size:14px;">
            <div style="color:#6b7280;margin-bottom:6px;font-size:13px;opacity:0.8;">${path}</div>
            <div style="color:#1f2937;font-weight:600;margin-bottom:4px;font-size:15px;">${displayName}: ${valStr}</div>
            <div style="color:#6b7280;font-size:12px;margin-bottom:2px;">${percent}${percentRoot ? ' • ' + percentRoot : ''}</div>
            ${additionalValues}
          </div>`;
        },
      },
      color: [
        '#636efa', '#ef553b', '#00cc96', '#ab63fa', '#19d3f3', '#e763fa', '#fecb52', '#ffa15a', '#ff6692', '#b6e880', '#ff97ff', '#fECB52', '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf'
      ],
      backgroundColor: '#fff',
      animation: true,
      animationDuration: 600,
      animationEasing: 'cubicOut',
    };
  }, [tableData, cellColumn, ring1, ring2, ring3]);


  return (
    <div className='space-y-4'>
      {/* Breakdown Controls */}
      <div className='bg-white rounded-lg border border-gray-200 p-4'>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <i className="pi pi-chart-pie text-gray-600 text-sm"></i>
            <span className="text-sm font-semibold text-gray-700">Breakdown by:</span>
          </div>
          
          <div className="flex gap-2 overflow-x-auto scrollbar-hide flex-1"
               style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {ringOptions.map((option) => {
              const isSelected = selectedRings.includes(option.value);
              const ringLevel = selectedRings.indexOf(option.value) + 1;
              
              return (
                <button
                  key={option.value}
                  onClick={() => handleOptionClick(option.value)}
                  className={`
                    flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    ${isSelected 
                      ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                      : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                    }
                  `}
                  type="button"
                  title={isSelected 
                    ? `${option.label} (${ringLevel === 1 ? 'Inner' : ringLevel === 2 ? 'Middle' : 'Outer'}) - Click to remove` 
                    : `Add ${option.label} to breakdown`
                  }
                >
                  {option.label}
                  {/* {isSelected && (
                    <span className='ml-1.5 text-xs opacity-75'>
                      ({ringLevel === 1 ? 'Inner' : ringLevel === 2 ? 'Middle' : 'Outer'})
                    </span>
                  )} */}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sunburst Chart */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <ReactECharts
          option={sunburstOption}
          style={{ width: '100%', height: 450 }}
          notMerge={true}
          lazyUpdate={true}
          theme={undefined}
          opts={{ renderer: 'canvas' }}
        />
      </div>
    </div>
  )
}

export default MESunburstChart;