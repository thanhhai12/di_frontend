import { useState, useEffect, useMemo } from "react";
import { Button } from "primereact/button";
import MyFilterBoard, {
  getFilterConfig,
  VALID_USERS_OPTIONS,
  DEFAULT_DATE_OPTIONS,
  METRIC_CLASS_OPTIONS,
} from "@/components/MyFilterBoard";
import { formatLocalDate } from "@/utils/datetime";

/** Hiển thị children (chip) tối đa 2 dòng, phần dư -> +N */
function ClampTwoRows({ items, className = "" }) {
  const boxRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) {
      setVisibleCount(items.length);
      return;
    }
    const children = Array.from(box.children);
    if (children.length === 0) {
      setVisibleCount(0);
      return;
    }

    const rowTops = [];
    let count = 0;

    for (const el of children) {
      const top = el.offsetTop;
      if (rowTops.length === 0 || Math.abs(top - rowTops[rowTops.length - 1]) > 2) {
        rowTops.push(top);
      }
      if (rowTops.length <= 2) count++;
      else break;
    }
    setVisibleCount(count);
  }, [items.length]);

  const total = items.length;
  const shown = visibleCount ?? total;
  const hidden = Math.max(0, total - shown);

  return (
    <div
      ref={boxRef}
      className={`flex flex-wrap gap-2 min-h-[87px] max-h-[87px] overflow-hidden rounded-lg ${className}`}
    >
      {items.slice(0, shown)}
      {hidden > 0 && (
        <div className="inline-flex h-7 items-center px-2 rounded-full border border-gray-200 bg-blue-50 text-[12px] text-blue-700">
          +{hidden}
        </div>
      )}
    </div>
  );
}

/** Hiển thị children (chip) tối đa 2 dòng, phần dư -> +N */
function ClampTwoRows({ items, className = "" }) {
  const boxRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) {
      setVisibleCount(items.length);
      return;
    }
    const children = Array.from(box.children);
    if (children.length === 0) {
      setVisibleCount(0);
      return;
    }

    const rowTops = [];
    let count = 0;

    for (const el of children) {
      const top = el.offsetTop;
      if (rowTops.length === 0 || Math.abs(top - rowTops[rowTops.length - 1]) > 2) {
        rowTops.push(top);
      }
      if (rowTops.length <= 2) count++;
      else break;
    }
    setVisibleCount(count);
  }, [items.length]);

  const total = items.length;
  const shown = visibleCount ?? total;
  const hidden = Math.max(0, total - shown);

  return (
    <div
      ref={boxRef}
      className={`flex flex-wrap gap-2 min-h-[87px] max-h-[87px] overflow-hidden rounded-lg ${className}`}
    >
      {items.slice(0, shown)}
      {hidden > 0 && (
        <div className="inline-flex h-7 items-center px-2 rounded-full border border-gray-200 bg-blue-50 text-[12px] text-blue-700">
          +{hidden}
        </div>
      )}
    </div>
  );
}

/**
 * @typedef {Object} FilterMappings
 * @property {Object<string, string>} ARRAY_FIELDS - Fields that need array transformation
 * @property {Object<string, string>} DATE_FIELDS - Fields that need date conversion
 * @property {Object<string, string>} SINGLE_FIELDS - Single value fields
 */

/**
 * @typedef {Object} FilterOption
 * @property {string} value - The option value
 * @property {string} label - The option display label
 */

/**
 * @typedef {Object} DateRangeConfig
 * @property {string} key - Unique identifier for the date range
 * @property {string} className - CSS classes for styling
 * @property {string} iconClass - CSS classes for the icon
 * @property {string} labelClass - CSS classes for the label
 * @property {function} getLabel - Function to get the label based on date filter type
 * @property {function} getDateFields - Function to extract date fields from values
 * @property {function} hasRange - Function to check if date range exists
 */

/**
 * @typedef {Object} SingleFilterSelectorProps
 * @property {Object} ticketDetail - Ticket detail data structure
 * @property {Object} ticketNewData - Updated ticket data
 * @property {string} filterkey - Key for the filter in ticket data
 * @property {boolean} isSecondary - Whether this is a secondary filter selector
 * @property {function} callbackUpdate - Callback function when filters are updated
 * @property {Object} filters - Available filter options from API
 * @property {boolean} fetchingFilters - Whether filters are being fetched
 * @property {"activity"|"install"} [keyDateFilterType="activity"] - Type of date filter
 * @property {Object} [tabs_] - Custom tabs configuration for MyFilterBoard (auto-merges with defaults)
 */

