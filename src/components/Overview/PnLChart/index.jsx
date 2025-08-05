import React from 'react';
import InsetSpinner from "../../InsetSpinner";
import { useState, useEffect, useMemo } from "react";
import ReactECharts from 'echarts-for-react';
import ErrorMessage from "../../ErrorMessage";
import { Dropdown } from "primereact/dropdown";


const OverviewPnLChart = React.memo(function OverviewPnLChart({ refreshCount, filtersLoaded, localKey }) {
  const savedValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(localKey.filterValue));
    } catch {
      return {};
    }
  }, [localKey.filterValue, refreshCount, filtersLoaded]);
  const [chartData, setChartData] = useState(null);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const groupByDateOptions = ["Day", "Week", "Month"];
  const [selectedGroupBy, setSelectedGroupBy] = useState(groupByDateOptions[0]);

  function getDefaultDateRange() {
    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() - 1);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    return { start, end };
  }
  const getFilterValues = useMemo(() => {
    const formatLocalDate = (date) => {
      const d = new Date(date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const defaultRange = getDefaultDateRange();
    return () => ({
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),
      country: (savedValues?.country || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),
      group_by_date: selectedGroupBy,
    });
  }, [savedValues, selectedGroupBy]);
  useEffect(() => {
    if (!filtersLoaded) return;
    let ignore = false;
    const fetchChartData = async () => {
      setFetchingChartData(true);
      try {
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/overview/pnl-chart`;
        const payload = getFilterValues();
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (!ignore) {
          if (response.ok) {
            setChartData(data);
          } else {
            setError(data);
          }
        }
      } catch (error) {
        if (!ignore) setError(error);
      } finally {
        if (!ignore) setFetchingChartData(false);
      }
    };
    fetchChartData();
    return () => { ignore = true; };
  }, [refreshCount, filtersLoaded, getFilterValues]);


  // Helper: format tiền USD ngắn gọn
  function formatUSD(value) {
    if (value == null) return '';
    if (Math.abs(value) >= 1e9) return `$${(value/1e9).toFixed(2)}B`;
    if (Math.abs(value) >= 1e6) return `$${(value/1e6).toFixed(2)}M`;
    if (Math.abs(value) >= 1e3) return `$${(value/1e3).toFixed(1)}K`;
    // Nếu < 1000 thì làm tròn đến số thập phân thứ 1
    return `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
  }

  // Tính tổng số
  let totalCost = 0, totalRevenue = 0, totalProfit = 0;
  if (chartData?.pnl_chart_data) {
    const cost = chartData.pnl_chart_data.map(item => item["cost"]);
    const totalRev = chartData.pnl_chart_data.map(item => item["total_rev"]);
    const profit = chartData.pnl_chart_data.map(item => item["profit"]);
    totalCost = cost.reduce((a, b) => a + (b || 0), 0);
    totalRevenue = totalRev.reduce((a, b) => a + (b || 0), 0);
    totalProfit = profit.reduce((a, b) => a + (b || 0), 0);
  }

  const chartOptions = useMemo(() => {
    if (!chartData?.pnl_chart_data) return {};
    // Rút gọn ngày ở trục x
    function formatShortDate(dateStr) {
      const d = new Date(dateStr);
      if (isNaN(d)) return dateStr;
      return d.toLocaleString('en-US', { month: 'short', day: 'numeric' });
    }
    const x = chartData.pnl_chart_data.map(item => formatShortDate(item["date"]));
    const cost = chartData.pnl_chart_data.map(item => item["cost"]);
    const totalRev = chartData.pnl_chart_data.map(item => item["total_rev"]);

    return {
      animation: true,
      animationDuration: 600,
      animationEasing: 'cubicOut',
      backgroundColor: '#fff',
      grid: { left: 40, right: 20, top: 20, bottom: 30 },
      legend: {
        type: 'scroll',
        orient: 'horizontal',
        right: 0,
        top: 0,
        itemWidth: 20,
        itemHeight: 10,
        textStyle: { fontSize: 12, fontFamily: 'Inter, Arial', color: '#555' },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fff',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#222', fontSize: 13, fontFamily: 'Inter, Arial' },
        padding: 12,
        extraCssText: 'box-shadow:0 2px 12px rgba(0,0,0,0.12);',
        formatter: params => {
          function formatShortDate(dateStr) {
            const d = new Date(dateStr);
            if (isNaN(d)) return dateStr;
            return d.toLocaleString('en-US', { month: 'short', day: 'numeric' });
          }
          let str = `<b>Date: ${formatShortDate(params[0].axisValue)}</b><br/>`;
          let costVal = null, revVal = null;
          params.forEach(p => {
            str += `<span style="color:${p.color}">●</span> ${p.seriesName}: <b>${formatUSD(p.data)}</b><br/>`;
            if (p.seriesName === 'Cost') costVal = p.data;
            if (p.seriesName === 'Revenue') revVal = p.data;
          });
          if (costVal !== null && revVal !== null) {
            const profitVal = revVal - costVal;
            str += `<span style=\"color:#6366f1\">●</span> Profit: <b>${formatUSD(profitVal)}</b><br/>`;
          }
          return str;
        }
      },
      xAxis: {
        type: 'category',
        data: x,
        axisLabel: { color: '#555', fontWeight: 500, fontFamily: 'Inter, Arial', fontSize: 12 },
        axisLine: { lineStyle: { color: '#555' } },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#555',
          fontFamily: 'Inter, Arial',
          fontSize: 12,
          formatter: function(value) {
            return formatUSD(value);
          }
        },
        splitLine: { lineStyle: { color: '#e5e7eb' } },
      },
      series: [
        {
          name: 'Cost',
          type: 'line',
          data: cost,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { width: 3, color: '#f87171' },
          itemStyle: { color: '#f87171', borderColor: '#fff', borderWidth: 1 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(248,113,113,0.35)' },
                { offset: 1, color: 'rgba(255, 255, 255, 0.05)' }
              ]
            }
          },
          z: 3,
        },
        {
          name: 'Revenue',
          type: 'line',
          data: totalRev,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { width: 3, color: '#34d399' },
          itemStyle: { color: '#34d399', borderColor: '#fff', borderWidth: 1 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(52,211,153,0.35)' },
                { offset: 1, color: 'rgba(255, 255, 255, 0.05)' }
              ]
            }
          },
          z: 3,
        }
      ],
      responsive: true,
    };
  }, [chartData]);

  // Helper: Tooltip component
  const Tooltip = ({ text, children }) => (
    <span className="relative group cursor-help">
      {children}
      <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 pointer-events-none transition-opacity">
        {text}
      </span>
    </span>
  );

  return (
    <div className="w-full flex flex-col">
      <div className="relative flex flex-col bg-white dark:bg-gray-900 rounded-sm p-4 ring-1 ring-indigo-100 dark:ring-gray-700 shadow-md min-w-0 max-w-full transition-all duration-300">
        <InsetSpinner loading={fetchingChartData} />
        {/* Tổng số sang bên phải chart title, dàn hàng ngang */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2 text-base text-sm">
              PnL
              <Tooltip text="Profit and Loss chart.">
                <i className="pi pi-info-circle text-gray-400" />
              </Tooltip>
            </div>
            {chartData?.pnl_chart_data && (
              <div className="flex items-center gap-4 ml-4 text-xs">
                <div><span className="text-gray-700 dark:text-gray-200">Total Revenue:</span> <span className="text-sm text-green-600 dark:text-green-400 font-bold">{formatUSD(totalRevenue)}</span></div>
                <div><span className="text-gray-700 dark:text-gray-200">Total Cost:</span> <span className="text-sm text-red-500 dark:text-red-400 font-bold">{formatUSD(totalCost)}</span></div>
                <div><span className="text-gray-700 dark:text-gray-200">Total Profit:</span> <span className="text-sm text-indigo-600 dark:text-indigo-400 font-bold">{formatUSD(totalProfit)}</span></div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-700 dark:text-gray-200">Group by:</span>
            {groupByDateOptions.map(opt => (
              <label key={opt} className={`inline-flex items-center px-2 py-1 rounded cursor-pointer transition-colors ${selectedGroupBy === opt ? 'bg-indigo-100 dark:bg-indigo-900 text-grey-700 dark:text-indigo-300 font-semibold' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
                <input
                  type="radio"
                  name="groupByDate"
                  value={opt}
                  checked={selectedGroupBy === opt}
                  onChange={() => setSelectedGroupBy(opt)}
                  className="hidden"
                />
                {opt}
              </label>
            ))}
          </div>
        </div>

        <ReactECharts
          option={chartOptions}
          style={{ width: '100%', height: 420 }}
          notMerge={true}
          lazyUpdate={true}
        />
      </div>
    </div>
  )

});

export default OverviewPnLChart;