import React from "react";
import { useState, useEffect, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import ReactECharts from "echarts-for-react";
import { formatLocalDate, getDefaultDateRange } from "../../utils/datetime";
import InsetSpinner from "../InsetSpinner";
import OverviewFilterPanel from "./OverviewFilterPanel";
import ErrorMessage from "../ErrorMessage";
import MyFilterBoard from "../MyFilterBoard";
import {
  FaFilter,
  FaChartLine,
  FaEye,
  FaUsers,
  FaDollarSign,
} from "react-icons/fa";
import { IoAnalytics, IoStatsChart } from "react-icons/io5";
import { HiOutlineRefresh } from "react-icons/hi";
import { BiFullscreen } from "react-icons/bi";
import OverviewPnLChartRaw from "./PnLChart";
import CombinedMetricChartRaw from "./CombinedMetricChart";
import { standardTooltipStyle, formatTooltipValue } from '../Exploration/DynamicTable/shared/tooltipUtils';
import "./overview-dashboard.css";

// Memoize chart components to avoid unnecessary re-renders
const OverviewPnLChart = React.memo(OverviewPnLChartRaw);
const CombinedMetricChart = React.memo(CombinedMetricChartRaw, (prevProps, nextProps) => {
  // Custom comparison to ensure refresh works properly
  return (
    prevProps.refreshCount === nextProps.refreshCount &&
    prevProps.filtersLoaded === nextProps.filtersLoaded &&
    prevProps.localKey === nextProps.localKey
  );
});

const savedKey = {
  filterValue: "overview__FilterValues",
  filterId: "overview__FilterId",
  chartData: "overview__ChartData",
};

function Overview() {
  const userProfile = useSelector((state) => state.user.userProfile);
  const pagePermissions = userProfile?.permissions || {};
  const overviewRole = pagePermissions["overview"]; // 'viewer' | 'curate' | 'editor' | 'admin'
  const isViewerOnly = overviewRole === "viewer" && userProfile?.role !== "Administrator";
  const [chartData, setChartData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(savedKey.chartData));
    } catch {
      return null;
    }
  });
  const [filtersLoaded, setFiltersLoaded] = useState(false);
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState(null);
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [filters, setFilters] = useState({});

  // ===== expose open state of FilterBoard từ Panel con =====
  // Ta cần biết khi FilterBoard mở để bật KEY FIXER.
  const [isFilterBoardOpen, setIsFilterBoardOpen] = useState(false);

  // Sunburst breakdown controls
  const sunburstBreakdownOptions = useMemo(() => [
    { label: 'App Name', value: 'app_full_name' },
    { label: 'Channel', value: 'channel_id' },
    { label: 'Country', value: 'country' },
  ], []);

  const [selectedSunburstBreakdown, setSelectedSunburstBreakdown] = useState(['app_full_name', 'channel_id', 'country']);

  // Theme variables from CSS on .overview-dashboard (shared with charts)
  const theme = useMemo(() => {
    const root = document.querySelector('.overview-dashboard') || document.documentElement;
    const cs = getComputedStyle(root);
    const val = (v, fb) => (cs.getPropertyValue(v) || '').trim() || fb;
    return {
      primary: val('--ov-primary', '#3b82f6'),
      primary100: val('--ov-primary-100', 'rgba(59,130,246,0.12)'),
      primary200: val('--ov-primary-200', 'rgba(59,130,246,0.25)'),
      success: val('--ov-success', '#059669'),
      danger: val('--ov-danger', '#dc2626'),
      indigo: val('--ov-indigo', '#6366f1'),
      text: val('--ov-text-primary', '#1f2937'),
      textSecondary: val('--ov-text-secondary', '#6b7280'),
      axis: val('--ov-axis', '#d1d5db'),
      grid: val('--ov-gridline', '#f3f4f6'),
    };
  }, []);

  // Apply theme palette from localStorage (if present) to CSS variables dynamically
  useEffect(() => {
    const rootEl = document.querySelector('.overview-dashboard');
    if (!rootEl) return;

    const applyPalette = (palette) => {
      if (!palette || typeof palette !== 'object') return;
      if (palette.primary) rootEl.style.setProperty('--ov-primary', palette.primary);
      if (palette.primary100) rootEl.style.setProperty('--ov-primary-100', palette.primary100);
      if (palette.primary200) rootEl.style.setProperty('--ov-primary-200', palette.primary200);
      if (palette.success) rootEl.style.setProperty('--ov-success', palette.success);
      if (palette.successGradStart) rootEl.style.setProperty('--ov-success-grad-start', palette.successGradStart);
      if (palette.successGradEnd) rootEl.style.setProperty('--ov-success-grad-end', palette.successGradEnd);
      if (palette.danger) rootEl.style.setProperty('--ov-danger', palette.danger);
      if (palette.dangerGradStart) rootEl.style.setProperty('--ov-danger-grad-start', palette.dangerGradStart);
      if (palette.dangerGradEnd) rootEl.style.setProperty('--ov-danger-grad-end', palette.dangerGradEnd);
      if (palette.indigo) rootEl.style.setProperty('--ov-indigo', palette.indigo);
      if (palette.text) rootEl.style.setProperty('--ov-text-primary', palette.text);
      if (palette.textSecondary) rootEl.style.setProperty('--ov-text-secondary', palette.textSecondary);
      if (palette.axis) rootEl.style.setProperty('--ov-axis', palette.axis);
      if (palette.gridline) rootEl.style.setProperty('--ov-gridline', palette.gridline);
      if (palette.surface) rootEl.style.setProperty('--ov-surface', palette.surface);
      if (palette.surfaceBorder) rootEl.style.setProperty('--ov-surface-border', palette.surfaceBorder);
      if (palette.bgGradient) rootEl.style.setProperty('--ov-bg-gradient', palette.bgGradient);
    };

    // initial load
    try {
      const raw = localStorage.getItem('overview__ThemePalette');
      if (raw) applyPalette(JSON.parse(raw));
    } catch {}

    // respond to cross-tab updates
    const onStorage = (e) => {
      if (e.key === 'overview__ThemePalette') {
        try { applyPalette(JSON.parse(e.newValue)); } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const settingLs = [savedKey.filterValue, savedKey.filterId];
    let settingsFromUrl = settingLs.some((key) => params.get(key));
    if (settingsFromUrl) {
      settingLs.forEach((key) => {
        const val = params.get(key);
        if (val) localStorage.setItem(key, val);
      });
    } else {
      settingLs.forEach((key) => {
        params.set(key, localStorage.getItem(key));
      });
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params.toString()}`
      );
    }
    setFiltersLoaded(true);
    return () => {};
  }, []);

  // Ensure a filter_id exists for caching view endpoints
  useEffect(() => {
    try {
      let fid = localStorage.getItem(savedKey.filterId);
      if (!fid) {
        fid = String(Date.now());
        localStorage.setItem(savedKey.filterId, fid);
        const params = new URLSearchParams(window.location.search);
        params.set(savedKey.filterId, fid);
        window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
      }
    } catch {}
  }, []);

  // If user has higher privilege than Viewer, use their user id as the shared filter_id seed
  useEffect(() => {
    try {
      if (!userProfile) return;
      if (!isViewerOnly) {
        const seed = String(userProfile.id || "");
        if (seed) {
          const current = localStorage.getItem(savedKey.filterId);
          if (current !== seed) {
            localStorage.setItem(savedKey.filterId, seed);
            const params = new URLSearchParams(window.location.search);
            params.set(savedKey.filterId, seed);
            window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
          }
        }
      }
    } catch {}
  }, [userProfile, isViewerOnly]);

  const savedValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(savedKey.filterValue));
    } catch {
      return {};
    }
  }, [filtersLoaded, refreshCount]);
  const selectedGroupBy = savedValues?.groupBy || "app_full_name";

  const getFilterValues = useMemo(() => {
    const defaultRange = getDefaultDateRange();
    return () => ({
      start_date: formatLocalDate(savedValues?.startDate || defaultRange.start),
      end_date: formatLocalDate(savedValues?.endDate || defaultRange.end),
      country: (savedValues?.country || []).join(","),
      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),
      app_bundle_id: (savedValues?.appBundleIds || []).join(","),
      group_by: selectedGroupBy,
    });
  }, [savedValues, selectedGroupBy]);
  const handleOnFilterBoardClose = (e) => {
    setIsFilterBoardOpen(false); // <== đóng board
    if (e.status === "CANCEL") return;
    setRefreshCount((c) => c + 1);
  };

  const handleSunburstBreakdownClick = (optionValue) => {
    setSelectedSunburstBreakdown(prev => {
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

  useEffect(() => {
    if (!filtersLoaded) return;
    let ignore = false;
    const fetchChartData = async () => {
      setFetchingChartData(true);
      try {
        const base_url = window.env.API_URL;
        const filterId = localStorage.getItem(savedKey.filterId);
        // Viewer: read cached data via GET /view; Curator/Editor: POST and also cache by filter_id
        let url_builder = isViewerOnly
          ? `${base_url}/api/overview/charts/view`
          : `${base_url}/api/overview/charts`;
        const qp = new URLSearchParams();
        if (filterId) qp.set("filter_id", filterId.replaceAll('"',''));
        const url_with_query = qp.toString() ? `${url_builder}?${qp.toString()}` : url_builder;
        const payload = getFilterValues();
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_with_query, {
          method: isViewerOnly ? "GET" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: isViewerOnly ? undefined : JSON.stringify(payload),
        });
        const data = await response.json();
        if (!ignore) {
          if (response.ok) {
            setChartData(data);
            localStorage.setItem(savedKey.chartData, JSON.stringify(data));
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
    return () => {
      ignore = true;
    };
  }, [refreshCount, filtersLoaded, getFilterValues]);

  useEffect(() => {
    let ignore = false;
    const fetchFilterValues = async () => {
      setFetchingFilters(true);
      try {
        const base_url = window.env.API_URL;
        const url_builder = `${base_url}/api/filters/general-filters`;
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          headers: token ? { Authorization: `Token ${token}` } : {},
        });
        if (response.ok) {
          const data = await response.json();
          if (!ignore) setFilters(data);
        } else {
          const errorData = await response.json();
          if (!ignore) setError(errorData);
        }
      } catch (error) {
        if (!ignore) setError(error);
      } finally {
        if (!ignore) setFetchingFilters(false);
      }
    };
    fetchFilterValues();
    return () => {
      ignore = true;
    };
  }, []);

  const layout = {
    yaxis: {
      tickformat: compareMode ? ".0%" : null,
      title: compareMode ? "Relative Change" : "Metric Value",
      gridcolor: "#e5e7eb",
    },
    legend: {
      x: 0.5,
      xanchor: "center",
      y: -0.1,
      orientation: "h",
      font: { size: 14 },
    },
    margin: { l: 30, r: 20, t: 10, b: 1 },
    plot_bgcolor: "#f9fafb",
    paper_bgcolor: "#f9fafb",
    hovermode: "x unified",
  };

  // ======================== KEY FIXER for inputs when FilterBoard open ========================
  useEffect(() => {
    if (!isFilterBoardOpen) return;

    const isEditable = (el) =>
      el &&
      (el.tagName === "INPUT" ||
        el.tagName === "TEXTAREA" ||
        el.isContentEditable);

    const insertText = (el, text) => {
      if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? el.value.length;
        const before = el.value.slice(0, start);
        const after = el.value.slice(end);
        el.value = before + text + after;
        const caret = start + text.length;
        el.setSelectionRange(caret, caret);
        el.dispatchEvent(new InputEvent("input", { bubbles: true, data: text, inputType: "insertText" }));
      } else if (el.isContentEditable) {
        // đơn giản: append; nếu cần chuẩn caret có thể dùng Range/Selection
        document.execCommand("insertText", false, text);
      }
    };

    const deleteByKey = (el, key) => {
      if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
        let start = el.selectionStart ?? 0;
        let end = el.selectionEnd ?? 0;
        if (start !== end) {
          // xoá đoạn bôi đậm
        } else if (key === "Backspace" && start > 0) {
          start = start - 1;
        } else if (key === "Delete" && end < el.value.length) {
          end = end + 1;
        } else {
          return;
        }
        const before = el.value.slice(0, start);
        const after = el.value.slice(end);
        el.value = before + after;
        el.setSelectionRange(start, start);
        el.dispatchEvent(new InputEvent("input", { bubbles: true, data: null, inputType: "deleteContentBackward" }));
      } else if (el.isContentEditable) {
        document.execCommand(key === "Backspace" ? "delete" : "forwardDelete");
      }
    };

    const printable = (e) => {
      // loại trừ modifier
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      // e.key dài 1 ký tự (hoặc Space)
      if (e.key === " " || (e.key && e.key.length === 1)) return true;
      return false;
    };

    const handler = (e) => {
      const t = e.target;
      if (!isEditable(t)) return;

      // Nếu là ký tự gõ được -> tự chèn
      if (printable(e)) {
        insertText(t, e.key === " " ? " " : e.key);
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        return;
      }

      // Xử lý Backspace/Delete
      if (e.key === "Backspace" || e.key === "Delete") {
        deleteByKey(t, e.key);
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
        e.stopPropagation();
        e.preventDefault();
        return;
      }

      // Cho các phím điều hướng (Arrow/Home/End/PageUp/Down) đi qua bình thường
      // Nhưng chặn Esc chỉ khi đang trong input để tránh đóng modal ngoài ý muốn
      if (e.key === "Escape") {
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
        e.stopPropagation();
        // KHÔNG preventDefault -> để blur/clear nếu bạn muốn tuỳ UI; nếu không muốn thì thêm e.preventDefault()
      }
    };

    document.addEventListener("keydown", handler, true); // capture
    return () => document.removeEventListener("keydown", handler, true);
  }, [isFilterBoardOpen]);
  // ============================================================================================

  // ECharts sunburst data transform with dynamic breakdown
  const sunburstOption = useMemo(() => {
    const chartData2 = chartData?.sunburst_installs || [];
    
    if (!chartData2.length || !selectedSunburstBreakdown.length) {
      return {
        series: [{ type: 'sunburst', data: [] }],
        tooltip: { show: false }
      };
    }

    const ring1 = selectedSunburstBreakdown[0];
    const ring2 = selectedSunburstBreakdown[1];
    const ring3 = selectedSunburstBreakdown[2];

    // Build hierarchy structure directly from raw data
    const ring1Map = new Map();
    
    // First pass: collect all unique combinations and build structure
    chartData2.forEach((item, index) => {
      const r1 = item[ring1] ?? "Unknown";
      const r2 = item[ring2] ?? "Unknown";
      const r3 = item[ring3] ?? "Unknown";
      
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
      } else {
        // If we have only 1 level, add to level 1
        ring1Map.get(r1).items.push(item);
      }
    });
    
    // Calculate aggregated installs for each level
    const calculateInstallsForItems = (items) => {
      if (!items || items.length === 0) return 0;
      return items.reduce((sum, item) => sum + (item.installs || 0), 0);
    };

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
                const installs = calculateInstallsForItems(r3Data.items);
                return {
                  name: r3Name,
                  value: installs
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
            // No level 3, calculate installs for level 2 directly
            r2Node.value = calculateInstallsForItems(r2Data.items);
          }
          
          r1Node.children.push(r2Node);
          r1Node.value += r2Node.value;
        });
      } else {
        // No level 2 children, calculate installs for level 1 directly
        r1Node.value = calculateInstallsForItems(r1Data.items);
      }
      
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
          levels: [],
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
          
          const valStr = formatTooltipValue(data.value);
          
          return `<div style="min-width:200px;max-width:320px;line-height:1.4;font-size:14px;">
            <div style="color:#6b7280;margin-bottom:6px;font-size:13px;opacity:0.8;">${path}</div>
            <div style="color:#1f2937;font-weight:600;margin-bottom:4px;font-size:15px;">📊 Installs: ${valStr}</div>
            <div style="color:#6b7280;font-size:12px;margin-bottom:2px;">${percent}${percentRoot ? ' • ' + percentRoot : ''}</div>
          </div>`;
        },
      },
      // Use theme-driven palette for better consistency
      color: [
        theme.indigo,
        theme.primary,
        theme.success,
        theme.danger,
        '#a78bfa', '#22d3ee', '#84cc16', '#f59e0b', '#f472b6', '#60a5fa'
      ],
      backgroundColor: '#fff',
      animation: true,
      animationDuration: 450,
      animationEasing: 'cubicOut',
      animationThreshold: 1000,
    };
  }, [chartData, selectedSunburstBreakdown, theme]);

  // Helper: Tooltip component
  const Tooltip = ({ text, children }) => (
    <span className="relative group cursor-help">
      {children}
      <span className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-max min-w-[180px] bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
        {text}
      </span>
    </span>
  );

  // Đếm số filter nâng cao được áp dụng
  const appliedAdvancedFilterCount = useMemo(() => {
    const saved = savedValues || {};
    const advancedKeys = [
      "dateDiff",
      "session",
      "variant",
      "version",
      "country",
      "channel",
      "campaign",
      "adgroup",
      "creative",
      "includeSegment",
      "excludeSegment",
      "segmentDateDiff",
    ];
    return advancedKeys.reduce((count, key) => {
      const val = saved[key];
      if (Array.isArray(val)) return count + val.length;
      if (val != null && val !== "") return count + 1;
      return count;
    }, 0);
  }, [savedValues]);

  const annotations = chartData?.annotations || [];

  return (
    <div className="overview-dashboard min-h-screen overflow-x-hidden">
      <div className="w-full max-w-full mx-auto px-2 sm:px-4 lg:px-4 py-4 sm:py-4 space-y-4 sm:space-y-4">
        {/* Filters Section */}
        <div className={`bg-white/70 backdrop-blur-sm rounded-md sm:rounded-md shadow-lg border border-white/20 p-3 sm:p-4 lg:p-4 overflow-hidden`}>
          <OverviewFilterPanel
            onClose={handleOnFilterBoardClose}
            localKey={savedKey}
            chartData={chartData}
            appliedAdvancedFilterCount={appliedAdvancedFilterCount}
            projectList={chartData?.project_list || []}
            filtersLoaded={filtersLoaded}
            fetchingChartData={fetchingChartData}
            filters={filters}
            fetchingFilters={fetchingFilters}
            // ===== nhận biết board mở/đóng để bật KEY FIXER =====
            // Mẹo: MyFilterBoard được toggle ở trong Panel; ta nhận trạng thái
            // qua callback "onOpenChange" (thêm prop này trong Panel và pass từ Panel -> Overview)
            onFilterBoardOpenChange={(open) => setIsFilterBoardOpen(open)}
          />
        </div>

        {/* Main Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-4">
          {/* PnL Chart - Takes 2 columns on XL screens, full width on smaller */}
          <div className={`xl:col-span-2 min-w-0`}>
            <div className="bg-white/70 backdrop-blur-sm rounded-md sm:rounded-md shadow-lg border border-white/20 overflow-hidden" style={{ minHeight: '400px' }}>
              <div>
                <OverviewPnLChart
                  refreshCount={refreshCount}
                  filtersLoaded={filtersLoaded}
                  localKey={savedKey}
                />
              </div>
            </div>
          </div>

          {/* Sunburst Chart - Takes 1 column on XL, full width on smaller */}
          <div className={`xl:col-span-1 min-w-0`}>
            <div className="bg-white/70 backdrop-blur-sm rounded-md sm:rounded-md shadow-lg border border-white/20 p-3 sm:p-4 lg:p-4 overflow-hidden" style={{ minHeight: '540px' }}>
              <div className="relative">
                <InsetSpinner loading={fetchingChartData && chartData} />
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 sm:mb-2 gap-3">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--ov-primary)' }}>
                      <IoStatsChart className="text-sm text-white"/>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-base text-md font-semibold text-gray-800 truncate">
                          Install Distribution
                        </h3>
                        <Tooltip text="Interactive sunburst chart showing install distribution. Use the breakdown controls to customize the view.">
                          <div className="p-0.5 rounded-full transition-colors cursor-help flex-shrink-0">
                            <i className="pi pi-info-circle text-gray-500 text-sm" />
                          </div>
                        </Tooltip>
                      </div>
                      <p className="text-xs text-gray-500">
                        Dynamic Breakdown
                      </p>
                    </div>
                  </div>
                  
                  {/* Breakdown Controls - Top Right */}
                  <div className="flex gap-1">
                    {sunburstBreakdownOptions.slice(0, 3).map((option, index) => {
                      const isSelected = selectedSunburstBreakdown.includes(option.value);
                      
                      return (
                        <button
                          key={option.value}
                          onClick={() => handleSunburstBreakdownClick(option.value)}
                          className={
                            'px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 mt-5 border transform hover:scale-105'
                          }
                          style={{
                            backgroundColor: isSelected ? 'var(--ov-primary-100)' : '#f9fafb',
                            color: isSelected ? 'var(--ov-primary)' : '#4b5563',
                            borderColor: isSelected ? 'var(--ov-primary-200)' : '#e5e7eb',
                            animationDelay: `${600 + index * 100}ms`
                          }}
                          type="button"
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="relative w-full overflow-hidden bg-white rounded-md border border-gray-200">
                  <ReactECharts
                    option={sunburstOption}
                    style={{ width: "100%", height: 480 }}
                    notMerge={true}
                    lazyUpdate={true}
                    theme={undefined}
                    opts={{ renderer: "canvas", useDirtyRect: true }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Charts Grid */}
        <div className="grid grid-cols-1 gap-4 sm:gap-4">
          <div className={`bg-white/70 backdrop-blur-sm rounded-md sm:rounded-md shadow-lg border border-white/20 overflow-hidden min-w-0`} style={{ minHeight: '400px' }}>
            <div>
              <CombinedMetricChart
                refreshCount={refreshCount}
                filtersLoaded={filtersLoaded}
                localKey={savedKey}
              />
            </div>
          </div>
        </div>
      </div>

      <ErrorMessage
        message={error}
        onClose={() => setError(null)}
        duration={10000}
      />
    </div>
  );
}

export default Overview;