// Field mapping configurations to reduce redundancy
/** @type {FilterMappings} */
const FIELD_MAPPINGS = {
  // Array fields that need split/join transformation
  ARRAY_FIELDS: {
    dateDiff: "date_diff",
    session: "session",
    variant: "variant",
    version: "version",
    country: "country",
    channel: "channel",
    campaign: "campaign",
    adgroup: "adgroup",
    creative: "creative",
    includeSegment: "include_segment",
    excludeSegment: "exclude_segment",
    excludeInvalidUsers: "exclude_invalid_users",
  },

  // Date fields that need Date conversion
  DATE_FIELDS: {
    startDate: "start_date",
    endDate: "end_date",
    optStartDate: "opt_start_date",
    optEndDate: "opt_end_date",
  },

  // Single value fields
  SINGLE_FIELDS: {
    experiment: "experiment",
    segmentDateDiff: "segment_date_diff",
  },
};

// Option configurations for different filter types
// All constants are imported from MyFilterBoard to ensure consistency
/** @type {Object<string, FilterOption[]>} */
const FILTER_OPTIONS = {
  excludeInvalidUsers: VALID_USERS_OPTIONS, // User validation options
  dateDiff: DEFAULT_DATE_OPTIONS, // Date difference options (0-29)
  session: DEFAULT_DATE_OPTIONS, // Session options (0-29)
  metricClass: METRIC_CLASS_OPTIONS, // Metric class options (mean, median)
  // Note: Other filters (country, channel, campaign, etc.) come from API filters prop
  // Note: segmentDateDiff returns [] (numeric input, no predefined options)
  // Note: includeSegment/excludeSegment use event_metric + custom_metric from API
};

// Date range display configuration
/** @type {Object<string, DateRangeConfig>} */
const DATE_RANGE_CONFIG = {
  primary: {
    key: "key_date_range",
    className:
      "bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 border-blue-200 dark:border-blue-700",
    iconClass: "pi pi-calendar text-blue-500",
    labelClass: "text-blue-700 dark:text-blue-200",
    getLabel: (keyDateFilterType) =>
      keyDateFilterType === "install" ? "Install Date" : "Activity Date",
    getDateFields: (values) => ({
      start: values.startDate,
      end: values.endDate,
    }),
    hasRange: (values) => values.startDate && values.endDate,
  },
  secondary: {
    key: "opt_date_range",
    className:
      "bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 border-purple-200 dark:border-purple-700",
    iconClass: "pi pi-calendar text-purple-500",
    labelClass: "text-purple-700 dark:text-purple-200",
    getLabel: (keyDateFilterType) =>
      keyDateFilterType === "activity" ? "Install Date" : "Activity Date",
    getDateFields: (values) => ({
      start: values.optStartDate,
      end: values.optEndDate,
    }),
    hasRange: (values) =>
      values.optStartDate &&
      values.optEndDate &&
      values.optStartDate.getTime() > 0 &&
      values.optEndDate.getTime() > 0,
  },
};

// Helper functions to reduce code duplication
/**
 * Parses a comma-separated string into an array, filtering out empty values
 * @param {string} value - Comma-separated string value
 * @returns {string[]} Array of non-empty string values
 */
const parseArrayField = (value) =>
  (value || "").split(",").filter((x) => x !== "");

/**
 * Converts a date string to Date object or returns null
 * @param {string|null} value - ISO date string or null
 * @returns {Date|null} Date object or null
 */
const parseDate = (value) => (value ? new Date(value) : null);

/**
 * Joins an array into a comma-separated string
 * @param {string[]} value - Array of strings
 * @returns {string} Comma-separated string
 */
const formatArrayField = (value) => (value || []).join(",");

/**
 * Transforms saved backend data to frontend format
 * @param {Object} current - Current backend data structure
 * @returns {Object} Transformed frontend data structure
 */
const transformSavedData = (current) => {
  const result = {};

  // Transform array fields
  Object.entries(FIELD_MAPPINGS.ARRAY_FIELDS).forEach(
    ([frontendKey, backendKey]) => {
      result[frontendKey] = parseArrayField(current?.[backendKey]);
    }
  );

  // Transform date fields
  Object.entries(FIELD_MAPPINGS.DATE_FIELDS).forEach(
    ([frontendKey, backendKey]) => {
      result[frontendKey] = parseDate(current?.[backendKey]);
    }
  );

  // Transform single fields
  Object.entries(FIELD_MAPPINGS.SINGLE_FIELDS).forEach(
    ([frontendKey, backendKey]) => {
      result[frontendKey] = current?.[backendKey] || null;
    }
  );

  return result;
};

