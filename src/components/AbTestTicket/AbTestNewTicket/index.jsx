import { useState, useEffect, useRef, useMemo, useCallback, memo } from "react";
import { Button } from "primereact/button";
import { useSelector, useDispatch } from "react-redux";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { useNavigate, useParams } from "react-router-dom";
import ErrorMessage from "../../ErrorMessage";
import { Tree } from "primereact/tree";
import { treeData } from "./CohortMetric";
import MyDateRangePicker from "./MyDateRangePicker";
import { togglerTemplate } from "./CustomSelect";
import "./custom-select.css";

// Add enhanced styles for improved UX
const enhancedStyles = `
  .animate-fadeIn {
    animation: fadeIn 0.3s ease-out;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .cohort-tree-enhanced .p-tree-container {
    border: none;
    background: transparent;
  }
  
  .cohort-tree-enhanced .p-treenode {
    padding: 0;
    margin-bottom: 4px;
  }
  
  .cohort-tree-enhanced .p-treenode-content {
    border: none;
    background: transparent;
    padding: 0;
    border-radius: 8px;
    transition: all 0.2s ease;
  }
  
  .cohort-tree-enhanced .p-treenode-content:hover {
    background: transparent;
  }
  
  .cohort-tree-enhanced .p-checkbox {
    display: none;
  }
  
  .cohort-tree-enhanced .p-treenode-leaf .p-treenode-content {
    margin-left: 28px;
  }
  
  .metric-picker-dropdown {
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    will-change: transform, opacity;
  }
  
  .metric-picker-item {
    will-change: transform;
    transform: translateZ(0);
  }
  
  .metric-picker-item:hover {
    transform: translateX(2px) translateZ(0);
  }
  
  .selected-metric-badge {
    transition: all 0.2s ease;
    will-change: transform;
  }
  
  .selected-metric-badge:hover {
    transform: translateY(-1px) translateZ(0);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  /* Performance optimizations */
  .filter-board * {
    box-sizing: border-box;
  }
  
  .filter-board .animate-fadeIn * {
    backface-visibility: hidden;
    perspective: 1000px;
  }
  
  /* Smooth scrolling for large lists */
  .metric-picker-dropdown .max-h-64 {
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
  }
  
  /* GPU acceleration for animations */
  .metric-picker-dropdown,
  .animate-fadeIn,
  .metric-picker-item,
  .selected-metric-badge {
    transform: translateZ(0);
    backface-visibility: hidden;
  }
`;

// Inject styles
if (typeof document !== "undefined") {
  const styleElement = document.createElement("style");
  styleElement.textContent = enhancedStyles;
  if (!document.head.querySelector("style[data-enhanced-metrics]")) {
    styleElement.setAttribute("data-enhanced-metrics", "true");
    document.head.appendChild(styleElement);
  }
}
import { Slider } from "primereact/slider";
import { Checkbox } from "primereact/checkbox";
import MyMetricPicker from "./MyMetricPicker";
import { MultiSelect } from "primereact/multiselect";
import { Dropdown } from "primereact/dropdown";
import {
  FaCheckCircle,
  FaFilter,
  FaCalendarAlt,
  FaChartLine,
  FaFireAlt,
  FaCog,
  FaUsers,
} from "react-icons/fa";
import { MdOutlineSegment, MdTimeline, MdAnalytics } from "react-icons/md";
import { VirtualScroller } from "primereact/virtualscroller";
import MyFilterBoard from "../../MyFilterBoard";

