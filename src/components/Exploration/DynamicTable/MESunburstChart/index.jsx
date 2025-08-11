import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useEffect, useMemo, useState } from 'react';
import MyMultipleSelector from '../../../Common/MyMultipleSelector';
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

  useEffect(() => {
    setRing1(ringOptions[0]?.value);
    setRing2(ringOptions[1]?.value);
    setRing3(ringOptions[2]?.value);
  }, [tableData, ringOptions]);

  const [ring1, setRing1] = useState("");
  const [ring2, setRing2] = useState("");
  const [ring3, setRing3] = useState("");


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
        backgroundColor: '#fff',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#222', fontFamily: 'Inter, Arial', fontSize: 13 },
        padding: 12,
        extraCssText: 'box-shadow:0 2px 12px rgba(0,0,0,0.12);',
        formatter: function (params) {
          const { data, treePathInfo } = params;
          const path = treePathInfo.map(x => x.name).filter(Boolean).join(' / ');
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
          return `<div style="min-width:180px;max-width:320px;line-height:0.8;font-size:13px;word-break:break-word;white-space:pre-line;">
            <div style="color:#666;margin-bottom:2px;word-break:break-word;line-height:1.2;white-space:pre-line;">${path}</div>
            <div style="color:#222;">Installs: <span style='font-weight:500;'>${valStr}</span></div>
            <div style="color:#666;">${percent ? '•' + percent : ''}${percentRoot ? ' •' + percentRoot : ''}</div>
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
    <div className='flex flex-col gap-4'>
      <div className='flex items-center gap-4'>
        <div>
          <div>
            Inner
          </div>
          <div className='w-[200px]'>
            <MyMultipleSelector
              options={ringOptions}
              value={ring1}
              onChange={setRing1}
              showSearch={false}
            />
          </div>
        </div>
        <div>
          <div>
            Middle
          </div>
          <div className='w-[200px]'>
            <MyMultipleSelector
              options={ringOptions}
              value={ring2}
              onChange={setRing2}
              showSearch={false}
            />
          </div>
        </div>
        <div>
          <div>
            Outer
          </div>
          <div className='w-[200px]'>
            <MyMultipleSelector
              options={ringOptions}
              value={ring3}
              onChange={setRing3}
              showSearch={false}
            />
          </div>
        </div>
      </div>


      <ReactECharts
        option={sunburstOption}
        style={{ width: '100%', height: 430 }}
        notMerge={true}
        lazyUpdate={true}
        theme={undefined}
        opts={{ renderer: 'canvas' }}
      />
    </div>
  )
}

export default MESunburstChart;