/**
 * Transforms frontend data to backend format for API calls
 * @param {Object} saved - Frontend data structure
 * @returns {Object} Transformed backend data structure
 */
const transformToBackend = (saved) => {
  const result = {};

  // Transform array fields
  Object.entries(FIELD_MAPPINGS.ARRAY_FIELDS).forEach(
    ([frontendKey, backendKey]) => {
      result[backendKey] = formatArrayField(saved?.[frontendKey]);
    }
  );

  // Transform date fields
  Object.entries(FIELD_MAPPINGS.DATE_FIELDS).forEach(
    ([frontendKey, backendKey]) => {
      result[backendKey] = saved?.[frontendKey]
        ? formatLocalDate(saved[frontendKey])
        : null;
    }
  );

  // Transform single fields
  Object.entries(FIELD_MAPPINGS.SINGLE_FIELDS).forEach(
    ([frontendKey, backendKey]) => {
      result[backendKey] = saved?.[frontendKey];
    }
  );
  return result;
};

/**
 * Renders a date range chip component
 * @param {DateRangeConfig} config - Date range configuration
 * @param {Object} savedFilterValues - Current filter values
 * @param {string} keyDateFilterType - Type of date filter
 * @returns {JSX.Element|null} Date range chip or null if no range
 */
const renderDateRangeChip = (config, savedFilterValues, keyDateFilterType) => {
  if (!config.hasRange(savedFilterValues)) return null;

  const { start, end } = config.getDateFields(savedFilterValues);

  return (
    <div
      key={config.key}
      className={`group flex items-center gap-2 px-3 py-1 rounded-full border shadow-sm hover:shadow-md transition-all ${config.className}`}
    >
      <i className={config.iconClass}></i>
      <span className={`font-semibold text-xs ${config.labelClass}`}>
        {config.getLabel(keyDateFilterType)}
      </span>
      <span className="text-gray-700 dark:text-gray-200 font-medium text-xs">
        {formatLocalDate(start)}
        <span className="mx-1 text-gray-400">→</span>
        {formatLocalDate(end)}
      </span>
    </div>
  );
};

/**
 * SingleFilterSelector Component
 *
 * A reusable filter selector component that provides a compact view of applied filters
 * and opens MyFilterBoard for detailed filter management. Supports both primary and
 * secondary filter scenarios with intelligent feature detection based on tabs configuration.
 *
 * Features:
 * - Compact filter display with visual chips using MyFilterBoard's icon configuration
 * - Integrated MyFilterBoard modal for filter editing
 * - Auto-detection of features from tabs_ configuration:
 *   - Secondary date filters: enabled if any tab contains "optDateFilters"
 *   - User validations: enabled if any tab contains "excludeInvalidUsers"
 * - Automatic data transformation between frontend and backend formats
 * - Date range handling with primary and secondary date filters
 * - Support for custom filter tabs configuration
 * - Consistent icons and labels with MyFilterBoard component
 *
 * @component
 * @param {SingleFilterSelectorProps} props - Component properties
 * @returns {JSX.Element} The SingleFilterSelector component
 *
 * @example
 * // Basic usage (auto-detects features from default tabs)
 * <SingleFilterSelector
 *   ticketDetail={ticketDetail}
 *   ticketNewData={ticketNewData}
 *   filterkey="primary_filter"
 *   isSecondary={false}
 *   callbackUpdate={handleFilterUpdate}
 *   filters={filters}
 *   fetchingFilters={false}
 *   keyDateFilterType="activity"
 * />
 */
