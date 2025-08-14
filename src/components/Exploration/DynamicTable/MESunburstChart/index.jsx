import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useEffect, useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';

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
    // Dynamically group by ring1 > ring2 > ring3
    const ring1Map = new Map();
    for (const item of chartData2) {
      const r1 = item[ring1] ?? "Unknown";
      const r2 = item[ring2] ?? "Unknown";
      const r3 = item[ring3] ?? "Unknown";
      if (!ring1Map.has(r1)) ring1Map.set(r1, new Map());
      const ring2Map = ring1Map.get(r1);
      if (!ring2Map.has(r2)) ring2Map.set(r2, []);
      ring2Map.get(r2).push({ name: r3, installs: item[cellColumn] || 0 });
    }

    // Build ECharts sunburst data
    const sunburstData = [];
    ring1Map.forEach((ring2Map, r1Name) => {
      const r1Node = { name: r1Name, children: [], value: 0 };
      ring2Map.forEach((ring3Arr, r2Name) => {
        // Sort ring3 by installs desc, top 10 + 'Others'
        ring3Arr.sort((a, b) => b[cellColumn] - a[cellColumn]);
        const topRing3 = ring3Arr.slice(0, 10);
        const otherRing3 = ring3Arr.length > 10 ? ring3Arr.slice(10) : [];
        const r2Node = { name: r2Name, children: [], value: 0 };
        let r2Total = 0;
        topRing3.forEach(({ name, installs }) => {
          if (ring3) {
            r2Node.children.push({ name, value: installs });
          }
          r2Total += installs;
        });
        if (otherRing3.length > 0) {
          const othersInstalls = otherRing3.reduce((sum, c) => sum + c[cellColumn] || 0, 0);
          if (ring3) {
            r2Node.children.push({ name: 'Others', value: othersInstalls });
          }
          r2Total += othersInstalls;
        }
        r2Node.value = r2Total;
        if (ring2) {
          r1Node.children.push(r2Node);
        }
        r1Node.value += r2Total;

      });
      sunburstData.push(r1Node);
    });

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
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { 
          color: '#374151', 
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif', 
          fontSize: 14 
        },
        padding: [12, 16],
        extraCssText: 'box-shadow: 0 10px 25px rgba(0,0,0,0.1); border-radius: 8px; backdrop-filter: blur(10px);',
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
          const valStr = data.value != null ? Number(data.value).toLocaleString() : '0';
          
          // Find the corresponding table data for additional values
          let additionalValues = '';
          if (tableData && tableData.length > 0) {
            // Try to find matching row based on the path
            const pathNames = treePathInfo.map(x => x.name).filter(Boolean);
            const matchingRow = tableData.find(row => {
              return pathNames.every((name, index) => {
                const rings = [ring1, ring2, ring3].filter(Boolean);
                return rings[index] && row[rings[index]] === name;
              });
            });
            
            if (matchingRow) {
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

              const calculationRelations = getCalculationRelations(matchingRow.calculation_method);
              
              // Add related values based on current cellColumn
              const relatedFields = calculationRelations[cellColumn] || [];
              if (relatedFields.length > 0) {
                additionalValues += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(0,0,0,0.08);">`;
                relatedFields.forEach(field => {
                  if (matchingRow[field] !== undefined && matchingRow[field] !== null) {
                    const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    const value = typeof matchingRow[field] === 'number' ? matchingRow[field].toLocaleString() : matchingRow[field];
                    additionalValues += `
                      <div style="padding: 3px 0; color: #6b7280; font-size: 13px; display: flex; justify-content: space-between;">
                        <span style="opacity: 0.8;">• ${formattedField}:</span>
                        <span style="font-weight: 500; color: #374151;">${value}</span>
                      </div>`;
                  }
                });
                additionalValues += `</div>`;
              }
            }
          }
          
          return `<div style="min-width:200px;max-width:320px;line-height:1.4;font-size:14px;">
            <div style="color:#6b7280;margin-bottom:6px;font-size:13px;opacity:0.8;">${path}</div>
            <div style="color:#1f2937;font-weight:600;margin-bottom:4px;font-size:15px;">${cellColumn}: ${valStr}</div>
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
          style={{ width: '100%', height: 430 }}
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