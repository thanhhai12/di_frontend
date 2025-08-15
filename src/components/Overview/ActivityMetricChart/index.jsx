import React from 'react';
import InsetSpinner from "../../InsetSpinner";
import { useState, useEffect, useMemo } from "react";
import ReactECharts from 'echarts-for-react';
import ErrorMessage from "../../ErrorMessage";
import { Dropdown } from "primereact/dropdown";
import "./overview-activity-chart.css";
import { FaChartBar, FaFilter, FaCog } from "react-icons/fa";
import { IoStatsChart } from "react-icons/io5";

const groupByOptions = [
  { label: "All", value: " " },
  { label: "Project", value: "app_full_name" },
  { label: "Channel", value: "channel_id" },
  { label: "Campaign", value: "campaign_network" },
  { label: "Adgroup", value: "adgroup_network" },
  { label: "Creative", value: "creative_network" },
  { label: "Country", value: "country" },
]

const metricOptions = [
  { label: "Revenue", value: "revenue" },
  { label: "Cost", value: "cost" },
  { label: "Profit", value: "profit" },
  { label: "eCPI", value: "eCPI" },
  { label: "eCPM", value: "eCPM" },
  { label: "Installs", value: "installs" },
  { label: "Active users", value: "daily_active_users" },
  { label: "Ad Revenue", value: "ad_revenue" },
  { label: "IAP Revenue", value: "iap_revenue" },
  { label: "IAP count", value: "iap_count" },
  { label: "Pay rate", value: "pay_rate" },
]

function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1); // hôm qua
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
  return { start, end };
}