function SingleFilterSelector({
  ticketDetail,
  ticketNewData,
  filterkey,
  isSecondary,
  callbackUpdate,
  filters,
  fetchingFilters,
  keyDateFilterType = "activity",
  tabs_, // tabs_ in MyFilterBoard (auto-detects features)
}) {
  const [openFilterBoard, setOpenFilterBoard] = useState(false);

  // Memoize filter config to prevent recreation on every render (HMR-compatible)
  const filterConfig = useMemo(() => getFilterConfig(), []);

  /**
   * Renders a filter value chip component
   * @param {string} key - Filter key name
   * @param {string|string[]} value - Filter value(s)
   * @param {function} getOptionsLabelValue - Function to get option labels
   * @returns {JSX.Element} Filter chip component
   */
  const renderFilterChip = useCallback(
    (key, value, getOptionsLabelValue) => {
      // Get icon from filterConfig, fallback to default
      const filterConfigItem = filterConfig[key];
      const iconElement = filterConfigItem?.icon || (
        <i className="pi pi-filter text-gray-400"></i>
      );

      // Get label from filterConfig, fallback to formatted key
      const displayLabel = filterConfigItem?.label || key.replace(/_/g, " ");

      // Convert array values to labels
      let displayValue = value;
      if (Array.isArray(value)) {
        displayValue = getOptionsLabelValue(key)
          .filter((x) => value.includes(x.value))
          .map((item) => item.label);
      }

      const formattedValue = Array.isArray(displayValue)
        ? displayValue.length > 2
          ? displayValue.slice(0, 2).join(", ") + ` +${displayValue.length - 2}`
          : displayValue.join(", ")
        : displayValue;

      return (
        <div
          key={key}
          className="group flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-1 rounded-full border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all cursor-pointer"
          tabIndex={0}
          title={`${displayLabel}: ${
            Array.isArray(displayValue) ? displayValue.join(", ") : displayValue
          }`}
        >
          <span className="group-hover:scale-110 transition-transform">
            {iconElement}
          </span>
          <span className="text-gray-600 dark:text-gray-300 font-medium text-xs">
            {displayLabel}
          </span>
          <span className="font-semibold text-gray-900 dark:text-gray-100 truncate max-w-[120px] group-hover:text-blue-700 text-xs">
            {formattedValue}
          </span>
        </div>
      );
    },
    [filterConfig]
  );

  // Memoize saved filter values to prevent unnecessary re-computations

  const savedFilterValues = useMemo(() => {
    const current = JSON.parse(
      ticketNewData[filterkey] || ticketDetail[filterkey] || "{}"
    );
    const dataFormatted = {
      // Key Date Range filters
      startDate: current?.start_date ? new Date(current.start_date) : null,
      endDate: current?.end_date ? new Date(current.end_date) : null,
      
      dateDiff: (current?.date_diff || "").split(",").filter((x) => x != ""),
      session: (current?.session || "").split(",").filter((x) => x != ""),

      experiment: current?.ab_test || null,
      variant: (current?.variant || "").split(",").filter((x) => x != ""),
      version: (current?.version || "").split(",").filter((x) => x != ""),
      country: (current?.country || "").split(",").filter((x) => x != ""),

      channel: (current?.channel || "").split(",").filter((x) => x != ""),
      campaign: (current?.campaign || "").split(",").filter((x) => x != ""),
      adgroup: (current?.adgroup || "").split(",").filter((x) => x != ""),
      creative: (current?.creative || "").split(",").filter((x) => x != ""),

      includeSegment: (current?.include_segment || "")
        .split(",")
        .filter((x) => x != ""),
      excludeSegment: (current?.exclude_segment || "")
        .split(",")
        .filter((x) => x != ""),
      segmentDateDiff: current?.segment_date_diff,

      optStartDate: current?.opt_start_date
        ? new Date(current.opt_start_date)
        : null,
      optEndDate: current?.opt_end_date ? new Date(current.opt_end_date) : null,

      // Add user validation filters
      excludeInvalidUsers: (current?.valid_users || "")
        .split(",")
        .filter((x) => x != ""),
    };
    return dataFormatted;
  }, [ticketDetail, ticketNewData]);

  const onFilterBoardClose = (data) => {
    setOpenFilterBoard(false);
    if (data.status == "OK") {
      const saved = data.data;
      const dataFormatted = {
        start_date: formatLocalDate(saved?.startDate),
        end_date: formatLocalDate(saved?.endDate),
        date_diff: (saved?.dateDiff || []).join(","),
        session: (saved?.session || []).join(","),

        ab_test: saved?.experiment,
        variant: (saved?.variant || []).join(","),
        version: (saved?.version || []).join(","),
        country: (saved?.country || []).join(","),

        channel: (saved?.channel || []).join(","),
        campaign: (saved?.campaign || []).join(","),
        adgroup: (saved?.adgroup || []).join(","),
        creative: (saved?.creative || []).join(","),

        include_segment: (saved?.includeSegment || []).join(","),
        exclude_segment: (saved?.excludeSegment || []).join(","),
        segment_date_diff: saved?.segmentDateDiff,

        // Add the new optional date range filters
        opt_start_date: saved?.optStartDate
          ? formatLocalDate(saved.optStartDate)
          : null,
        opt_end_date: saved?.optEndDate
          ? formatLocalDate(saved.optEndDate)
          : null,

        // Add user validation filters
        valid_users: (saved?.excludeInvalidUsers || []).join(","),
      };
      callbackUpdate({ [filterkey]: JSON.stringify(dataFormatted) });
    }
  };

  const getOptionsLabelValue = (key) => {
    let options = [];
    if (["includeSegment", "excludeSegment", "event"].includes(key)) {
      const events = (filters.event_metric || []).map((item) => ({
        value: item.event_id,
        label: item.event_name,
      }));
      const custom_events = (filters.custom_metric || []).map((item) => ({
        value: item.metric_id,
        label: item.metric_name,
      }));
      options = events.concat(custom_events);
    } else if (key == "customEvent") {
      options = (filters.custom_metric || []).map((item) => ({
        value: item.metric_id,
        label: item.metric_name,
      }));
    } else if (["dateDiff", "session"].includes(key)) {
      options = [...Array(30)].map((item, idx) => ({
        value: String(idx),
        label: String(idx),
      }));
    } else if (key == "segmentDateDiff") options = [];
    else if (key === "excludeInvalidUsers") {
      // Handle excludeInvalidUsers options using the same structure as MyFilterBoard
      options = [
        {
          value: "user_contain_first_open",
          label: "Users without first_open event",
        },
        {
          value: "user_multi_ab_experiment",
          label: "Multiple AB Experiments",
        },
        {
          value: "user_multi_variant",
          label: "Multiple Variants",
        },
        {
          value: "user_success_config",
          label: "Users without Successful Config Load",
        },
        {
          value: "non_multi_user_id",
          label: "Multi User ID",
        },
        {
          value: "valid_country_user",
          label: "Invalid Country Users",
        },
      ];
    } else {
      options = (filters[key] || []).map((item) => ({
        value: item,
        label: item,
      }));
    };
  }, [filters]);

  // Memoized filter board toggle handler
  const handleToggleFilterBoard = useCallback(() => {
    setOpenFilterBoard((prev) => !prev);
  }, []);

  return (
    <div
      className={`h-full flex items-start ${
        openFilterBoard ? "absolute w-[47%] z-23" : "z-22"
      } `}
    >
      <div
        className="bg-white hover:bg-gray-50 transition-colors duration-200
        shadow-sm hover:shadow-md rounded-xl p-4
        border border-gray-200 dark:border-gray-700 dark:bg-gray-800
        flex flex-col gap-2 w-full min-h-[120px]"
        style={{ minWidth: 0, position: "relative", overflow: "visible" }}
      >
        <div className="flex items-center justify-between h-[40px]">
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200">
            {isSecondary ? (
              <span className="flex items-center gap-2">
                <i className="pi pi-chart-line text-purple-500"></i>
                Comparative's filters
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <i className="pi pi-filter text-blue-500"></i>
                Primary's filters
              </span>
            )}
          </h3>
          <div className="flex items-center gap-2">
            <Button
              icon="pi pi-pencil"
              className="p-button-rounded p-button-text p-2"
              tooltip="Edit Filters"
              tooltipOptions={{ position: "left" }}
              onClick={handleToggleFilterBoard}
              disabled={fetchingFilters}
              aria-label="Open filter editor"
            />
          </div>
        </div>

        {openFilterBoard ? (
          <>
            <div
              className="fixed inset-0"
              onClick={() => setOpenFilterBoard(false)}
              role="button"
              tabIndex={0}
              aria-label="Close filter board"
              onKeyDown={(e) => {
                if (e.key === "Escape" || e.key === "Enter") {
                  setOpenFilterBoard(false);
                }
              }}
            ></div>
            <MyFilterBoard
              filters={filters}
              fetchingFilters={fetchingFilters}
              fullscreen={false}
              savedFilterValues_={savedFilterValues}
              onClose={onFilterBoardClose}
              keyDateFilterType={keyDateFilterType}
              tabs_={tabs_}
            />
          </>
        ) : (
          (() => {
            // --- Build toàn bộ chip vào mảng items ---
            const items = [];

            const hasKeyDateRange =
              savedFilterValues.startDate && savedFilterValues.endDate;

            const hasOptionalDateRange =
              savedFilterValues.optStartDate &&
              savedFilterValues.optEndDate &&
              savedFilterValues.optStartDate.getTime() > 0 &&
              savedFilterValues.optEndDate.getTime() > 0;

            const shouldShowOptionalDateRange = hasOptionalDateRange;

            if (hasKeyDateRange) {
              items.push(
                <div
                  key="key_date_range"
                  className="group inline-flex h-7 items-center gap-1.5
                             bg-gradient-to-r from-blue-50 to-blue-100
                             px-2 rounded-full border border-blue-200 shadow-sm"
                >
                  <i className="pi pi-calendar text-blue-500 text-xs"></i>
                  <span className="font-semibold text-blue-700 dark:text-blue-200 text-[12px]">
                    {keyDateFilterType === "install" ? "Install Date" : "Activity Date"}
                  </span>
                  <span className="text-gray-700 dark:text-gray-200 font-medium text-[12px]">
                    {formatLocalDate(savedFilterValues.startDate)}
                    <span className="mx-1 text-gray-400">→</span>
                    {formatLocalDate(savedFilterValues.endDate)}
                  </span>
                </div>
              );
            }

            if (shouldShowOptionalDateRange) {
              items.push(
                <div
                  key="opt_date_range"
                  className="group inline-flex h-7 items-center gap-1.5
                             bg-gradient-to-r from-purple-50 to-purple-100
                             px-2 rounded-full border border-purple-200 shadow-sm"
                >
                  <i className="pi pi-calendar text-purple-500 text-xs"></i>
                  <span className="font-semibold text-purple-700 dark:text-purple-200 text-[12px]">
                    {keyDateFilterType === "activity" ? "Install Date" : "Activity Date"}
                  </span>
                  <span className="text-gray-700 dark:text-gray-200 font-medium text-[12px]">
                    {formatLocalDate(savedFilterValues.optStartDate)}
                    <span className="mx-1 text-gray-400">→</span>
                    {formatLocalDate(savedFilterValues.optEndDate)}
                  </span>
                </div>
              );
            }

            const entries = Object.entries(savedFilterValues).filter(
              ([key, value]) => {
                if (key === "endDate") return false; // handled with startDate
                if (Array.isArray(value)) return value.length > 0;
                return value !== undefined && value !== null && value !== "";
              }
            );

            entries.forEach(([key, value]) => {
              if (["startDate", "endDate", "optStartDate", "optEndDate"].includes(key))
                return;

              const iconMap = {
                country: "pi pi-globe",
                platform: "pi pi-desktop",
                os: "pi pi-tablet",
                version: "pi pi-cog",
                gender: "pi pi-user",
                age: "pi pi-calendar",
                excludeInvalidUsers: "pi pi-user-check",
                experiment: "pi pi-play",
                variant: "pi pi-code",
              };
              const icon = iconMap[key] || "pi pi-filter";

              let displayVal = value;
              if (Array.isArray(value)) {
                displayVal = getOptionsLabelValue(key)
                  .filter((x) => value.includes(x.value))
                  .map((item) => item.label);
              }

              items.push(
                <div
                  key={key}
                  className="group inline-flex h-7 items-center gap-1.5
                             bg-white dark:bg-gray-800
                             px-2 rounded-full border border-gray-200 dark:border-gray-700
                             shadow-sm cursor-pointer"
                  tabIndex={0}
                  title={`${key.replace(/_/g, " ")}: ${
                    Array.isArray(displayVal) ? displayVal.join(", ") : displayVal
                  }`}
                >
                  <i className={`${icon} text-gray-400 group-hover:text-blue-500 text-xs`}></i>
                  <span className="capitalize text-gray-600 dark:text-gray-300 font-medium text-[12px]">
                    {key.replace(/_/g, " ")}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 truncate max-w-[120px] group-hover:text-blue-700 text-[12px]">
                    {Array.isArray(displayVal)
                      ? displayVal.length > 2
                        ? displayVal.slice(0, 2).join(", ") + ` +${displayVal.length - 2}`
                        : displayVal.join(", ")
                      : displayVal}
                  </span>
                </div>
              );
            });

            // Không có chip nào -> vẫn giữ chiều cao cố định, hiển thị placeholder
            if (
              items.length === 0 &&
              !hasKeyDateRange &&
              !shouldShowOptionalDateRange
            ) {
              return (
                <div className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-xs min-h-[87px] max-h-[87px] flex items-center">
                  <span className="text-gray-400 italic">No filters applied</span>
                </div>
              );
            }

            // Có chip -> clamp 2 dòng, phần dư +N
            return (
              <ClampTwoRows
                items={items}
                className="p-2 bg-gray-50 dark:bg-gray-700/50 text-xs"
              />
            );
          })()
        )}
      </div>
    </div>
  );
}

export default SingleFilterSelector;
