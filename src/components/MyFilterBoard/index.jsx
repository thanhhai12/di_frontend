import { useState, useEffect, useMemo, useCallback, memo } from "react";
import { Checkbox } from "primereact/checkbox";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Tooltip } from "primereact/tooltip";
import MyDateRangePicker from "../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import {
  FaCheckCircle,
  FaFilter,
  FaCalendarAlt,
  FaImages,
  FaGlobe,
  FaCode,
  FaPlay,
  FaHashtag,
  FaChartLine,
  FaBraille,
  FaClock,
  FaBullhorn,
  FaImage,
  FaSortNumericUp,
  FaUserMinus,
  FaInfoCircle,
  FaTimes,
  FaCalculator,
  FaRuler,
  FaBalanceScale,
} from "react-icons/fa";
import { MdOutlineSegment } from "react-icons/md";
import { InputText } from "primereact/inputtext";
import { VirtualScroller } from "primereact/virtualscroller";
import { motion, AnimatePresence } from "framer-motion";
import InsetSpinner from "@/components/InsetSpinner";
import ErrorMessage from "@/components/ErrorMessage";

/**
 * @typedef {Object} FilterOption
 * @property {string} value - The option value
 * @property {string} label - The option display label
 * @property {string} [type] - Optional type categorization
 * @property {boolean} [isCustom] - Whether this is a custom option
 */

/**
 * @typedef {Object} FilterGroup
 * @property {string} key - Unique identifier for the filter group
 * @property {string} label - Display label for the filter group
 * @property {JSX.Element} icon - React icon component
 * @property {string} [type] - Filter type (single, number, dateRange)
 */

/**
 * @typedef {Object} LocalKey
 * @property {string} filterValue - Key for filter values in localStorage
 * @property {string} filterId - Key for filter ID in localStorage
 */

/**
 * @typedef {Object} MyFilterBoardProps
 * @property {Object} [savedFilterValues_] - Pre-saved filter values
 * @property {string[]} [keepFilterKeys] - Filter keys to preserve during operations
 * @property {function} onClose - Callback function when board is closed
 * @property {LocalKey} [localKey] - Keys for localStorage operations
 * @property {Object} filters - Available filter options from API
 * @property {boolean} [fetchingFilters] - Whether filters are being fetched
 * @property {boolean} [fullscreen] - Whether to display in fullscreen modal
 * @property {Object} [tabs_] - Custom tabs configuration (auto-merges with defaults and auto-detects features)
 * @property {string[]} [hideTabs_] - Array of tab names to hide from the interface
 * @property {"activity"|"install"} [keyDateFilterType] - Primary date filter type
 */

// Constants for filter options
/** @type {FilterOption[]} */
const DEFAULT_DATE_OPTIONS = [...Array(30)].map((_, idx) => ({
  value: String(idx),
  label: String(idx),
}));

/** @type {FilterOption[]} */
const METRIC_CLASS_OPTIONS = [
  { value: "mean", label: "Mean" },
  { value: "median", label: "Median" },
];

/** @type {FilterOption[]} */
const DATE_FILTER_OPTIONS = [
  { value: "activity", label: "Activity Date" },
  { value: "install", label: "Install Date" },
];

/** @type {FilterOption[]} */
const VALID_USERS_OPTIONS = [
  {
    value: "user_contain_first_open",
    label: "Users without first_open event",
    description: "Exclude users who don't have a recorded first_open event",
  },
  {
    value: "user_multi_ab_experiment",
    label: "Multiple AB Experiments",
    description: "Exclude users participating in multiple A/B tests",
  },
  {
    value: "user_multi_variant",
    label: "Multiple Variants",
    description:
      "Exclude users exposed to multiple variants but in same experiment",
  },
  {
    value: "user_success_config",
    label: "Users without Successful Config Load",
    description: "Exclude users who successfully loaded remote config",
  },
  {
    value: "non_multi_user_id",
    label: "Multi User ID",
    description: "Select how to handle users with duplicate or shared user IDs",
  },
  {
    value: "valid_country_user",
    label: "Invalid Country Users",
    description: "Select how to handle users with valid country information",
  },
];

/**
 * Export VALID_USERS_OPTIONS for use in other components
 * This ensures consistency between MyFilterBoard and SingleFilterSelector
 */
export { VALID_USERS_OPTIONS };

/**
 * Export DEFAULT_DATE_OPTIONS for dateDiff and session filters
 */
export { DEFAULT_DATE_OPTIONS };

/**
 * Export METRIC_CLASS_OPTIONS for metricClass filter
 */
export { METRIC_CLASS_OPTIONS };

// Filter key to label and icon mapping config
const FILTER_CONFIG_DATA = {
  dateDiff: {
    label: "Date Diff",
    iconComponent: FaSortNumericUp,
    iconClass: "text-blue-400",
  },
  session: {
    label: "Session",
    iconComponent: FaClock,
    iconClass: "text-green-400",
  },
  experiment: {
    label: "Exp.",
    iconComponent: FaPlay,
    iconClass: "text-orange-400",
    type: "single",
  },
  variant: {
    label: "Variant",
    iconComponent: FaCode,
    iconClass: "text-purple-400",
  },
  version: {
    label: "Version",
    iconComponent: FaHashtag,
    iconClass: "text-indigo-400",
  },
  country: {
    label: "Country",
    iconComponent: FaGlobe,
    iconClass: "text-yellow-400",
  },
  channel: {
    label: "Channel",
    iconComponent: FaBullhorn,
    iconClass: "text-pink-400",
  },
  campaign: {
    label: "Campaign",
    iconComponent: FaChartLine,
    iconClass: "text-indigo-400",
  },
  adgroup: {
    label: "Adgroup",
    iconComponent: FaImages,
    iconClass: "text-teal-400",
  },
  creative: {
    label: "Creative",
    iconComponent: FaImage,
    iconClass: "text-orange-400",
  },
  includeSegment: {
    label: "Include event",
    iconComponent: FaBraille,
    iconClass: "text-blue-400",
  },
  excludeSegment: {
    label: "Exclude event",
    iconComponent: FaBraille,
    iconClass: "text-red-400",
  },
  segmentDateDiff: {
    label: "Date diff",
    iconComponent: FaCalendarAlt,
    iconClass: "text-gray-400",
    type: "number",
  },
  excludeInvalidUsers: {
    label: "Exclude invalid users",
    iconComponent: FaUserMinus,
    iconClass: "text-blue-400",
  },
  optDateFilters: {
    label: "Optional Date Range",
    iconComponent: FaCalendarAlt,
    iconClass: "text-purple-400",
    type: "dateRange",
  },
  metricClass: {
    label: "Metric class",
    iconComponent: FaCalculator,
    iconClass: "text-blue-400",
    type: "single",
  },
  baseline: {
    label: "Baseline",
    iconComponent: FaBalanceScale,
    iconClass: "text-red-400",
    type: "single",
  },
  significantInterval: {
    label: "Significant interval",
    iconComponent: FaRuler,
    iconClass: "text-gray-400",
    type: "number",
  },
};