function OverviewActivityChart({ refreshCount, filtersLoaded, localKey }) {
  const savedValues = JSON.parse(localStorage.getItem(localKey.filterValue))
  const [chartData, setChartData] = useState(null);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);
  const [selectedGroupBy, setSelectedGroupBy] = useState(groupByOptions[0].value);
  const [selectedMetric, setSelectedMetric] = useState(metricOptions[0].value);

  const getFilterValues = () => {
    const formatLocalDate = (date) => {
      const d = new Date(date);
      return d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
    };
    const defaultRange = getDefaultDateRange();

    const values = {
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),

      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),

      country: (savedValues?.country || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),

      group_by: selectedGroupBy == " " ? " " : selectedGroupBy + ",",
    };
    return values;
  };
  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setFetchingChartData(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/overview/activity-chart`;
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
        if (response.ok) {
          setChartData(data);
        } else {
          setError(data);
        }
      } catch (error) {
        setError(error);
        console.error("Error fetching projects:", error);
      } finally {
        setFetchingChartData(false);
      }
    };

    if (filtersLoaded) {
      fetchChartData();
    }
  }, [refreshCount, filtersLoaded, selectedGroupBy]);


  const chartOptions = useMemo(() => {
    if (!chartData?.activity_chart_data) return {};
    // Helper: format tiền USD ngắn gọn
    function formatUSD(value) {
      if (value == null) return '';
      if (Math.abs(value) >= 1e9) return `$${(value/1e9).toFixed(2)}B`;
      if (Math.abs(value) >= 1e6) return `$${(value/1e6).toFixed(2)}M`;
      if (Math.abs(value) >= 1e3) return `$${(value/1e3).toFixed(1)}K`;
      return `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    }

    // Rút gọn ngày ở trục x
    function formatShortDate(dateStr) {
      const d = new Date(dateStr);
      if (isNaN(d)) return dateStr;
      return d.toLocaleString('en-US', { month: 'short', day: 'numeric' });
    }

    // Group data by selectedGroupBy
    const grouped = (chartData.activity_chart_data || []).reduce((acc, item) => {
      const key = item[selectedGroupBy] || 'All';
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});

    // X axis: use all unique dates, rút gọn
    const allDatesRaw = Array.from(new Set((chartData.activity_chart_data || []).map(item => item["date"]))).sort();
    const allDates = allDatesRaw.map(formatShortDate);

    // Color palette
    const colors = [
      '#6366f1', '#f87171', '#34d399', '#fbbf24', '#60a5fa', '#a78bfa', '#f472b6', '#10b981', '#f59e42', '#eab308', '#3b82f6', '#ef4444', '#22d3ee', '#d946ef', '#84cc16', '#e11d48'
    ];

    const series = Object.keys(grouped).map((key, idx) => {
      const y = grouped[key].map(item => item[selectedMetric] * (selectedMetric === "pay_rate" ? 100 : 1));
      return {
        name: key.length > 10 ? key.slice(0, 10) + '...' : key,
        type: 'line',
        data: y,
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: { width: 3, color: colors[idx % colors.length] },
        itemStyle: { color: colors[idx % colors.length], borderColor: '#fff', borderWidth: 1 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: colors[idx % colors.length] + '55' },
              { offset: 1, color: 'rgba(255,255,255,0.05)' }
            ]
          }
        },
        z: 3,
      };
    });

    return {
      animation: true,
      animationDuration: 800,
      animationEasing: 'cubicOut',
      backgroundColor: 'transparent',
      grid: { 
        left: 60, 
        right: 30, 
        top: 40, 
        bottom: 50,
        containLabel: true 
      },
      legend: {
        type: 'scroll',
        orient: 'horizontal',
        right: 0,
        top: 10,
        itemWidth: 25,
        itemHeight: 14,
        textStyle: { 
          fontSize: 12, 
          fontFamily: 'Inter, Arial', 
          color: '#374151',
          fontWeight: 500 
        },
        itemGap: 15,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { 
          color: '#1f2937', 
          fontSize: 13, 
          fontFamily: 'Inter, Arial',
          fontWeight: 500 
        },
        padding: 16,
        extraCssText: 'box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-radius: 12px; backdrop-filter: blur(10px);',
        formatter: params => {
          function formatShortDate(dateStr) {
            const d = new Date(dateStr);
            if (isNaN(d)) return dateStr;
            return d.toLocaleString('en-US', { month: 'short', day: 'numeric' });
          }
          let str = `<div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb;"><b style="font-size: 14px; color: #1f2937;">📅 ${formatShortDate(allDatesRaw[params[0].dataIndex])}</b></div>`;
          params.forEach(p => {
            let val = p.data;
            let icon = '📊';
            if (selectedMetric === "pay_rate") {
              val = val + '%';
              icon = '💳';
            } else if (["revenue","cost","profit","ad_revenue","iap_revenue"].includes(selectedMetric)) {
              val = formatUSD(val);
              icon = selectedMetric === 'revenue' ? '💰' : selectedMetric === 'cost' ? '💸' : selectedMetric === 'profit' ? '🎯' : '💵';
            } else if (["installs","daily_active_users","iap_count"].includes(selectedMetric)) {
              val = Number(val).toLocaleString();
              icon = selectedMetric === 'installs' ? '📲' : selectedMetric === 'daily_active_users' ? '👥' : '🛒';
            } else {
              val = Number(val).toLocaleString(undefined, { maximumFractionDigits: 2 });
            }
            str += `<div style="margin: 4px 0; display: flex; align-items: center; justify-content: space-between;">
              <span style="display: flex; align-items: center;">
                <span style="color:${p.color}; margin-right: 8px;">●</span>
                ${icon} ${p.seriesName}:
              </span>
              <b style="margin-left: 12px; color: #1f2937;">${val}</b>
            </div>`;
          });
          return str;
        }
      },
      xAxis: {
        type: 'category',
        data: allDates,
        axisLabel: { 
          color: '#6b7280', 
          fontWeight: 500, 
          fontFamily: 'Inter, Arial', 
          fontSize: 12,
          rotate: 0,
          margin: 12 
        },
        axisLine: { 
          lineStyle: { 
            color: '#d1d5db',
            width: 1 
          } 
        },
        axisTick: {
          show: false
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#6b7280',
          fontFamily: 'Inter, Arial',
          fontSize: 12,
          fontWeight: 500,
          margin: 16,
          formatter: function(value) {
            if (selectedMetric === "pay_rate") return value + '%';
            else if (["revenue","cost","profit","ad_revenue","iap_revenue"].includes(selectedMetric)) return formatUSD(value);
            else if (["installs","daily_active_users","iap_count"].includes(selectedMetric)) return Number(value).toLocaleString();
            return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
          }
        },
        splitLine: { 
          lineStyle: { 
            color: '#f3f4f6',
            width: 1,
            type: 'dashed' 
          } 
        },
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        },
      },
      series: series.map(s => ({
        ...s,
        lineStyle: { 
          ...s.lineStyle, 
          width: 4,
          shadowBlur: 6,
          shadowColor: s.lineStyle.color + '40'
        },
        itemStyle: { 
          ...s.itemStyle, 
          borderWidth: 3,
          shadowBlur: 6,
          shadowColor: s.itemStyle.color + '40'
        },
        areaStyle: {
          ...s.areaStyle,
          color: {
            ...s.areaStyle.color,
            colorStops: [
              { offset: 0, color: s.itemStyle.color + '60' },
              { offset: 1, color: s.itemStyle.color + '05' }
            ]
          }
        }
      })),
      responsive: true,
    };
  }, [chartData, selectedMetric, selectedGroupBy]);

  // Helper: Tooltip component
  const Tooltip = ({ text, children }) => (
    <span className="relative group cursor-help">
      {children}
      <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
        {text}
      </span>
    </span>
  );

  return (
    <div className="p-6">
      <div className="relative">
        <InsetSpinner loading={fetchingChartData} />
        
        {/* Modern Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-3 rounded-md">
              <FaChartBar className="text-2xl text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Activity Metrics</h3>
              <p className="text-sm text-gray-500">Performance trends across dimensions</p>
            </div>
          </div>
          <Tooltip text="Analyze various metrics like revenue, cost, profit across different dimensions like projects, channels, countries, etc.">
            <div className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors cursor-help">
              <i className="pi pi-info-circle text-gray-500" />
            </div>
          </Tooltip>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 rounded-md">
          <div className="flex items-center space-x-2">
            <FaFilter className="text-indigo-500" />
            <span className="text-sm font-medium text-gray-700">Breakdown by:</span>
            <Dropdown
              value={selectedGroupBy}
              options={groupByOptions}
              onChange={e => setSelectedGroupBy(e.value)}
              optionLabel="label"
              optionValue="value"
              className="modern-dropdown"
              style={{ minWidth: '120px' }}
              panelClassName="rounded-md shadow-lg border-0"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <FaCog className="text-purple-500" />
            <span className="text-sm font-medium text-gray-700">Metric:</span>
            <Dropdown
              value={selectedMetric}
              options={metricOptions}
              onChange={e => setSelectedMetric(e.value)}
              optionLabel="label"
              optionValue="value"
              className="modern-dropdown"
              style={{ minWidth: '140px' }}
              panelClassName="rounded-md shadow-lg border-0"
            />
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-md border border-gray-200 p-4">
          <ReactECharts
            option={chartOptions}
            style={{ width: '100%', height: 420 }}
            notMerge={true}
            lazyUpdate={true}
          />
        </div>
      </div>
    </div>
  )

}

export default OverviewActivityChart;