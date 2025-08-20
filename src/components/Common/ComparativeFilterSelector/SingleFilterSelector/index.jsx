import { useState, useMemo, useCallback } from "react";
import { Button } from "primereact/button";
import MyFilterBoard, {
  getFilterConfig,
  VALID_USERS_OPTIONS,
  DEFAULT_DATE_OPTIONS,
  METRIC_CLASS_OPTIONS,
  DATE_FILTER_OPTIONS,
} from "@/components/MyFilterBoard";
import { formatLocalDate } from "@/utils/datetime";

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
    try {
      const current = JSON.parse(
        ticketNewData[filterkey] || ticketDetail[filterkey] || "{}"
      );
      return transformSavedData(current);
    } catch (error) {
      console.warn("Failed to parse filter data:", error);
      return {};
    }
  }, [ticketDetail, ticketNewData, filterkey]);

  // Memoized callback for filter board close to prevent unnecessary re-renders
  const onFilterBoardClose = useCallback(
    (data) => {
      setOpenFilterBoard(false);
      if (data.status === "OK") {
        try {
          const dataFormatted = transformToBackend(data.data);
          callbackUpdate({ [filterkey]: JSON.stringify(dataFormatted) });
        } catch (error) {
          console.error("Failed to transform filter data:", error);
        }
      }
    },
    [filterkey, callbackUpdate]
  );

  // Memoized options label value function for better performance
  const getOptionsLabelValue = useMemo(() => {
    /**
     * Gets option label-value pairs for a given filter key
     * @param {string} key - Filter key name
     * @returns {FilterOption[]} Array of option objects with value and label
     */
    return (key) => {
      // Return predefined options if available
      if (FILTER_OPTIONS[key]) {
        return FILTER_OPTIONS[key];
      }

      // Handle special cases for segment filters
      if (["includeSegment", "excludeSegment", "event"].includes(key)) {
        const events = (filters.event_metric || []).map((item) => ({
          value: item.event_id,
          label: item.event_name,
        }));
        const custom_events = (filters.custom_metric || []).map((item) => ({
          value: item.metric_id,
          label: item.metric_name,
        }));
        return events.concat(custom_events);
      }

      // Handle custom events
      if (key === "customEvent") {
        return (filters.custom_metric || []).map((item) => ({
          value: item.metric_id,
          label: item.metric_name,
        }));
      }

      // Segment date diff has no predefined options
      if (key === "segmentDateDiff") {
        return [];
      }

      // Default case: map filter array to options
      return (filters[key] || []).map((item) => ({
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
                <i className="pi pi-chart-bar text-blue-500"></i>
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
            {/* Close button removed as per instructions */}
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
          <div className="flex flex-wrap gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-xs min-h-[44px]">
            {(() => {
              if (!savedFilterValues) {
                return (
                  <span className="text-gray-400 italic">
                    No filters applied
                  </span>
                );
              }

              // Filter out date fields and empty values
              const filterEntries = Object.entries(savedFilterValues).filter(
                ([key, value]) => {
                  if (
                    [
                      "startDate",
                      "endDate",
                      "optStartDate",
                      "optEndDate",
                    ].includes(key)
                  )
                    return false;
                  if (Array.isArray(value)) return value.length > 0;
                  return value !== undefined && value !== null && value !== "";
                }
              );

              // Check for date ranges
              const hasPrimaryRange =
                DATE_RANGE_CONFIG.primary.hasRange(savedFilterValues);
              const hasSecondaryRange =
                DATE_RANGE_CONFIG.secondary.hasRange(savedFilterValues);

              return (
                <>
                  {/* Primary date range */}
                  {renderDateRangeChip(
                    DATE_RANGE_CONFIG.primary,
                    savedFilterValues,
                    keyDateFilterType
                  )}

                  {/* Secondary date range */}
                  {renderDateRangeChip(
                    DATE_RANGE_CONFIG.secondary,
                    savedFilterValues,
                    keyDateFilterType
                  )}

                  {/* Filter chips */}
                  {filterEntries.map(([key, value]) =>
                    renderFilterChip(key, value, getOptionsLabelValue)
                  )}

                  {/* No filters message */}
                  {filterEntries.length === 0 &&
                    !hasPrimaryRange &&
                    !hasSecondaryRange && (
                      <span className="text-gray-400 italic">
                        No filters applied
                      </span>
                    )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}

export default SingleFilterSelector;