/**
 * Get filter configuration with React icons (HMR-compatible)
 * @returns {Object<string, FilterGroup>} Filter configuration object
 */
export const getFilterConfig = () => {
  const config = {};
  Object.entries(FILTER_CONFIG_DATA).forEach(([key, value]) => {
    const { iconComponent: IconComponent, iconClass, ...rest } = value;
    config[key] = {
      ...rest,
      icon: <IconComponent className={iconClass} />,
    };
  });
  return config;
};

/**
 * Custom hook for debouncing values to improve performance
 * @param {any} value - Value to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {any} Debounced value
 */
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

/**
 * Helper function to get default date range (yesterday and 7 days before)
 * @returns {{startDate: Date, endDate: Date}} Default date range object
 */
const getDefaultDates = () => {
  const end = new Date();
  end.setDate(end.getDate() - 1); // yesterday
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 days before yesterday
  return { startDate: start, endDate: end };
};

// Memoized components for better performance
const CheckboxItem = memo(
  ({ opt, value, filterKey, disabled, onCheckboxChange }) => (
    <label className="flex items-center gap-2 cursor-pointer rounded hover:bg-blue-50 px-2 py-1 transition w-full">
      <Checkbox
        checked={Array.isArray(value) && value.includes(opt.value)}
        onChange={(e) =>
          onCheckboxChange(filterKey, opt.value, e.target.checked)
        }
        disabled={disabled}
        className="accent-blue-500"
      />
      <span className="truncate max-w-[180px]" title={opt.label}>
        {opt.label}
      </span>
      {opt.isCustom && <span className="ml-2 text-xs text-blue-200">New</span>}
    </label>
  )
);

CheckboxItem.displayName = "CheckboxItem";

const RadioItem = memo(({ opt, value, filterKey, disabled, onValueChange }) => (
  <label className="flex items-center gap-2 cursor-pointer rounded hover:bg-blue-50 px-2 py-1 transition">
    <input
      type="radio"
      name={`radio-${filterKey}`}
      checked={value === opt.value}
      onClick={() => {
        if (value === opt.value) {
          onValueChange(filterKey, null);
        }
      }}
      onChange={() => onValueChange(filterKey, opt.value)}
      disabled={disabled}
      className="accent-blue-500"
    />
    <span className="truncate max-w-[200px]" title={opt.label}>
      {opt.label}
    </span>
    {value === opt.value && <FaCheckCircle className="text-blue-400 ml-2" />}
    {opt.isCustom && <span className="ml-2 text-xs text-gray-500">New</span>}
  </label>
));

RadioItem.displayName = "RadioItem";

const GroupHeader = memo(({ item, onToggle, expanded }) => (
  <button
    type="button"
    className="flex items-center gap-2 px-2 py-1 rounded font-semibold text-gray-700 bg-gray-50 hover:bg-blue-50 transition w-full"
    onClick={() => onToggle(item.groupType)}
  >
    <span
      className={
        item.groupType === "custom" ? "text-pink-500" : "text-blue-500"
      }
    >
      {expanded ? "▼" : "▶"}
    </span>
    <span>{item.label}</span>
  </button>
));

GroupHeader.displayName = "GroupHeader";

// Enhanced ValidUsers component with simplified design
const ExcludeInvalidUsersItem = memo(
  ({ option, value, onValidUsersChange, disabled }) => {
    // Check if this validation rule is enabled (excluded)
    const isExcluded = Array.isArray(value) && value.includes(option.value);

    return (
      <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-1 rounded transition-all duration-200">
        <Checkbox
          inputId={`valid-users-${option.value}`}
          value={option.value}
          onChange={() => onValidUsersChange(option.value, !isExcluded)}
          checked={isExcluded}
          disabled={disabled}
        />
        <div className="flex items-center gap-2 flex-1">
          <span className="font-medium text-gray-800 text-sm">
            {option.label}
          </span>
          {option.description && (
            <FaInfoCircle
              className="text-gray-400 cursor-help"
              size="12"
              data-pr-tooltip={option.description}
              data-pr-position="top"
              data-pr-at="center top-2"
            />
          )}
        </div>
      </label>
    );
  }
);

ExcludeInvalidUsersItem.displayName = "ExcludeInvalidUsersItem";

/**
 * MyFilterBoard Component
 *
 * A comprehensive filter management component that provides a tabbed interface
 * for configuring various data filters. Automatically detects required features
 * from the tabs configuration for intelligent behavior.
 *
 * Features:
 * - Tabbed filter organization with customizable tabs (auto-merges with defaults)
 * - Tab visibility control: hide specific tabs using hideTabs_ prop
 * - Auto-detection of features from tabs_ configuration:
 *   - Secondary date filters: enabled if any tab contains "optDateFilters"
 *   - User validations: enabled if any tab contains "excludeInvalidUsers"
 * - Smart tab merging: custom tabs override defaults, missing tabs use defaults
 * - Multiple filter types: single select, multi-select, date ranges, numeric inputs
 * - Real-time search and filtering of options
 * - Custom value addition support
 * - User validation filters with detailed descriptions
 * - Primary and secondary date range support
 * - Local storage integration for filter persistence
 * - Full responsive design with mobile support
 * - Accessibility features and keyboard navigation
 * - Animation support with framer-motion
 *
 * @component
 * @param {MyFilterBoardProps} props - Component properties
 * @returns {JSX.Element} The MyFilterBoard component
 *
 */