// Utility function for debouncing
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Throttle function for performance
const throttle = (func, limit) => {
  let inThrottle;
  return function () {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Virtual List Item Component - Optimized for performance
const VirtualListItem = memo(
  ({ item, isSelected, onToggle, searchTerm, index }) => {
    const handleClick = useCallback(() => {
      // Use requestAnimationFrame để ensure smooth interaction
      requestAnimationFrame(() => {
        onToggle(item.id);
      });
    }, [item.id, onToggle]);

    // Highlight search terms - memoized
    const highlightedText = useMemo(() => {
      if (!searchTerm) return item.name;
      const regex = new RegExp(`(${searchTerm})`, "gi");
      const parts = item.name.split(regex);
      return parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-yellow-200 px-1 rounded">
            {part}
          </mark>
        ) : (
          part
        )
      );
    }, [item.name, searchTerm]);

    return (
      <button
        onClick={handleClick}
        className={`
        w-full flex items-center justify-between px-3 py-3 rounded-lg text-left transition-all duration-150 metric-picker-item
        ${
          isSelected
            ? "bg-blue-50 border border-blue-200 text-blue-700 shadow-sm"
            : "hover:bg-gray-50 text-gray-700 border border-transparent hover:border-gray-200"
        }
        focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50
      `}
        style={{
          animationDelay: `${Math.min(index * 15, 300)}ms`, // Cap animation delay
        }}
      >
        <div className="flex items-center gap-3 flex-1">
          <div
            className={`
          w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-150
          ${
            isSelected
              ? "bg-blue-500 border-blue-500 shadow-sm scale-110"
              : "border-gray-300 hover:border-blue-300"
          }
        `}
          >
            {isSelected && (
              <svg
                className="w-3 h-3 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </div>
          <span
            className={`text-sm font-medium transition-colors ${
              isSelected ? "text-blue-700" : "text-gray-700"
            }`}
          >
            {highlightedText}
          </span>
        </div>
        {isSelected && (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-blue-600 font-medium">✓</span>
          </div>
        )}
      </button>
    );
  }
);

VirtualListItem.displayName = "VirtualListItem";

// Enhanced Metric Picker Component với optimization cho performance
const EnhancedMetricPicker = memo(
  ({
    items,
    selectedItems,
    onChange,
    id,
    selectAll = false,
    placeholder = "Select metrics...",
    color = "blue",
  }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [visibleItems, setVisibleItems] = useState(50); // Pagination
    const dropdownRef = useRef(null);

    // Debounce search term để tránh lag khi typing
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    // Helper function để truncate label - stable với useCallback
    const truncateLabel = useCallback(
      (label, maxLen = 20) =>
        label && label.length > maxLen ? label.slice(0, maxLen) + "..." : label,
      []
    );

    // Filtered items với useMemo để avoid recompute
    const filteredItems = useMemo(() => {
      if (!debouncedSearchTerm) return items;
      return items.filter((item) =>
        item.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      );
    }, [items, debouncedSearchTerm]);

    // Visible items for pagination
    const paginatedItems = useMemo(() => {
      return filteredItems.slice(0, visibleItems);
    }, [filteredItems, visibleItems]);

    // Stable toggle functions với useCallback
    const toggleItem = useCallback(
      (itemId) => {
        const newSelected = selectedItems.includes(itemId)
          ? selectedItems.filter((id) => id !== itemId)
          : [...selectedItems, itemId];
        onChange(newSelected);
      },
      [selectedItems, onChange]
    );

    const toggleAll = useCallback(() => {
      if (selectedItems.length === items.length) {
        onChange([]);
      } else {
        onChange(items.map((item) => item.id));
      }
    }, [selectedItems.length, items, onChange]);

    const clearAll = useCallback(() => {
      onChange([]);
      setSearchTerm("");
    }, [onChange]);

    // Load more items for pagination
    const loadMoreItems = useCallback(() => {
      setVisibleItems((prev) => Math.min(prev + 50, filteredItems.length));
    }, [filteredItems.length]);

    // Đóng dropdown khi click outside
    useEffect(() => {
      const handleClickOutside = (event) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target)
        ) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
          document.removeEventListener("mousedown", handleClickOutside);
      }
    }, [isOpen]);

    // Reset search term và pagination khi đóng dropdown
    useEffect(() => {
      if (!isOpen) {
        setSearchTerm("");
        setVisibleItems(50);
      }
    }, [isOpen]);

    // Memoized selected items display
    const selectedItemsDisplay = useMemo(() => {
      if (selectedItems.length === 0) return null;

      return (
        <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium text-blue-700 flex items-center gap-2">
              <FaCheckCircle className="w-4 h-4" />
              Selected ({selectedItems.length}/{items.length})
            </div>
            <button
              onClick={clearAll}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline transition-colors"
            >
              Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedItems.slice(0, 5).map((itemId) => {
              const item = items.find((i) => i.id === itemId);
              return item ? (
                <span
                  key={itemId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-blue-800 rounded-md text-sm border border-blue-200 shadow-sm hover:shadow-md transition-shadow"
                >
                  <span className="font-medium">
                    {truncateLabel(item.name, 18)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleItem(itemId);
                    }}
                    className="text-blue-600 hover:text-red-600 hover:bg-red-50 rounded-full p-0.5 ml-1 transition-colors"
                    title="Remove"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </span>
              ) : null;
            })}
            {selectedItems.length > 5 && (
              <span className="inline-flex items-center px-3 py-1.5 bg-blue-100 text-blue-700 rounded-md text-sm font-medium">
                +{selectedItems.length - 5} more
              </span>
            )}
          </div>
        </div>
      );
    }, [selectedItems, items, clearAll, toggleItem, truncateLabel]);

    return (
      <div className="relative" ref={dropdownRef}>
        {/* Selected Items Display */}
        {selectedItemsDisplay}

        {/* Dropdown Trigger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
          w-full flex items-center justify-between px-4 py-3 border-2 rounded-lg font-medium transition-all duration-200
          ${
            selectedItems.length > 0
              ? "border-blue-300 bg-blue-50 text-blue-700 shadow-sm"
              : "border-gray-300 bg-white text-gray-600 hover:border-gray-400 hover:bg-gray-50"
          }
          ${isOpen ? "ring-2 ring-blue-200 ring-opacity-50" : ""}
          focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50
        `}
        >
          <div className="flex items-center gap-3">
            {selectedItems.length > 0 ? (
              <FaCheckCircle className="w-4 h-4 text-blue-500" />
            ) : (
              <FaFilter className="w-4 h-4 text-gray-400" />
            )}
            <span className="text-sm">
              {selectedItems.length > 0
                ? `${selectedItems.length} metric${
                    selectedItems.length !== 1 ? "s" : ""
                  } selected`
                : placeholder}
            </span>
          </div>
          <svg
            className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* Dropdown Content */}
        {isOpen && (
          <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden animate-fadeIn metric-picker-dropdown">
            {/* Header với search và actions */}
            <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
              <div className="relative mb-3">
                <input
                  type="text"
                  placeholder="Search metrics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition-all bg-white"
                  autoFocus
                />
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {selectAll && (
                    <button
                      onClick={toggleAll}
                      className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-all font-medium flex items-center gap-1 hover:shadow-sm"
                    >
                      {selectedItems.length === items.length ? (
                        <>
                          <svg
                            className="w-3 h-3"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Unselect All
                        </>
                      ) : (
                        <>
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          Select All
                        </>
                      )}
                    </button>
                  )}
                  <button
                    onClick={clearAll}
                    className="px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 transition-all font-medium flex items-center gap-1 hover:shadow-sm"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Clear
                  </button>
                </div>
                <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-md">
                  {filteredItems.length} of {items.length} metrics
                </span>
              </div>
            </div>

            {/* Items List với Virtual Scrolling và Pagination */}
            <div className="max-h-64 overflow-y-auto">
              {filteredItems.length > 0 ? (
                <div className="p-2 space-y-1">
                  {paginatedItems.map((item, index) => (
                    <VirtualListItem
                      key={item.id}
                      item={item}
                      isSelected={selectedItems.includes(item.id)}
                      onToggle={toggleItem}
                      searchTerm={debouncedSearchTerm}
                      index={index}
                    />
                  ))}

                  {/* Load More Button */}
                  {visibleItems < filteredItems.length && (
                    <div className="p-3 text-center border-t border-gray-100">
                      <button
                        onClick={loadMoreItems}
                        className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all font-medium flex items-center gap-2 mx-auto"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        Load {Math.min(50, filteredItems.length - visibleItems)}{" "}
                        more items
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="px-4 py-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <p className="text-sm text-gray-500 font-medium mb-1">
                    No metrics found
                  </p>
                  <p className="text-xs text-gray-400">
                    Try adjusting your search terms
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);

EnhancedMetricPicker.displayName = "EnhancedMetricPicker";

const MetricsSelectionTabs = memo(
  ({
    options,
    treeData,
    cohortMetrics,
    setCohortMetrics,
    activityMetric,
    setActivityMetric,
    avgActionMetric,
    setAvgActionMetric,
    conversionMetric,
    setConversionMetric,
    customMetric,
    setCustomMetric,
    togglerTemplate,
    truncateLabel,
  }) => {
    const [activeTab, setActiveTab] = useState("default");

    // Memoize tabs để tránh recreate
    const tabs = useMemo(
      () => [
        {
          id: "default",
          label: "Default Metrics",
          icon: <FaChartLine className="w-4 h-4" />,
          color: "blue",
          description: "Core activity and cohort metrics",
        },
        {
          id: "event",
          label: "Event Metrics",
          icon: <MdAnalytics className="w-4 h-4" />,
          color: "green",
          description: "User actions and conversion tracking",
        },
        {
          id: "custom",
          label: "Custom Metrics",
          icon: <FaCog className="w-4 h-4" />,
          color: "blue",
          description: "Custom business metrics",
        },
      ],
      []
    );

    // Memoize selected count calculation
    const getSelectedCount = useCallback(
      (tabId) => {
        switch (tabId) {
          case "default":
            const cohortCount = Object.keys(cohortMetrics).filter(
              (k) => !k.startsWith("parent_")
            ).length;
            return activityMetric.length + cohortCount;
          case "event":
            return avgActionMetric.length + conversionMetric.length;
          case "custom":
            return customMetric.length;
          default:
            return 0;
        }
      },
      [
        cohortMetrics,
        activityMetric.length,
        avgActionMetric.length,
        conversionMetric.length,
        customMetric.length,
      ]
    );

    // Memoize quick select functions
    const quickSelectRetention = useCallback(() => {
      const retentionMetrics = {
        "retention.d1": { checked: true },
        "retention.d3": { checked: true },
        "retention.d7": { checked: true },
        "retention.d14": { checked: true },
        "retention.d30": { checked: true },
        parent_retention: { partialChecked: true },
      };
      setCohortMetrics((prev) => ({ ...prev, ...retentionMetrics }));
    }, [setCohortMetrics]);

    const quickSelectLTV = useCallback(() => {
      const ltvMetrics = {
        "ltv.d1": { checked: true },
        "ltv.d3": { checked: true },
        "ltv.d7": { checked: true },
        "ltv.d14": { checked: true },
        "ltv.d30": { checked: true },
        parent_ltv: { partialChecked: true },
      };
      setCohortMetrics((prev) => ({ ...prev, ...ltvMetrics }));
    }, [setCohortMetrics]);

    const quickSelectImpression = useCallback(() => {
      const impressionMetrics = {
        "impression.d1": { checked: true },
        "impression.d3": { checked: true },
        "impression.d7": { checked: true },
        parent_impression: { partialChecked: true },
      };
      setCohortMetrics((prev) => ({ ...prev, ...impressionMetrics }));
    }, [setCohortMetrics]);

    // Memoize tab content rendering để tránh re-render không cần thiết
    const renderTabContent = useCallback(() => {
      switch (activeTab) {
        case "default":
          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
              {/* Activity Metrics - Sử dụng EnhancedMetricPicker */}
              <div className="bg-white rounded-lg p-5 border border-gray-200 hover:border-gray-300 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <MdTimeline className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 text-base">
                      Activity Metrics
                    </h4>
                    <p className="text-xs text-gray-600">
                      Daily activity patterns & engagement
                    </p>
                  </div>
                  {activityMetric.length > 0 && (
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                      {activityMetric.length}
                    </span>
                  )}
                </div>
                <EnhancedMetricPicker
                  items={options.activityMetric}
                  selectedItems={activityMetric}
                  onChange={setActivityMetric}
                  id="activity"
                  selectAll={true}
                  placeholder="Select activity metrics..."
                  color="blue"
                />
              </div>

              {/* Cohort Metrics - Tối ưu hoàn toàn */}
              <div className="bg-white rounded-lg p-5 border border-gray-200 hover:border-gray-300 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <FaUsers className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 text-base">
                      Cohort Metrics
                    </h4>
                    <p className="text-xs text-gray-600">
                      Retention, LTV & cohort analysis
                    </p>
                  </div>
                  {Object.keys(cohortMetrics).filter(
                    (k) => !k.startsWith("parent_")
                  ).length > 0 && (
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                      {
                        Object.keys(cohortMetrics).filter(
                          (k) => !k.startsWith("parent_")
                        ).length
                      }
                    </span>
                  )}
                </div>

                {/* Enhanced Selected Items Display */}
                {Object.keys(cohortMetrics).filter(
                  (k) => !k.startsWith("parent_")
                ).length > 0 && (
                  <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium text-blue-700 flex items-center gap-2">
                        <FaCheckCircle className="w-4 h-4" />
                        Selected Cohort Metrics (
                        {
                          Object.keys(cohortMetrics).filter(
                            (k) => !k.startsWith("parent_")
                          ).length
                        }
                        )
                      </div>
                      <button
                        onClick={() => setCohortMetrics({})}
                        className="text-xs text-blue-600 hover:text-red-600 font-medium hover:underline transition-colors flex items-center gap-1"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Clear All
                      </button>
                    </div>

                    {/* Grouped Selected Items */}
                    <div className="space-y-3">
                      {(() => {
                        const selectedKeys = Object.keys(cohortMetrics).filter(
                          (k) => !k.startsWith("parent_")
                        );
                        const groupedMetrics = selectedKeys.reduce(
                          (groups, key) => {
                            const [category] = key.split(".");
                            if (!groups[category]) groups[category] = [];
                            groups[category].push(key);
                            return groups;
                          },
                          {}
                        );

                        return Object.entries(groupedMetrics).map(
                          ([category, metrics]) => (
                            <div key={category} className="space-y-2">
                              <div className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                                {category} ({metrics.length})
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {metrics.map((key) => (
                                  <span
                                    key={key}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-blue-800 rounded-md text-sm border border-blue-200 shadow-sm hover:shadow-md transition-all group"
                                  >
                                    <span className="font-medium">
                                      {key.split(".").pop()}
                                    </span>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const newCohortMetrics = {
                                          ...cohortMetrics,
                                        };
                                        delete newCohortMetrics[key];

                                        // Remove related parent states
                                        const parts = key.split(".");
                                        for (let i = 1; i < parts.length; i++) {
                                          const parentKey =
                                            "parent_" +
                                            parts.slice(0, i).join(".");
                                          if (newCohortMetrics[parentKey]) {
                                            delete newCohortMetrics[parentKey];
                                          }
                                        }

                                        setCohortMetrics(newCohortMetrics);
                                      }}
                                      className="text-blue-600 hover:text-red-600 hover:bg-red-50 rounded-full p-0.5 transition-all opacity-0 group-hover:opacity-100"
                                      title="Remove"
                                    >
                                      <svg
                                        className="w-3 h-3"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                          clipRule="evenodd"
                                        />
                                      </svg>
                                    </button>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* Enhanced Tree Component với UX tốt hơn */}
                <div className="relative border border-gray-200 rounded-lg overflow-hidden">
                  {/* Tree Header với Quick Actions */}
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-700">
                      Available Cohort Metrics
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          // Select all retention D1-D7
                          const newCohortMetrics = { ...cohortMetrics };
                          const commonRetentionDays = [
                            "D1",
                            "D3",
                            "D7",
                            "D14",
                            "D30",
                          ];
                          commonRetentionDays.forEach((day) => {
                            newCohortMetrics[`retention.${day}`] = {
                              checked: true,
                            };
                          });
                          newCohortMetrics["parent_retention"] = {
                            partialChecked: true,
                          };
                          setCohortMetrics(newCohortMetrics);
                        }}
                        className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors font-medium flex items-center gap-1"
                        title="Select common retention metrics"
                      >
                        <FaCheckCircle className="w-3 h-3" />
                        Quick Retention
                      </button>
                      <button
                        onClick={() => {
                          // Select all LTV metrics
                          const newCohortMetrics = { ...cohortMetrics };
                          const ltvDays = [
                            "total.D1",
                            "total.D3",
                            "total.D7",
                            "total.D14",
                            "total.D30",
                          ];
                          ltvDays.forEach((day) => {
                            newCohortMetrics[`ltv.${day}`] = { checked: true };
                          });
                          newCohortMetrics["parent_ltv"] = {
                            partialChecked: true,
                          };
                          setCohortMetrics(newCohortMetrics);
                        }}
                        className="px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors font-medium flex items-center gap-1"
                        title="Select common LTV metrics"
                      >
                        <FaChartLine className="w-3 h-3" />
                        Quick LTV
                      </button>
                      <button
                        onClick={() => {
                          // Select all Impression metrics (ví dụ D1, D3, D7, D14, D30)
                          const newCohortMetrics = { ...cohortMetrics };
                          const impressionDays = [
                            "total.D1",
                            "total.D3",
                            "total.D7",
                            "total.D14",
                            "total.D30",
                          ];
                          impressionDays.forEach((day) => {
                            newCohortMetrics[`impression.${day}`] = {
                              checked: true,
                            };
                          });
                          newCohortMetrics["parent_impression"] = {
                            partialChecked: true,
                          };
                          setCohortMetrics(newCohortMetrics);
                        }}
                        className="px-3 py-1.5 text-xs bg-yellow-100 text-yellow-700 rounded-md hover:bg-yellow-200 transition-colors font-medium flex items-center gap-1"
                        title="Select common Impression metrics"
                      >
                        <FaChartLine className="w-3 h-3" />
                        Quick Impression
                      </button>
                      <button
                        onClick={() => setCohortMetrics({})}
                        className="px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 transition-colors font-medium flex items-center gap-1"
                        title="Clear all selections"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Clear All
                      </button>
                    </div>
                  </div>

                  {/* Tree Component */}
                  <div className="p-4">
                    <Tree
                      selectionMode="checkbox"
                      value={treeData}
                      selectionKeys={cohortMetrics}
                      onSelectionChange={(e) => setCohortMetrics(e.value)}
                      className="w-full cohort-tree-enhanced"
                      togglerTemplate={(node, options) => (
                        <button
                          className={`
                          p-tree-toggler p-link flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200
                          ${
                            options.expanded
                              ? "bg-blue-100 text-blue-600 shadow-sm border border-blue-200"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200"
                          }
                          hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-200
                        `}
                          onClick={options.onClick}
                          title={options.expanded ? "Collapse" : "Expand"}
                        >
                          {options.expanded ? (
                            <svg
                              className="w-4 h-4"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"
                                clipRule="evenodd"
                              />
                            </svg>
                          ) : (
                            <svg
                              className="w-4 h-4"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </button>
                      )}
                      nodeTemplate={(node) => {
                        const isSelected =
                          cohortMetrics[node.key] &&
                          cohortMetrics[node.key].checked;
                        const isParent =
                          node.children && node.children.length > 0;
                        const isPartialSelected =
                          cohortMetrics[`parent_${node.key}`] &&
                          cohortMetrics[`parent_${node.key}`].partialChecked;

                        return (
                          <div
                            className={`
                          flex items-center justify-between py-3 px-3 rounded-lg transition-all duration-200 group
                          ${
                            isSelected && !isParent
                              ? "bg-blue-50 border border-blue-200 shadow-sm"
                              : "hover:bg-gray-50 border border-transparent"
                          }
                          ${isParent ? "bg-gray-50 border border-gray-200" : ""}
                        `}
                          >
                            <div className="flex items-center gap-3 flex-1">
                              {/* Custom checkbox indicator */}
                              {!isParent && (
                                <div
                                  className={`
                                w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200
                                ${
                                  isSelected
                                    ? "bg-blue-500 border-blue-500 shadow-sm"
                                    : "border-gray-300 group-hover:border-blue-300"
                                }
                              `}
                                >
                                  {isSelected && (
                                    <svg
                                      className="w-3 h-3 text-white"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                  )}
                                </div>
                              )}

                              {/* Category icon for parents */}
                              {isParent && (
                                <div
                                  className={`
                                w-6 h-6 rounded-lg flex items-center justify-center transition-colors
                                ${
                                  node.key === "retention"
                                    ? "bg-blue-100 text-blue-600"
                                    : node.key === "ltv"
                                    ? "bg-green-100 text-green-600"
                                    : "bg-blue-100 text-blue-600"
                                }
                              `}
                                >
                                  {node.key === "retention" ? (
                                    <FaUsers className="w-3 h-3" />
                                  ) : node.key === "ltv" ? (
                                    <FaChartLine className="w-3 h-3" />
                                  ) : (
                                    <FaCog className="w-3 h-3" />
                                  )}
                                </div>
                              )}

                              <div className="flex-1">
                                <span
                                  className={`
                                text-sm transition-colors
                                ${
                                  isParent
                                    ? "font-semibold text-gray-800"
                                    : isSelected
                                    ? "font-medium text-blue-700"
                                    : "text-gray-600 group-hover:text-gray-800"
                                }
                              `}
                                >
                                  {isParent
                                    ? node.label
                                    : truncateLabel
                                    ? truncateLabel(node.label, 30)
                                    : node.label}
                                </span>

                                {/* Show count for parent nodes */}
                                {isParent && isPartialSelected && (
                                  <span className="ml-2 text-xs text-gray-500">
                                    (
                                    {
                                      Object.keys(cohortMetrics).filter(
                                        (k) =>
                                          k.startsWith(node.key + ".") &&
                                          !k.startsWith("parent_")
                                      ).length
                                    }{" "}
                                    selected)
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Selected indicator */}
                            {isSelected && !isParent && (
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                                <span className="text-xs text-blue-600 font-medium">
                                  Selected
                                </span>
                              </div>
                            )}

                            {/* Partial selection indicator for parents */}
                            {isParent && isPartialSelected && (
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                                <span className="text-xs text-orange-600 font-medium">
                                  Partial
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );

        case "event":
          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
              {/* Avg Action - Sử dụng EnhancedMetricPicker */}
              <div className="bg-white rounded-lg p-5 border border-gray-200 hover:border-gray-300 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                    <FaFireAlt className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 text-base">
                      Average Actions
                    </h4>
                    <p className="text-xs text-gray-600">
                      User engagement & interaction metrics
                    </p>
                  </div>
                  {avgActionMetric.length > 0 && (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                      {avgActionMetric.length}
                    </span>
                  )}
                </div>
                <EnhancedMetricPicker
                  items={options.eventMetric}
                  selectedItems={avgActionMetric}
                  onChange={setAvgActionMetric}
                  id="avg"
                  placeholder="Select average action metrics..."
                  color="green"
                />
              </div>

              {/* Conversion Rate - Sử dụng EnhancedMetricPicker */}
              <div className="bg-white rounded-lg p-5 border border-gray-200 hover:border-gray-300 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                    <FaCheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 text-base">
                      Conversion Rate
                    </h4>
                    <p className="text-xs text-gray-600">
                      Goal completion & success metrics
                    </p>
                  </div>
                  {conversionMetric.length > 0 && (
                    <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs font-medium">
                      {conversionMetric.length}
                    </span>
                  )}
                </div>
                <EnhancedMetricPicker
                  items={options.eventMetric}
                  selectedItems={conversionMetric}
                  onChange={setConversionMetric}
                  id="cvr"
                  placeholder="Select conversion metrics..."
                  color="emerald"
                />
              </div>
            </div>
          );

        case "custom":
          return (
            <div className="animate-fadeIn">
              <div className="bg-white rounded-lg p-6 border border-gray-200 hover:border-gray-300 transition-colors max-w-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <FaCog className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 text-base">
                      Custom Metrics
                    </h4>
                    <p className="text-xs text-gray-600">
                      Business-specific measurements & KPIs
                    </p>
                  </div>
                  {customMetric.length > 0 && (
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                      {customMetric.length}
                    </span>
                  )}
                </div>
                <EnhancedMetricPicker
                  items={options.customMetric}
                  selectedItems={customMetric}
                  onChange={setCustomMetric}
                  id="custom"
                  placeholder="Select custom metrics..."
                  color="blue"
                />
              </div>
            </div>
          );

        default:
          return null;
      }
    }, [
      activeTab,
      options,
      activityMetric,
      setActivityMetric,
      cohortMetrics,
      setCohortMetrics,
      avgActionMetric,
      setAvgActionMetric,
      conversionMetric,
      setConversionMetric,
      customMetric,
      setCustomMetric,
      quickSelectRetention,
      quickSelectLTV,
      quickSelectImpression,
      treeData,
      truncateLabel,
    ]);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              Metrics Selection
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Choose the metrics you want to analyze
            </p>
          </div>
          <div className="text-sm text-gray-500">
            Total:{" "}
            {tabs.reduce((sum, tab) => sum + getSelectedCount(tab.id), 0)}{" "}
            metrics selected
          </div>
        </div>

        {/* Modern Tab Navigation */}
        <div className="relative">
          <div className="flex w-full p-1 bg-gray-100 rounded-lg">
            {tabs.map((tab, index) => {
              const isActive = activeTab === tab.id;
              const selectedCount = getSelectedCount(tab.id);

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                  relative flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md font-medium text-sm
                  transition-all duration-200 ease-out
                  ${
                    isActive
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                  }
                `}
                >
                  {/* Icon */}
                  <div
                    className={`
                  transition-colors duration-200
                  ${isActive ? "text-blue-600" : "text-gray-400"}
                `}
                  >
                    {tab.icon}
                  </div>

                  {/* Label */}
                  <span className="whitespace-nowrap">{tab.label}</span>

                  {/* Count badge */}
                  {selectedCount > 0 && (
                    <span
                      className={`
                    px-2 py-0.5 rounded-full text-xs font-medium
                    transition-colors duration-200
                    ${
                      isActive
                        ? "bg-blue-100 text-blue-700"
                        : "bg-gray-200 text-gray-600"
                    }
                  `}
                    >
                      {selectedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Animated underline */}
          <div className="absolute bottom-1 left-1 right-1 h-0.5 overflow-hidden rounded-full">
            <div
              className={`
              h-full transition-transform duration-300 ease-out bg-blue-500
              ${
                activeTab === "default"
                  ? "transform translate-x-0"
                  : activeTab === "event"
                  ? "transform translate-x-full"
                  : "transform translate-x-[200%]"
              }
            `}
              style={{ width: "33.333%" }}
            />
          </div>
        </div>

        {/* Tab Description */}
        <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-600">
            {tabs.find((tab) => tab.id === activeTab)?.description}
          </p>
          <div className="mt-2 text-xs text-gray-500">
            <span className="font-medium">
              {getSelectedCount(activeTab)} metrics selected
            </span>
          </div>
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">{renderTabContent()}</div>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison để tránh re-render không cần thiết
    return (
      prevProps.options === nextProps.options &&
      prevProps.treeData === nextProps.treeData &&
      prevProps.cohortMetrics === nextProps.cohortMetrics &&
      prevProps.activityMetric === nextProps.activityMetric &&
      prevProps.avgActionMetric === nextProps.avgActionMetric &&
      prevProps.conversionMetric === nextProps.conversionMetric &&
      prevProps.customMetric === nextProps.customMetric
    );
  }
);

MetricsSelectionTabs.displayName = "MetricsSelectionTabs";

const formatLocalDate = (date) => {
  const d = new Date(date);
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
};

function AbTestNewTicket({ currentTicket, onClose, filters, fetchingFilters }) {
  const navigate = useNavigate();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const gameId = () => {
    if (currentTicket) {
      return currentTicket.project.id;
    }
    if (selectedGame) {
      return selectedGame.id;
    } else {
      return null;
    }
  };
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [showFilterBoard, setShowFilterBoard] = useState(false);
  const [error, setError] = useState(null);
  const current = useMemo(() => {
    return {
      dataSource: currentTicket?.data_source || "ingame",
      activityMetric: currentTicket?.activity_metric_id
        ? currentTicket.activity_metric_id.split(",")
        : [],
      cohortMetric:
        currentTicket && currentTicket.cohort_metrics
          ? currentTicket.cohort_metrics.split(",").reduce((o, v) => {
              o[v] = { checked: true };
              const names = v.split(".");
              const parents = [];
              for (let i = 0; i < names.length - 1; i++) {
                if (i == 0) {
                  parents.push(names[i]);
                } else {
                  parents.push(parents[i - 1] + "." + names[i]);
                }
              }
              parents.map((v) => {
                o["parent_" + v] = { partialChecked: true };
              });
              return o;
            }, {})
          : {},
      avgActionMetric:
        currentTicket && currentTicket.avg_action_metric_id
          ? currentTicket.avg_action_metric_id.split(",")
          : [],
      conversionMetric:
        currentTicket && currentTicket.conversion_metric_id
          ? currentTicket.conversion_metric_id.split(",")
          : [],
      customMetric:
        currentTicket && currentTicket.custom_metric_id
          ? currentTicket.custom_metric_id.split(",")
          : [],
    };
  }, [currentTicket]);

  const itemOptionMapper = (item) => {
    return { value: item, label: item };
  };
  const options = useMemo(() => {
    return {
      dataSource: ["ingame", "mmp"],
      activityMetric: filters.activity_metric
        ? filters.activity_metric.map((obj) => {
            return { id: obj.metric_id, name: obj.metric_name };
          })
        : [],
      eventMetric: filters.event_metric
        ? filters.event_metric.map((obj) => {
            return { id: obj.event_id, name: obj.event_name };
          })
        : [],
      customMetric: filters.custom_metric
        ? filters.custom_metric.map((obj) => {
            return { id: obj.metric_id, name: obj.metric_name };
          })
        : [],
    };
  }, [filters]);

  // Data source is fixed as 'ingame'
  const dataSource = "ingame";
  const [activityMetric, setActivityMetric] = useState(current.activityMetric);
  const [conversionMetric, setConversionMetric] = useState(
    current.conversionMetric
  );
  const [avgActionMetric, setAvgActionMetric] = useState(
    current.avgActionMetric
  );
  const [customMetric, setCustomMetric] = useState(current.customMetric);
  const [cohortMetrics, setCohortMetrics] = useState(current.cohortMetric);

  const ticketData = () => {
    const ticket = {
      project: gameId(),
      name: filterValues.reportName,

      start_date: formatLocalDate(filterValues.startDate),
      end_date: formatLocalDate(filterValues.endDate),

      date_diff: filterValues.dateDiff.join(","),
      session: filterValues.session.join(","),

      experiment: filterValues.experiment,
      variant: filterValues.variant.join(","),
      country: filterValues.country.join(","),
      version: filterValues.version.join(","),

      channel: filterValues.channel.join(","),
      campaign: filterValues.campaign.join(","),
      adgroup: filterValues.adgroup.join(","),
      creative: filterValues.creative.join(","),

      include_segment: filterValues.includeSegment.join(","),
      exclude_segment: filterValues.excludeSegment.join(","),
      segment_date_diff: filterValues.segmentDateDiff,
      exclude_invalid_users: filterValues.excludeInvalidUsers?.join(",") || "",

      metric_class: filterValues.metricClass,
      baseline: filterValues.baseline,
      significant_interval: filterValues.significantInterval,

      data_source: dataSource,

      date_metrics: options.activityMetric
        .filter((item) => activityMetric.includes(item.id))
        .map((item) => item.name)
        .join(","),
      activity_metric_id: activityMetric.join(","),
      conversion_metrics: options.eventMetric
        .filter((item) => conversionMetric.includes(item.id))
        .map((item) => item.name)
        .join(","),
      conversion_metric_id: conversionMetric.join(","),
      avg_action_metrics: options.eventMetric
        .filter((item) => avgActionMetric.includes(item.id))
        .map((item) => item.name)
        .join(","),
      avg_action_metric_id: avgActionMetric.join(","),
      custom_metrics: options.customMetric
        .filter((item) => customMetric.includes(item.id))
        .map((item) => item.name)
        .join(","),
      custom_metric_id: customMetric.join(","),

      cohort_metrics: Object.keys(cohortMetrics)
        .filter((v) => !v.startsWith("parent_"))
        .join(","),
    };
    let change = false;
    Object.entries(ticket).forEach(([key, value]) => {
      if (currentTicket && currentTicket[key] != value) {
        // console.log(key);
        // console.log(currentTicket[key]);
        // console.log(value);
        change = true;
      }
    });
    // Debug: Log values to console
    console.log("Debug validation:");
    console.log("ticket.name:", ticket.name, "type:", typeof ticket.name);
    console.log(
      "ticket.experiment:",
      ticket.experiment,
      "type:",
      typeof ticket.experiment
    );
    console.log("filterValues.reportName:", filterValues.reportName);
    console.log("filterValues.experiment:", filterValues.experiment);

    // Validate required fields
    const reportNameValid = ticket.name && ticket.name.trim() !== "";
    const experimentValid =
      ticket.experiment && ticket.experiment.trim() !== "";

    console.log("reportNameValid:", reportNameValid);
    console.log("experimentValid:", experimentValid);

    if (!reportNameValid || !experimentValid) {
      const missingFields = [];
      if (!reportNameValid) missingFields.push("Report name");
      if (!experimentValid) missingFields.push("Experiment");

      alert(`Please fill in all required fields: ${missingFields.join(", ")}.`);
      return {
        ticket: ticket,
        validate: false,
        message: "CANCEL",
      };
    }
    if (!change && currentTicket) {
      return {
        ticket: ticket,
        validate: true,
        message: "CANCEL",
      };
    }
    return {
      ticket: ticket,
      validate: true,
      message: "OK",
    };
  };

  const createTicket = async (data) => {
    try {
      setCreatingTicket(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData);
        return;
      }
      const result = await response.json();

      // redirect to the ticket page
      if (result && result.id) {
        onClose({ status: "CREATED" });
        navigate(`/${selectedGame.id}/ab-test-advanced-analysis/${result.id}`);
      }
    } catch (error) {
      console.error("Error creating ticket:", error);
    } finally {
      setCreatingTicket(false);
    }
  };
  // Sửa custom report
  const editTicket = async (data) => {
    try {
      setCreatingTicket(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket/${currentTicket.id}`;
      const token = localStorage.getItem("userToken");
      const response = await fetch(url_builder, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData);
        return;
      }
      const result = await response.json();
      if (result && result.id) {
        onClose({ status: "EDITED" });
      }
    } catch (error) {
      setError(error);
      console.error("Error editing ticket:", error);
    } finally {
      setCreatingTicket(false);
    }
  };
  const onSave = () => {
    if (fetchingFilters) {
      return;
    }

    // Debug: Log all filterValues before validation
    console.log("All filterValues before validation:", filterValues);

    const data = ticketData();
    if (!data.validate) {
      return;
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" });
      return;
    }
    console.log("data:", data);
    if (currentTicket) {
      editTicket(data.ticket);
    } else {
      createTicket(data.ticket);
    }
  };
  
  // Permission gating
  const userProfile = useSelector(state => state.user.userProfile);
  const isAdmin = userProfile?.role === 'Administrator';
  const pageRole = (userProfile?.permissions || {})['ab_custom'];
  const canFilter = isAdmin || ['curate', 'editor', 'admin'].includes(pageRole);
  const canCreate = isAdmin || ['editor', 'admin'].includes(pageRole);
  const isCreating = !currentTicket;
  const canSave = isCreating ? canCreate : canFilter;

  useEffect(() => {
    if (filterValues.variant.length == 0) {
      const v = filters.variant || [];
      handleValueChange("variant", v);
      handleValueChange("baseline", v.includes("0") ? "0" : v[0]);
      handleValueChange("significantInterval", 0.05);
    }
  }, [filters]);

  // Helper to truncate long option labels - memoized
  const truncateLabel = useCallback(
    (label, maxLen = 20) =>
      label && label.length > maxLen ? label.slice(0, maxLen) + "..." : label,
    []
  );

  // Helper to get yesterday and 7 days before - memoized
  const getDefaultDates = useCallback(() => {
    const end = new Date();
    end.setDate(end.getDate() - 1); // yesterday
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7 days before yesterday
    return { startDate: start, endDate: end };
  }, []);

  // State for each filter value - Memoized initialization
  const [filterValues, setFilterValues] = useState(() => {
    const { startDate, endDate } = getDefaultDates();
    return {
      startDate: currentTicket?.start_date
        ? new Date(currentTicket.start_date)
        : startDate,
      endDate: currentTicket?.end_date
        ? new Date(currentTicket.end_date)
        : endDate,
      dateDiff: (currentTicket?.date_diff || "")
        .split(",")
        .filter((x) => x != ""),
      session: (currentTicket?.session || "").split(",").filter((x) => x != ""),

      experiment: currentTicket?.experiment || "",
      variant: (currentTicket?.variant || "").split(",").filter((x) => x != ""),
      version: (currentTicket?.version || "").split(",").filter((x) => x != ""),
      country: (currentTicket?.country || "").split(",").filter((x) => x != ""),

      channel: (currentTicket?.channel || "").split(",").filter((x) => x != ""),
      campaign: (currentTicket?.campaign || "")
        .split(",")
        .filter((x) => x != ""),
      adgroup: (currentTicket?.adgroup || "").split(",").filter((x) => x != ""),
      creative: (currentTicket?.creative || "")
        .split(",")
        .filter((x) => x != ""),

      includeSegment: (currentTicket?.include_segment || "")
        .split(",")
        .filter((x) => x != ""),
      excludeSegment: (currentTicket?.exclude_segment || "")
        .split(",")
        .filter((x) => x != ""),
      segmentDateDiff: currentTicket?.segment_date_diff,
      excludeInvalidUsers: (currentTicket?.exclude_invalid_users || "")
        .split(",")
        .filter((x) => x != ""),

      metricClass: currentTicket?.metric_class || "mean",
      baseline: currentTicket?.baseline,
      significantInterval: currentTicket?.significant_interval || 0.05,

      reportName: currentTicket?.name || "",
    };
  });

  // Handle filter value change - Optimized với useCallback
  const handleValueChange = useCallback((key, value) => {
    setFilterValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  // Memoized active filters calculation để tránh recompute
  const activeFiltersDisplay = useMemo(() => {
    const filterDisplayNames = {
      dateDiff: "Date Diff",
      session: "Session",
      experiment: "Experiment",
      variant: "Variant",
      version: "Version",
      country: "Country",
      channel: "Channel",
      campaign: "Campaign",
      adgroup: "Adgroup",
      creative: "Creative",
      includeSegment: "Include Event",
      excludeSegment: "Exclude Event",
      segmentDateDiff: "Segment Date Diff",
      metricClass: "Metric Class",
      baseline: "Baseline",
      significantInterval: "Significant Interval",
    };

    const activeFilters = [];
    Object.entries(filterValues).forEach(([key, value]) => {
      if (key === "reportName" || key === "startDate" || key === "endDate")
        return;
      const displayName = filterDisplayNames[key] || key;
      if (Array.isArray(value) && value.length > 0) {
        activeFilters.push(`${displayName}: ${value.join(", ")}`);
      } else if (value && !Array.isArray(value)) {
        activeFilters.push(`${displayName}: ${value}`);
      }
    });

    // Add date range
    if (filterValues.startDate && filterValues.endDate) {
      const start = formatLocalDate(filterValues.startDate);
      const end = formatLocalDate(filterValues.endDate);
      activeFilters.unshift(`Date: ${start} → ${end}`);
    }

    if (activeFilters.length === 0) {
      return <span className="text-sm text-gray-500">No filters applied</span>;
    }

    const shown = activeFilters.slice(0, 5);
    const hiddenCount = activeFilters.length - shown.length;

    return (
      <>
        {shown.map((filter, i) => (
          <span
            key={i}
            className="bg-blue-100 text-blue-700 rounded px-2 py-1 text-xs"
          >
            {filter}
          </span>
        ))}
        {hiddenCount > 0 && (
          <span className="bg-gray-200 text-gray-700 rounded px-2 py-1 text-xs">
            +{hiddenCount} more
          </span>
        )}
      </>
    );
  }, [filterValues]);

  useEffect(() => {
    if (onClose) {
      if (typeof onClose === "function") {
        if (currentTicket && currentTicket.isEdit) {
          // Nếu vừa sửa xong thì refresh lại bảng
          onClose({ status: "EDITED" });
        }
      }
    }
  }, [currentTicket]);

  return (
    <div className="filter-board fixed inset-0 z-[30] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div
        className="absolute z-[-1] w-full h-full"
        onClick={() => onClose({ status: "CANCEL" })}
      ></div>
      <div
        className="relative mx-auto rounded-2xl shadow-2xl overflow-hidden bg-white border border-gray-200"
        style={{
          width: "95vw",
          maxWidth: "1550px",
          height: "98vh",
          maxHeight: "900px",
          minHeight: "600px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 md:px-6 py-4 md:py-5 border-b border-gray-200 bg-white">
          <h1 className="text-lg md:text-2xl font-bold text-black tracking-tight">
            {currentTicket ? "Edit Report Filters" : "Create New Report"}
          </h1>
          <Button
            icon="pi pi-times"
            className="p-button-rounded p-button-text text-black hover:bg-gray-100"
            onClick={() => onClose({ status: "CANCEL" })}
            aria-label="Close"
          />
        </div>
        {/* Content */}
        <div className="flex flex-col gap-4 md:gap-6 px-2 md:px-6 py-4 md:py-6 overflow-y-auto flex-1 text-black bg-white">
          <div className="w-[900px]">
            <div className="flex items-center mb-4">
              <InputText
                value={filterValues.reportName}
                onChange={(e) =>
                  handleValueChange("reportName", e.target.value)
                }
                placeholder="Report name*"
              />
            </div>
            <div className="flex items-center gap-4 mb-4">
              <Button
                label="More Filters"
                icon="pi pi-filter"
                className="p-button-outlined"
                onClick={() => setShowFilterBoard(true)}
              />
              <div className="flex flex-wrap gap-2 items-center">
                {activeFiltersDisplay}
              </div>
            </div>

            {showFilterBoard && (
              <MyFilterBoard
                savedFilterValues_={filterValues}
                onClose={(result) => {
                  console.log("MyFilterBoard onClose result:", result);
                  console.log(
                    "MyFilterBoard result.data keys:",
                    result.data ? Object.keys(result.data) : "No data"
                  );
                  setShowFilterBoard(false);
                  if (
                    (result.status === "SAVED" || result.status === "OK") &&
                    result.data
                  ) {
                    console.log("Setting filterValues to:", result.data);
                    console.log(
                      "Current filterValues before merge:",
                      filterValues
                    );

                    // Merge with existing filterValues to preserve all fields
                    setFilterValues((prev) => {
                      const merged = {
                        ...prev,
                        ...result.data,
                      };

                      // Ensure critical fields are not lost
                      if (!merged.reportName && prev.reportName) {
                        merged.reportName = prev.reportName;
                        console.log("Preserved reportName:", prev.reportName);
                      }
                      if (!merged.experiment && prev.experiment) {
                        merged.experiment = prev.experiment;
                        console.log("Preserved experiment:", prev.experiment);
                      }

                      console.log("Final merged filterValues:", merged);
                      return merged;
                    });
                  }
                }}
                filters={filters}
                fetchingFilters={fetchingFilters}
                fullscreen={true}
                showDatePicker={true}
                keyDateFilterType="install"
                tabs_={{
                  "User segment": [
                    "includeSegment",
                    "excludeSegment",
                    "segmentDateDiff",
                    "excludeInvalidUsers",
                  ],
                  "Calculation properties": [
                    "significantInterval",
                    "baseline",
                    "metricClass",
                  ],
                }}
                localKey={null}
              />
            )}
          </div>
          {/* Metrics Selection: Modern Tabbed Interface */}
          <MetricsSelectionTabs
            options={options}
            treeData={treeData}
            cohortMetrics={cohortMetrics}
            setCohortMetrics={setCohortMetrics}
            activityMetric={activityMetric}
            setActivityMetric={setActivityMetric}
            avgActionMetric={avgActionMetric}
            setAvgActionMetric={setAvgActionMetric}
            conversionMetric={conversionMetric}
            setConversionMetric={setConversionMetric}
            customMetric={customMetric}
            setCustomMetric={setCustomMetric}
            togglerTemplate={togglerTemplate}
            truncateLabel={truncateLabel}
          />
          {/* Actions */}
          <div className="flex flex-col sm:flex-row justify-end gap-2 md:gap-4 pt-2 md:pt-4 border-t border-gray-200">
            <Button
              label="Cancel"
              className="p-button-rounded p-button-text text-black hover:bg-gray-100"
              onClick={() => onClose({ status: "CANCEL" })}
            />
            <Button
              onClick={onSave}
              disabled={creatingTicket || !canSave}
              label={
                fetchingFilters
                  ? "Loading..."
                  : creatingTicket
                  ? "Saving..."
                  : currentTicket
                  ? "Save Ticket"
                  : "Create Ticket"
              }
              className="bg-black text-white font-semibold px-6 py-2 rounded-lg shadow hover:bg-gray-800 transition"
            />
          </div>
          {!canSave && (
            <div className="mt-2 text-xs text-gray-500">
              You don't have permission to {isCreating ? 'create' : 'modify'} this ticket.
            </div>
          )}
        </div>
        {/* Error Message */}
        {error && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-full max-w-md">
            <ErrorMessage
              message={error}
              onClose={() => setError(null)}
              duration={10000}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default AbTestNewTicket;