const MyFilterBoard = memo(function MyFilterBoard({
  savedFilterValues_,
  keepFilterKeys = [],
  onClose,
  localKey,
  filters,
  fetchingFilters,
  fullscreen = true,
  tabs_ = {
    "General filters": [
      "dateDiff",
      "session",
      "experiment",
      "variant",
      "version",
      "country",
      "optDateFilters",
    ],
    "MKT filters": ["channel", "campaign", "adgroup", "creative"],
    "User segment": ["includeSegment", "excludeSegment", "segmentDateDiff"],
  },
  hideTabs_ = [],
  keyDateFilterType = "activity",
}) {
  // Memoize filter config to prevent recreation on every render (HMR-compatible)
  const filterConfigMemo = useMemo(() => getFilterConfig(), []);

  // Default tabs configuration
  const defaultTabs = useMemo(
    () => ({
      "General filters": [
        "dateDiff",
        "session",
        "experiment",
        "variant",
        "version",
        "country",
        "optDateFilters",
      ],
      "MKT filters": ["channel", "campaign", "adgroup", "creative"],
      "User segment": ["includeSegment", "excludeSegment", "segmentDateDiff"],
    }),
    []
  );

  // Merge custom tabs with defaults (custom tabs override defaults)
  const mergedTabs = useMemo(() => {
    return { ...defaultTabs, ...tabs_ };
  }, [defaultTabs, tabs_]);

  // Auto-detect features from merged tabs configuration
  const showSecondaryDateFilter = useMemo(() => {
    return Object.values(mergedTabs).some((filterKeys) =>
      filterKeys.includes("optDateFilters")
    );
  }, [mergedTabs]);

  const showUserValidations = useMemo(() => {
    return Object.values(mergedTabs).some((filterKeys) =>
      filterKeys.includes("excludeInvalidUsers")
    );
  }, [mergedTabs]);
  // Store search value per filter key with debouncing
  const [searchMap, setSearchMap] = useState({});
  const debouncedSearchMap = useDebounce(searchMap, 300);

  // Track custom values per filter key
  const [customValues, setCustomValues] = useState({});
  const [error, setError] = useState(null);

  const savedFilterValues = useMemo(
    () =>
      savedFilterValues_ ||
      (localKey?.filterValue
        ? JSON.parse(localStorage.getItem(localKey.filterValue) || "{}")
        : {}),
    [savedFilterValues_, localKey?.filterValue]
  );

  const [expandedEventGroups, setExpandedEventGroups] = useState({
    default: true,
    custom: true,
  });

  const tabs = useMemo(() => {
    const allTabs = Object.keys(mergedTabs);
    return allTabs.filter(tabName => !hideTabs_.includes(tabName));
  }, [mergedTabs, hideTabs_]);

  // State for each filter value - moved before tabFilterGroups to avoid circular dependency
  const [filterValues, setFilterValues] = useState(() => {
    const { startDate, endDate } = getDefaultDates();
    const initialValues = {};
    for (const key of Object.keys(savedFilterValues || {})) {
      initialValues[key] = savedFilterValues[key];
    }

    // New architecture: startDate/endDate are always primary, optStartDate/optEndDate are always optional
    // Primary dates (always stored in startDate/endDate)
    initialValues.startDate = savedFilterValues?.startDate
      ? new Date(savedFilterValues.startDate)
      : startDate;
    initialValues.endDate = savedFilterValues?.endDate
      ? new Date(savedFilterValues.endDate)
      : endDate;

    // Optional secondary dates (always stored in optStartDate/optEndDate)
    initialValues.optStartDate = savedFilterValues?.optStartDate
      ? new Date(savedFilterValues.optStartDate)
      : null;
    initialValues.optEndDate = savedFilterValues?.optEndDate
      ? new Date(savedFilterValues.optEndDate)
      : null;

    // keyDateFilterType only affects labels, not data storage
    // Handle null case properly
    initialValues.keyDateFilterType =
      savedFilterValues?.keyDateFilterType !== undefined
        ? savedFilterValues.keyDateFilterType
        : keyDateFilterType;
    return initialValues;
  });

  // Define filter groups for each tab
  const tabFilterGroups = useMemo(() => {
    const currentKeyDateFilterType =
      filterValues.keyDateFilterType || keyDateFilterType;

    // Helper function to create filter group from key
    const createFilterGroup = (key) => {
      const config = filterConfigMemo[key];
      if (!config) {
        console.warn(`Filter config not found for key: ${key}`);
        return null;
      }

      let group = {
        key,
        label: config.label,
        icon: config.icon,
      };

      if (config.type) {
        group.type = config.type;
      }

      // Handle special cases
      if (key === "optDateFilters") {
        // Determine the label for the optional date range filter
        const optionalDateRangeLabel =
          currentKeyDateFilterType === "activity"
            ? "Install Date"
            : "Activity Date";
        group.label = optionalDateRangeLabel;
      }

      return group;
    };

    // Build tab groups from the merged tabs configuration, excluding hidden tabs
    const tabGroups = [];
    for (const [tabName, filterKeys] of Object.entries(mergedTabs)) {
      // Skip hidden tabs
      if (hideTabs_.includes(tabName)) {
        continue;
      }

      const tabGroup = [];

      for (const key of filterKeys) {
        // Handle conditional filters
        if (key === "optDateFilters" && !showSecondaryDateFilter) {
          continue;
        }
        if (key === "excludeInvalidUsers" && !showUserValidations) {
          continue;
        }

        const group = createFilterGroup(key);
        if (group) {
          tabGroup.push(group);
        }
      }

      tabGroups.push(tabGroup);
    }

    return tabGroups;
  }, [
    mergedTabs,
    filterValues.keyDateFilterType,
    keyDateFilterType,
    showSecondaryDateFilter,
    showUserValidations,
    hideTabs_,
  ]);

  // State for selected filter group in each tab
  const [activeTab, setActiveTab] = useState(0);
  const [selectedGroupIdx, setSelectedGroupIdx] = useState(() =>
    Array(tabs.length).fill(0)
  );

  // Update selectedGroupIdx when tabs length changes
  useEffect(() => {
    setSelectedGroupIdx((prev) => {
      const newLength = tabs.length;
      if (prev.length !== newLength) {
        return Array(newLength).fill(0);
      }
      return prev;
    });
  }, [tabs.length]);

  const currentKey = useMemo(
    () => tabFilterGroups[activeTab]?.[selectedGroupIdx[activeTab]]?.key,
    [tabFilterGroups, activeTab, selectedGroupIdx]
  );

  // Map filter key to options with memoization
  const getOptionsLabelValue = useCallback(
    (key) => {
      if (["includeSegment", "excludeSegment", "event"].includes(key)) {
        const events = (filters.event_metric || []).map((item) => ({
          value: item.event_id,
          label: item.event_name,
        }));
        const custom_events = (filters.custom_metric || []).map((item) => ({
          value: item.metric_id,
          label: item.metric_name,
          type: "custom",
        }));
        return events.concat(custom_events);
      }

      if (key === "customEvent") {
        return (filters.custom_metric || []).map((item) => ({
          value: item.metric_id,
          label: item.metric_name,
        }));
      }

      if (["dateDiff", "session"].includes(key)) {
        return DEFAULT_DATE_OPTIONS;
      }

      if (key === "segmentDateDiff") {
        return []; // Number input, no predefined options
      }

      if (key === "significantInterval") {
        return [];
      }

      if (key === "metricClass") {
        return METRIC_CLASS_OPTIONS;
      }

      if (key === "baseline") {
        const variantValues = filterValues.variant || [];
        return variantValues.map((item) => ({ value: item, label: item }));
      }

      if (key === "keyDateFilterType") {
        return DATE_FILTER_OPTIONS;
      }

      if (key === "excludeInvalidUsers") {
        return VALID_USERS_OPTIONS;
      }

      return (filters[key] || []).map((item) => ({
        value: item,
        label: item,
      }));
    },
    [filters, filterValues.variant]
  );

  // Optimized options calculation with better memoization
  const getOptions = useMemo(() => {
    if (!currentKey) return [];

    const key = currentKey;
    const search = debouncedSearchMap[key] || "";
    let options = getOptionsLabelValue(key);

    // Filter options only if there's a search term
    if (search) {
      const searchLower = search.toLowerCase();
      options = options.filter((x) =>
        x.label.toLowerCase().includes(searchLower)
      );
    }

    // Sort with selected items first, but preserve original order within each group
    const selected = filterValues[key] || [];

    // Separate selected and unselected items while preserving their original order
    const selectedItems = [];
    const unselectedItems = [];

    options.forEach((option) => {
      let isSelected;

      // Handle excludeInvalidUsers which now uses array structure
      if (key === "excludeInvalidUsers") {
        isSelected = Array.isArray(selected) && selected.includes(option.value);
      } else {
        // Handle array-based selections
        isSelected = Array.isArray(selected)
          ? selected.includes(option.value)
          : selected === option.value;
      }

      if (isSelected) {
        selectedItems.push(option);
      } else {
        unselectedItems.push(option);
      }
    });

    // Combine: selected items first, then unselected items (both in original order)
    options = [...selectedItems, ...unselectedItems];

    // Handle custom values
    let selectedArray;
    // All filters now use array structure consistently
    selectedArray = Array.isArray(selected)
      ? selected
      : selected
      ? [selected]
      : [];
    const customForKey = customValues[key] || [];
    const customToShow = [
      ...new Set([
        ...customForKey,
        ...selectedArray.filter((v) => !options.some((x) => x.value === v)),
      ]),
    ];

    // Add custom values to options
    customToShow.forEach((val) => {
      if (!options.some((x) => x.value === val)) {
        options.unshift({ value: val, label: val, isCustom: true });
      }
    });

    // Add search value as custom option if it doesn't exist
    if (
      search &&
      !options.some((x) => x.label.toLowerCase() === search.toLowerCase())
    ) {
      options.unshift({ value: search, label: search, isCustom: true });
    }

    return options;
  }, [
    currentKey,
    debouncedSearchMap,
    filterValues,
    customValues,
    getOptionsLabelValue,
  ]);

  // Handle filter value change with useCallback for better performance
  const handleValueChange = useCallback((key, value) => {
    setFilterValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  // Optimized search handler
  const handleSearchChange = useCallback((key, value) => {
    setSearchMap((prev) => ({ ...prev, [key]: value }));
  }, []);

  // Optimized checkbox change handler
  const handleCheckboxChange = useCallback((key, optValue, checked) => {
    setFilterValues((prev) => {
      const currentValue = prev[key] || [];
      if (checked) {
        return { ...prev, [key]: [...currentValue, optValue] };
      } else {
        return { ...prev, [key]: currentValue.filter((v) => v !== optValue) };
      }
    });
  }, []);

  // Handler for valid users checkbox changes (simplified to array-based)
  const handleValidUsersChange = useCallback((optionValue, shouldExclude) => {
    setFilterValues((prev) => {
      const currentValidUsers = prev.excludeInvalidUsers || [];

      if (shouldExclude) {
        // Add to exclusion list if not already there
        if (!currentValidUsers.includes(optionValue)) {
          return {
            ...prev,
            excludeInvalidUsers: [...currentValidUsers, optionValue],
          };
        }
      } else {
        // Remove from exclusion list
        return {
          ...prev,
          excludeInvalidUsers: currentValidUsers.filter(
            (item) => item !== optionValue
          ),
        };
      }

      return prev;
    });
  }, []);

  // Optimized select all handler
  const handleSelectAll = useCallback(
    (key, options, checked) => {
      if (checked) {
        handleValueChange(
          key,
          options.map((opt) => opt.value)
        );
      } else {
        handleValueChange(key, []);
      }
    },
    [handleValueChange]
  );

  const handleGroupToggle = useCallback((groupType) => {
    setExpandedEventGroups((prev) => ({
      ...prev,
      [groupType]: !prev[groupType],
    }));
  }, []);
  // Clear all filters handler
  const handleClearAll = useCallback(() => {
    const { startDate, endDate } = getDefaultDates();

    // New architecture: always reset primary dates to defaults, clear optional dates
    setFilterValues({
      startDate, // Primary dates always get defaults
      endDate,
      optStartDate: null, // Optional dates always get cleared
      optEndDate: null,
      keyDateFilterType:
        filterValues.keyDateFilterType !== undefined
          ? filterValues.keyDateFilterType
          : keyDateFilterType,
    });

    setSearchMap({});
    setCustomValues({});
    // Optionally clear localStorage
    // localStorage.removeItem(localKey.filterValue);
    // localStorage.removeItem(localKey.filterId);
  }, [filterValues.keyDateFilterType, keyDateFilterType]);

  // Render left column: filter group selector
  const renderGroupSelector = useCallback(
    (tabIdx) => (
      <div className="w-full sm:w-1/4 flex flex-row sm:flex-col gap-2 pr-0 sm:pr-2 border-b sm:border-b-0 sm:border-r border-gray-100">
        <div className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
          <FaFilter className="text-gray-400" /> Filter group
        </div>
        {tabFilterGroups[tabIdx]?.map((group, idx) => {
          const key = group.key;
          const value = filterValues[key];
          const isActive = selectedGroupIdx[tabIdx] === idx;

          // Special handling for dateRange type
          let isSelected = false;
          let selectedCount = null;

          if (group.type === "dateRange") {
            let startDate, endDate;

            if (key === "dateFilters") {
              // Primary date filter - always uses startDate/endDate
              startDate = filterValues.startDate;
              endDate = filterValues.endDate;
            } else if (key === "optDateFilters") {
              // Secondary optional date filter - always uses optStartDate/optEndDate
              startDate = filterValues.optStartDate;
              endDate = filterValues.optEndDate;
            }

            isSelected = !!(startDate && endDate);
          } else {
            isSelected =
              (Array.isArray(value) && value.length > 0) ||
              (!!value && !Array.isArray(value));
            // Calculate selected count for array values
            if (Array.isArray(value) && value.length > 0) {
              selectedCount = value.length;
            }
          }
          return (
            <button
              key={group.key}
              className={`flex items-center text-left gap-2 px-3 py-2 rounded-lg transition-all duration-150
                ${
                  isActive
                    ? "bg-blue-100 text-blue-700 font-semibold shadow"
                    : "hover:bg-gray-50 text-gray-700"
                }
                ${isSelected ? "border-l-4 border-blue-400" : ""}
              `}
              onClick={() => {
                setSelectedGroupIdx((prev) => {
                  const arr = [...prev];
                  arr[tabIdx] = idx;
                  return arr;
                });
              }}
            >
              <span>{group.icon}</span>
              <span>{group.label}</span>
              {/* Show selected count if > 0 and value is array */}
              {selectedCount !== null && selectedCount > 0 && (
                <span className="text-gray-400 rounded px-1 text-xs">
                  +{selectedCount}
                </span>
              )}
              {isSelected && (
                <FaCheckCircle className="ml-auto text-blue-400" />
              )}
            </button>
          );
        })}
      </div>
    ),
    [tabFilterGroups, selectedGroupIdx, filterValues, keyDateFilterType]
  );

  // Render middle column: filter value selector (show all options directly, not dropdown)
  const renderValueSelector = useCallback(
    (tabIdx) => {
      const group = tabFilterGroups[tabIdx]?.[selectedGroupIdx[tabIdx]];
      if (!group) return null;

      const key = group.key;
      const options = getOptions;
      const value = filterValues[key];

      // Date range selector with dropdown and calendar
      if (group.type === "dateRange") {
        // Handle both primary date filter and dynamic date filter
        let isForPrimaryFilter = key === "dateFilters";
        let isForOptDateFilter = key === "optDateFilters";

        if (isForPrimaryFilter) {
          // Primary date filter - shows dropdown to change type
          const keyDateFilterType =
            filterValues.keyDateFilterType || keyDateFilterType;
          const isActivity = keyDateFilterType === "activity";
          // Always use startDate/endDate for primary date picker display
          const currentStartDate = filterValues.startDate;
          const currentEndDate = filterValues.endDate;

          return (
            <div className="w-full sm:w-1/2 flex flex-col gap-2 px-2">
              <div className="font-semibold mb-2 text-gray-700">
                {group.label} value
              </div>

              {/* Date Filter Type Dropdown */}
              <div className="mb-3">
                <label className="block text-xs font-medium mb-1 text-gray-600">
                  Filter Type
                </label>
                <Dropdown
                  value={filterValues.keyDateFilterType || keyDateFilterType}
                  options={[
                    { value: "activity", label: "Activity Date" },
                    { value: "install", label: "Install Date" },
                  ]}
                  onChange={(e) =>
                    handleValueChange("keyDateFilterType", e.value)
                  }
                  placeholder="Select date filter type"
                  className="w-full text-xs"
                />
              </div>

              {/* Date Range Picker */}
              <div className="relative">
                <label className="block font-medium mb-1 text-gray-600">
                  {isActivity ? "Activity" : "Install"} Date Range
                </label>
                <div style={{ position: "relative", zIndex: 99999 }}>
                  <MyDateRangePicker
                    startDate={currentStartDate}
                    endDate={currentEndDate}
                    onStartDateChange={(date) => {
                      handleValueChange("startDate", date);
                    }}
                    onEndDateChange={(date) => {
                      handleValueChange("endDate", date);
                    }}
                    vertical={true}
                  />
                </div>
              </div>
            </div>
          );
        } else if (isForOptDateFilter) {
          // Secondary optional date filter
          return (
            <div className="w-full sm:w-1/2 flex flex-col gap-2 px-2">
              <div className="font-semibold mb-2 text-gray-700">
                {group.label} value
              </div>
              <div>
                <div className="flex flex-row">
                  <div
                    style={{ position: "relative" }}
                    className="flex items-center gap-2"
                  >
                    <MyDateRangePicker
                      startDate={filterValues.optStartDate}
                      endDate={filterValues.optEndDate}
                      onStartDateChange={(date) =>
                        handleValueChange("optStartDate", date)
                      }
                      onEndDateChange={(date) =>
                        handleValueChange("optEndDate", date)
                      }
                      vertical={true}
                    />
                    {(filterValues.optStartDate || filterValues.optEndDate) && (
                      <Button
                        icon="pi pi-trash"
                        className="p-button-text p-button-sm text-gray-500 hover:text-red-500"
                        onClick={() => {
                          // Always clear optional date range (optStartDate/optEndDate)
                          handleValueChange("optStartDate", null);
                          handleValueChange("optEndDate", null);
                        }}
                        tooltip="Clear optional date range"
                        tooltipOptions={{ position: "top" }}
                        severity="danger"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        }
      }

      // Single select based on group type
      if (group.type === "single") {
        const search = searchMap[key] || "";
        return (
          <div className="w-full sm:w-1/2 flex flex-col gap-2 max-h-[450px] overflow-y-auto px-2">
            <div className="font-semibold mb-2 text-gray-700">
              {group.label} value
            </div>
            <div className="flex flex-col gap-1">
              <InputText
                style={{ padding: "2px" }}
                placeholder="Search..."
                value={search}
                onChange={(e) => handleSearchChange(key, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && search) {
                    if (value !== search) handleValueChange(key, search);
                    setCustomValues((prev) => ({
                      ...prev,
                      [key]: [...new Set([...(prev[key] || []), search])],
                    }));
                  }
                }}
              />
              {options.length === 0 && (
                <span className="text-xs text-gray-400">No options</span>
              )}
              {options.map((opt) => (
                <RadioItem
                  key={opt.value}
                  opt={opt}
                  value={value}
                  filterKey={key}
                  disabled={fetchingFilters}
                  onValueChange={handleValueChange}
                />
              ))}
            </div>
          </div>
        );
      }

      // Input number based on group type
      if (group.type === "number") {
        return (
          <div className="w-full sm:w-1/2 flex flex-col gap-2 max-h-[450px] overflow-y-auto px-2">
            <div className="font-semibold mb-2 text-gray-700">
              {group.label} value
            </div>
            <InputNumber
              value={value}
              onValueChange={(e) => handleValueChange(key, e.value)}
              placeholder="Input"
              className="w-full"
              min={0}
              max={365}
              showButtons
              buttonLayout="horizontal"
              incrementButtonClassName="p-button-secondary"
              decrementButtonClassName="p-button-secondary"
            />
          </div>
        );
      }

      // Special handling for Valid Users with simplified UX
      if (key === "excludeInvalidUsers") {
        return (
          <div className="w-full sm:w-1/2 flex flex-col gap-2 max-h-[450px] overflow-y-auto px-2">
            <Tooltip target="[data-pr-tooltip]" />
            <div className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
              <FaUserMinus className="text-blue-500" />
              Exclude Invalid Users
            </div>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 cursor-pointer px-1 py-1 rounded transition-all duration-200">
                <Checkbox
                  inputId="select-all-invalid-users"
                  checked={
                    Array.isArray(value) &&
                    value.length === VALID_USERS_OPTIONS.length &&
                    VALID_USERS_OPTIONS.length > 0
                  }
                  onChange={(e) => {
                    if (e.checked) {
                      // Select all - exclude all invalid users
                      const allValues = VALID_USERS_OPTIONS.map(
                        (opt) => opt.value
                      );
                      handleValueChange(key, allValues);
                    } else {
                      // Deselect all - clear all exclusions
                      handleValueChange(key, []);
                    }
                  }}
                  disabled={fetchingFilters}
                />
                <span className="font-base text-blue-600 text-sm">
                  Select All
                </span>
              </label>
              {VALID_USERS_OPTIONS.map((option) => (
                <ExcludeInvalidUsersItem
                  key={option.value}
                  option={option}
                  value={value}
                  onValidUsersChange={handleValidUsersChange}
                  disabled={fetchingFilters}
                />
              ))}
            </div>
          </div>
        );
      }

      // Multi select (checkboxes)
      const search = searchMap[key] || "";
      return (
        <div className="w-full sm:w-1/2 flex flex-col gap-2 overflow-y-auto px-2">
          <div className="font-semibold mb-2 text-gray-700">
            {group.label} value
          </div>
          <InputText
            style={{ padding: "2px" }}
            placeholder="Search..."
            value={search}
            onChange={(e) => handleSearchChange(key, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && search) {
                // Only add if not already selected
                if (!Array.isArray(value) || !value.includes(search)) {
                  handleValueChange(key, [...(value || []), search]);
                  setCustomValues((prev) => ({
                    ...prev,
                    [key]: [...new Set([...(prev[key] || []), search])],
                  }));
                }
              }
            }}
          />
          <div className="flex flex-col">
            {options.length > 0 && (
              <label className="flex items-center gap-2 cursor-pointer font-medium text-blue-600 hover:bg-blue-50 px-2 py-1 rounded">
                <Checkbox
                  checked={
                    Array.isArray(value) &&
                    value.length === options.length &&
                    options.length > 0
                  }
                  onChange={(e) =>
                    handleSelectAll(key, options, e.target.checked)
                  }
                  disabled={fetchingFilters || options.length === 0}
                  className="accent-blue-500"
                />
                <span>Select all</span>
              </label>
            )}
            {options.length === 0 && (
              <span className="text-xs text-gray-400">No options</span>
            )}
            {options.length > 0 &&
              (() => {
                const customEvents = options.filter((x) => x.type == "custom");
                if (customEvents.length == 0) {
                  return (
                    <VirtualScroller
                      items={options}
                      itemSize={38}
                      style={{ height: "240px" }}
                      itemTemplate={(opt) => (
                        <CheckboxItem
                          key={opt.value}
                          opt={opt}
                          value={value}
                          filterKey={key}
                          disabled={fetchingFilters}
                          onCheckboxChange={handleCheckboxChange}
                        />
                      )}
                    />
                  );
                } else {
                  const defaultEvents = options.filter(
                    (x) => x.type != "custom"
                  );
                  // Prepare grouped items for VirtualScroller
                  const groupedItems = [
                    {
                      type: "group",
                      groupType: "default",
                      label: `Default Events (${defaultEvents.length})`,
                    },
                    ...(expandedEventGroups.default
                      ? defaultEvents.map((opt) => ({
                          ...opt,
                          groupType: "default",
                          type: "item",
                        }))
                      : []),
                    {
                      type: "group",
                      groupType: "custom",
                      label: `Custom Events (${customEvents.length})`,
                    },
                    ...(expandedEventGroups.custom
                      ? customEvents.map((opt) => ({
                          ...opt,
                          groupType: "custom",
                          type: "item",
                        }))
                      : []),
                  ];
                  return (
                    <VirtualScroller
                      items={groupedItems}
                      itemSize={38}
                      style={{ height: "240px" }}
                      itemTemplate={(item) => {
                        if (item.type === "group") {
                          return (
                            <GroupHeader
                              key={item.groupType}
                              item={item}
                              onToggle={handleGroupToggle}
                              expanded={expandedEventGroups[item.groupType]}
                            />
                          );
                        }
                        // Render event item
                        return (
                          <label
                            key={item.value}
                            className={`flex items-center gap-2 cursor-pointer rounded hover:bg-${
                              item.groupType === "custom" ? "pink" : "blue"
                            }-50 px-2 py-1 transition w-full`}
                          >
                            <Checkbox
                              checked={
                                Array.isArray(value) &&
                                value.includes(item.value)
                              }
                              onChange={(e) =>
                                handleCheckboxChange(
                                  key,
                                  item.value,
                                  e.target.checked
                                )
                              }
                              disabled={fetchingFilters}
                              className={
                                item.groupType === "custom"
                                  ? "accent-pink-500"
                                  : "accent-blue-500"
                              }
                            />
                            <span
                              className="truncate max-w-[180px]"
                              title={item.label}
                            >
                              {item.label}
                            </span>
                            {item.isCustom && (
                              <span className="ml-2 text-xs text-pink-500">
                                New
                              </span>
                            )}
                          </label>
                        );
                      }}
                    />
                  );
                }
              })()}
          </div>
        </div>
      );
    },
    [
      tabFilterGroups,
      selectedGroupIdx,
      getOptions,
      filterValues,
      handleValueChange,
      handleSearchChange,
      handleSelectAll,
      handleCheckboxChange,
      handleValidUsersChange,
      searchMap,
      fetchingFilters,
      customValues,
      setCustomValues,
      expandedEventGroups,
      handleGroupToggle,
      keyDateFilterType,
    ]
  );

  // Render right column: selected values for all filters in tab
  const renderSelectedValues = useCallback(
    (tabIdx) => (
      <div className="w-full sm:w-1/4 flex flex-col gap-2 pl-0 sm:pl-2 border-t sm:border-t-0 sm:border-l border-gray-100">
        <div className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
          <FaCheckCircle className="text-blue-400" /> Selected values
        </div>
        {tabFilterGroups[tabIdx]?.map((group) => {
          const key = group.key;
          const value = filterValues[key];
          let display = null;
          if (group.type === "dateRange") {
            let startDate, endDate, dateTypeLabel;

            if (key === "dateFilters") {
              // Primary date filter - always uses startDate/endDate
              startDate = filterValues.startDate;
              endDate = filterValues.endDate;
              const currentKeyDateFilterType =
                filterValues.keyDateFilterType || keyDateFilterType;
              dateTypeLabel =
                currentKeyDateFilterType === "install"
                  ? "Install Date"
                  : "Activity Date";
            } else if (key === "optDateFilters") {
              // Secondary optional date filter - always uses optStartDate/optEndDate
              startDate = filterValues.optStartDate;
              endDate = filterValues.optEndDate;
              const currentKeyDateFilterType =
                filterValues.keyDateFilterType || keyDateFilterType;
              dateTypeLabel =
                currentKeyDateFilterType === "activity"
                  ? "Install Date"
                  : "Activity Date";
            }

            if (startDate && endDate) {
              display = (
                <div className="flex flex-col">
                  <span className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs">
                    {startDate.toLocaleDateString()} -{" "}
                    {endDate.toLocaleDateString()}
                  </span>
                </div>
              );
            } else {
              display = <span className="text-xs text-gray-400">None</span>;
            }
          } else if (group.type === "number") {
            display =
              value !== null && value !== undefined ? (
                value
              ) : (
                <span className="text-xs text-gray-400">None</span>
              );
          } else if (group.type === "single") {
            display = value ? (
              <span
                className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs truncate max-w-[120px] inline-block"
                title={value}
              >
                {value}
              </span>
            ) : (
              <span className="text-xs text-gray-400">None</span>
            );
          } else if (key === "includeSegment" || key === "excludeSegment") {
            if (Array.isArray(value) && value.length > 0) {
              // Get the label mapping for events/segments
              const optionsMap = getOptionsLabelValue(key).reduce(
                (acc, opt) => {
                  acc[opt.value] = opt.label;
                  return acc;
                },
                {}
              );

              const shown = value.slice(0, 5);
              const hiddenCount = value.length - shown.length;
              display = (
                <>
                  {shown.map((v, i) => {
                    const labelText = optionsMap[v] || String(v);
                    return (
                      <span
                        key={i}
                        className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs truncate max-w-[120px] inline-block"
                        title={labelText}
                      >
                        {labelText}
                      </span>
                    );
                  })}
                  {hiddenCount > 0 && (
                    <span className="bg-gray-200 text-gray-700 rounded px-2 py-0.5 text-xs">
                      +{hiddenCount}
                    </span>
                  )}
                </>
              );
            } else {
              display = <span className="text-xs text-gray-400">None</span>;
            }
          } else if (key === "excludeInvalidUsers") {
            // Special display for Valid Users with simplified array structure
            if (Array.isArray(value) && value.length > 0) {
              const excludeInvalidUsersMap = VALID_USERS_OPTIONS.reduce(
                (acc, opt) => {
                  acc[opt.value] = opt.label;
                  return acc;
                },
                {}
              );

              const shown = value.slice(0, 3);
              const hiddenCount = value.length - shown.length;

              display = (
                <>
                  {shown.map((ruleKey, i) => {
                    const labelText =
                      excludeInvalidUsersMap[ruleKey] || String(ruleKey);
                    const truncatedText =
                      typeof labelText === "string"
                        ? labelText.split(" ").slice(0, 2).join(" ")
                        : labelText;

                    return (
                      <span
                        key={i}
                        className="bg-red-100 text-red-700 rounded px-2 py-0.5 text-xs truncate max-w-[150px] flex items-center gap-1"
                        title={`Exclude: ${labelText}`}
                      >
                        <FaTimes size="8" /> {truncatedText}
                      </span>
                    );
                  })}
                  {hiddenCount > 0 && (
                    <span className="bg-gray-200 text-gray-700 rounded px-2 py-0.5 text-xs">
                      +{hiddenCount} excluded
                    </span>
                  )}
                </>
              );
            } else {
              display = (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <FaUserMinus className="text-gray-300" size="10" />
                  No exclusions
                </span>
              );
            }
          } else {
            if (Array.isArray(value) && value.length > 0) {
              // Get the label mapping for this filter key
              const optionsMap = getOptionsLabelValue(key).reduce(
                (acc, opt) => {
                  acc[opt.value] = opt.label;
                  return acc;
                },
                {}
              );

              const shown = value.slice(0, 5);
              const hiddenCount = value.length - shown.length;
              display = (
                <>
                  {shown.map((v, i) => {
                    const labelText = optionsMap[v] || String(v);
                    return (
                      <span
                        key={i}
                        className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs truncate max-w-[120px] inline-block"
                        title={labelText}
                      >
                        {labelText}
                      </span>
                    );
                  })}
                  {hiddenCount > 0 && (
                    <span className="bg-gray-200 text-gray-700 rounded px-2 py-0.5 text-xs">
                      +{hiddenCount}
                    </span>
                  )}
                </>
              );
            } else {
              display = <span className="text-xs text-gray-400">None</span>;
            }
          }
          return (
            <div key={key} className="flex flex-col mb-1">
              <span className="text-xs text-gray-500">{group.label}:</span>
              <div className="flex flex-wrap gap-1">{display}</div>
            </div>
          );
        })}
      </div>
    ),
    [tabFilterGroups, filterValues, getOptionsLabelValue, keyDateFilterType]
  );

  // Memoized filter data calculation
  const filterData = useCallback(() => {
    const keepFilters = keepFilterKeys.reduce((acc, key) => {
      if (savedFilterValues?.[key] !== undefined) {
        acc[key] = savedFilterValues[key];
      }
      return acc;
    }, {});

    const ticket = {
      ...keepFilters,
      ...filterValues,
      startDate: filterValues.startDate,
      endDate: filterValues.endDate,
      optStartDate: filterValues.optStartDate,
      optEndDate: filterValues.optEndDate,
      keyDateFilterType: filterValues.keyDateFilterType,
    };

    let hasChanges = false;
    if (savedFilterValues) {
      for (const [key, value] of Object.entries(ticket)) {
        if (JSON.stringify(savedFilterValues[key]) !== JSON.stringify(value)) {
          hasChanges = true;
          break;
        }
      }
    } else {
      hasChanges = true;
    }

    return {
      ticket,
      validated: true,
      hasChanges,
    };
  }, [filterValues, savedFilterValues, keepFilterKeys]);

  const onSave = useCallback(() => {
    // Remove custom values that are not selected anymore before closing
    setCustomValues((prev) => {
      const newCustom = { ...prev };
      for (const key in newCustom) {
        const selected = filterValues[key] || [];
        newCustom[key] = newCustom[key].filter((val) => selected.includes(val));
      }
      return newCustom;
    });
    const data = filterData();
    if (!data.validated) return;
    if (!data.hasChanges) {
      onClose({ status: "CANCEL" });
      return;
    }
    if (localKey) {
      localStorage.setItem(localKey.filterValue, JSON.stringify(data.ticket));
      const filterId = JSON.stringify(Date.now());
      localStorage.setItem(localKey.filterId, filterId);
      const params = new URLSearchParams(window.location.search);
      params.set(localKey.filterValue, JSON.stringify(data.ticket));
      params.set(localKey.filterId, filterId);
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params.toString()}`
      );
      onClose({ status: "SAVED" });
    } else {
      onClose({
        data: data.ticket,
        status: "OK",
      });
    }
  }, [filterValues, customValues, filterData, onClose, localKey]);

  // Memoized animation variants for better performance
  const overlayVariants = useMemo(
    () => ({
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.2 },
    }),
    []
  );

  const modalVariants = useMemo(
    () => ({
      initial: { scale: 0.9, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      exit: { scale: 0.95, opacity: 0 },
      transition: { duration: 0.2, ease: "easeOut" },
    }),
    []
  );

  const filterBoard = useMemo(
    () => (
      <div className="relative text-sm flex flex-col overflow-y-auto rounded-xl">
        <InsetSpinner loading={fetchingFilters} />
        <div className="dark:bg-gray-800 shadow-xl rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col bg-white">
          <div className="flex justify-between items-center border-b bg-white min-w-0">
            <div className="flex overflow-x-auto scrollbar-hide text-xs font-semibold min-w-0 flex-shrink">
              {tabs.map((tab, idx) => {
                // Count selected filters in this tab
                const filterGroups = tabFilterGroups[idx];
                let selectedCount = 0;
                if (filterGroups) {
                  selectedCount = filterGroups.reduce((acc, group) => {
                    const key = group.key;
                    const value = filterValues[key];

                    // Special handling for dateRange type filters
                    if (group.type === "dateRange") {
                      let hasDateRange = false;

                      if (key === "dateFilters") {
                        // Primary date filter - always uses startDate/endDate
                        hasDateRange = !!(
                          filterValues.startDate && filterValues.endDate
                        );
                      } else if (key === "optDateFilters") {
                        // Optional date filter - uses optStartDate/optEndDate
                        hasDateRange = !!(
                          filterValues.optStartDate && filterValues.optEndDate
                        );
                      }

                      return acc + (hasDateRange ? 1 : 0);
                    }

                    // Handle array values
                    if (Array.isArray(value)) {
                      return acc + (value.length > 0 ? 1 : 0);
                    }

                    // Handle single values
                    if (value !== undefined && value !== null && value !== "") {
                      return acc + 1;
                    }

                    return acc;
                  }, 0);
                }
                return (
                  <button
                    key={tab}
                    className={`px-4 py-3 focus:outline-none transition-all duration-150 whitespace-nowrap flex-shrink-0
                    ${
                      activeTab === idx
                        ? "border-b-4 border-blue-500 text-blue-700 bg-white shadow"
                        : "text-gray-500 bg-gray-50 hover:bg-white"
                    }
                  `}
                    onClick={() => setActiveTab(idx)}
                  >
                    {tab}
                    {selectedCount > 0 && (
                      <span className="ml-2 bg-blue-100 text-blue-700 rounded-full px-2 py-1 text-xs font-semibold">
                        {selectedCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Primary Date Range Filter - Only show if keyDateFilterType is not null */}
            {keyDateFilterType !== null && (
              <div className="flex items-center px-4 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-700 truncate whitespace-nowrap">
                    {(filterValues.keyDateFilterType !== undefined
                      ? filterValues.keyDateFilterType
                      : keyDateFilterType) === "activity"
                      ? "Activity Date"
                      : "Install Date"}
                    :
                  </span>
                  <MyDateRangePicker
                    startDate={filterValues.startDate}
                    endDate={filterValues.endDate}
                    onStartDateChange={(date) => {
                      // Always update startDate regardless of keyDateFilterType
                      handleValueChange("startDate", date);
                    }}
                    onEndDateChange={(date) => {
                      // Always update endDate regardless of keyDateFilterType
                      handleValueChange("endDate", date);
                    }}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="p-4 h-full min-h-[400px] max-h-[450px] relative">
            {/* Responsive Selectors */}
            <div className="flex flex-col sm:flex-row gap-4">
              {renderGroupSelector(activeTab)}
              {renderValueSelector(activeTab)}
              {renderSelectedValues(activeTab)}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row justify-end gap-1 px-4 pb-3 ">
            <Button
              label="Cancel"
              className="p-button-rounded p-button-text"
              onClick={() => onClose({ status: "CANCEL" })}
            />
            <Button
              label="Clear"
              icon="pi pi-times"
              className="p-button-text p-button-danger ml-0 sm:ml-4"
              onClick={handleClearAll}
              type="button"
            />
            <Button
              onClick={onSave}
              label={fetchingFilters ? "Loading..." : "Save"}
              className="bg-blue-500 text-white hover:bg-blue-600 p-button-rounded px-6 py-2 shadow"
            />
          </div>
          <ErrorMessage
            message={error}
            onClose={() => setError(null)}
            duration={10000}
          />
        </div>
      </div>
    ),
    [
      fetchingFilters,
      tabs,
      tabFilterGroups,
      activeTab,
      filterValues,
      handleClearAll,
      onSave,
      onClose,
      error,
      setError,
      keyDateFilterType,
      handleValueChange,
    ]
  );

  if (fullscreen) {
    return (
      <>
        <AnimatePresence>
          {/* // 1. The container for the entire modal (overlay + content)
          // It's a `motion.div` to animate its properties. */}
          <motion.div
            className="fixed inset-0 bg-gray-900/50 z-[9998] flex items-center justify-center"
            {...overlayVariants}
          >
            {/* This clickable background closes the modal */}
            <div
              className="absolute z-[-1] w-full h-full"
              onClick={() => onClose({ status: "CANCEL" })}
            ></div>

            {/* 2. The pop-up content container, also a `motion.div` */}
            <motion.div className="w-[990px]" {...modalVariants}>
              {filterBoard}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </>
    );
  } else {
    return filterBoard;
  }
});

export default MyFilterBoard;
