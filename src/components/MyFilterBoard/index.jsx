import { useState, useEffect, useMemo, useCallback, memo } from "react";
import { createPortal } from "react-dom";
import { Checkbox } from "primereact/checkbox";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Tooltip } from "primereact/tooltip";
import MyDateRangePicker from "../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import {
  FaCheckCircle,
  FaFilter,
  FaUserMinus,
  FaInfoCircle,
  FaTimes,
} from "react-icons/fa";
import { InputText } from "primereact/inputtext";
import { VirtualScroller } from "primereact/virtualscroller";
import { motion, AnimatePresence } from "framer-motion";
import InsetSpinner from "@/components/InsetSpinner";
import ErrorMessage from "@/components/ErrorMessage";

import {
  DEFAULT_DATE_OPTIONS,
  METRIC_CLASS_OPTIONS,
  DATE_FILTER_OPTIONS,
  VALID_USERS_OPTIONS,
} from "./constants";
import { getFilterConfig } from "./filterConfig.jsx";

/** Debounce hook */
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debouncedValue;
};

/** Default date range (yesterday, previous 7 days) */
const getDefaultDates = () => {
  const end = new Date();
  end.setDate(end.getDate() - 1);
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  return { startDate: start, endDate: end };
};

/* ===================== */
/*  UI small components  */
/* ===================== */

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
      <span className="truncate max-w-[200px]" title={opt.label}>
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
        if (value === opt.value) onValueChange(filterKey, null);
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

const ExcludeInvalidUsersItem = memo(
  ({ option, value, onValidUsersChange, disabled }) => {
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

/* ===================== */
/*     Main Component    */
/* ===================== */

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
  /* -------------------------------------------------------
     KEY SHIELD (fix gốc): chặn ancestor nuốt phím gõ chữ
     -------------------------------------------------------
     - Ở capture phase, nếu target là input/textarea/contentEditable
       thì NGĂN lan truyền (stopImmediatePropagation nếu có),
       NHƯNG KHÔNG preventDefault => trình duyệt vẫn chèn ký tự.
     - Chỉ tác dụng khi modal (fullscreen) đang mount ở trang này.
  ------------------------------------------------------- */
  useEffect(() => {
    const keyShield = (e) => {
      const t = e.target;
      const tag = t?.tagName;
      const isEditable =
        tag === "INPUT" || tag === "TEXTAREA" || (t && t.isContentEditable);

      if (isEditable) {
        if (typeof e.stopImmediatePropagation === "function") {
          e.stopImmediatePropagation();
        } else {
          e.stopPropagation();
        }
        // tuyệt đối KHÔNG preventDefault ở đây
      }
    };

    // capture=true để chạy trước mọi handler bubble ở ancestor
    document.addEventListener("keydown", keyShield, true);
    return () => document.removeEventListener("keydown", keyShield, true);
  }, []);
  /* ----------------------------------------------------- */

  const portalWithin = fullscreen
    ? document.getElementById("date-range-picker-button")
    : null;
  const filterConfigMemo = useMemo(() => getFilterConfig(), []);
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

  const mergedTabs = useMemo(
    () => ({ ...defaultTabs, ...tabs_ }),
    [defaultTabs, tabs_]
  );

  const showSecondaryDateFilter = useMemo(
    () => Object.values(mergedTabs).some((ks) => ks.includes("optDateFilters")),
    [mergedTabs]
  );
  const showUserValidations = useMemo(
    () =>
      Object.values(mergedTabs).some((ks) =>
        ks.includes("excludeInvalidUsers")
      ),
    [mergedTabs]
  );

  const [searchMap, setSearchMap] = useState({});
  const debouncedSearchMap = useDebounce(searchMap, 300);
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
    return allTabs.filter((tabName) => !hideTabs_.includes(tabName));
  }, [mergedTabs, hideTabs_]);

  const [filterValues, setFilterValues] = useState(() => {
    const { startDate, endDate } = getDefaultDates();
    const init = {};
    for (const k of Object.keys(savedFilterValues || {}))
      init[k] = savedFilterValues[k];

    init.startDate = savedFilterValues?.startDate
      ? new Date(savedFilterValues.startDate)
      : startDate;
    init.endDate = savedFilterValues?.endDate
      ? new Date(savedFilterValues.endDate)
      : endDate;

    init.optStartDate = savedFilterValues?.optStartDate
      ? new Date(savedFilterValues.optStartDate)
      : null;
    init.optEndDate = savedFilterValues?.optEndDate
      ? new Date(savedFilterValues.optEndDate)
      : null;

    init.keyDateFilterType =
      savedFilterValues?.keyDateFilterType !== undefined
        ? savedFilterValues.keyDateFilterType
        : keyDateFilterType;

    return init;
  });

  const tabFilterGroups = useMemo(() => {
    const currentKeyDateFilterType =
      filterValues.keyDateFilterType || keyDateFilterType;

    const createFilterGroup = (key) => {
      const config = filterConfigMemo[key];
      if (!config) {
        console.warn(`Filter config not found for key: ${key}`);
        return null;
      }
      const group = {
        key,
        label: config.label,
        icon: config.icon,
        ...(config.type ? { type: config.type } : {}),
      };
      if (key === "optDateFilters") {
        group.label =
          currentKeyDateFilterType === "activity"
            ? "Install Date"
            : "Activity Date";
      }
      return group;
    };

    const res = [];
    for (const [tabName, filterKeys] of Object.entries(mergedTabs)) {
      if (hideTabs_.includes(tabName)) continue;
      const list = [];
      for (const key of filterKeys) {
        if (key === "optDateFilters" && !showSecondaryDateFilter) continue;
        if (key === "excludeInvalidUsers" && !showUserValidations) continue;
        const g = createFilterGroup(key);
        if (g) list.push(g);
      }
      res.push(list);
    }
    return res;
  }, [
    mergedTabs,
    filterValues.keyDateFilterType,
    keyDateFilterType,
    showSecondaryDateFilter,
    showUserValidations,
    hideTabs_,
    filterConfigMemo,
  ]);

  const [activeTab, setActiveTab] = useState(0);
  const [selectedGroupIdx, setSelectedGroupIdx] = useState(() =>
    Array(tabs.length).fill(0)
  );
  useEffect(() => {
    setSelectedGroupIdx((prev) =>
      prev.length !== tabs.length ? Array(tabs.length).fill(0) : prev
    );
  }, [tabs.length]);

  const currentKey = useMemo(
    () => tabFilterGroups[activeTab]?.[selectedGroupIdx[activeTab]]?.key,
    [tabFilterGroups, activeTab, selectedGroupIdx]
  );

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
      if (["dateDiff", "session"].includes(key)) return DEFAULT_DATE_OPTIONS;
      if (key === "segmentDateDiff") return [];
      if (key === "significantInterval") return [];
      if (key === "metricClass") return METRIC_CLASS_OPTIONS;
      if (key === "baseline") {
        const variantValues = filterValues.variant || [];
        return variantValues.map((item) => ({ value: item, label: item }));
      }
      if (key === "keyDateFilterType") return DATE_FILTER_OPTIONS;
      if (key === "excludeInvalidUsers") return VALID_USERS_OPTIONS;

      return (filters[key] || []).map((item) => ({ value: item, label: item }));
    },
    [filters, filterValues.variant]
  );

  const getOptions = useMemo(() => {
    if (!currentKey) return [];
    const key = currentKey;
    const search = debouncedSearchMap[key] || "";
    let options = getOptionsLabelValue(key);

    if (search) {
      const s = search.toLowerCase();
      options = options.filter((x) => x.label.toLowerCase().includes(s));
    }

    const selected = filterValues[key] || [];
    const selectedItems = [];
    const unselectedItems = [];

    options.forEach((opt) => {
      const isSelected = Array.isArray(selected)
        ? selected.includes(opt.value)
        : selected === opt.value;
      (isSelected ? selectedItems : unselectedItems).push(opt);
    });

    options = [...selectedItems, ...unselectedItems];

    const selectedArray = Array.isArray(selected)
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
    customToShow.forEach((val) => {
      if (!options.some((x) => x.value === val)) {
        options.unshift({ value: val, label: val, isCustom: true });
      }
    });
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

  const handleValueChange = useCallback((key, value) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }));
  }, []);
  const handleSearchChange = useCallback((key, value) => {
    setSearchMap((prev) => ({ ...prev, [key]: value }));
  }, []);
  const handleCheckboxChange = useCallback((key, optValue, checked) => {
    setFilterValues((prev) => {
      const cur = prev[key] || [];
      return {
        ...prev,
        [key]: checked ? [...cur, optValue] : cur.filter((v) => v !== optValue),
      };
    });
  }, []);
  const handleValidUsersChange = useCallback((optionValue, shouldExclude) => {
    setFilterValues((prev) => {
      const cur = prev.excludeInvalidUsers || [];
      if (shouldExclude) {
        if (!cur.includes(optionValue))
          return { ...prev, excludeInvalidUsers: [...cur, optionValue] };
        return prev;
      } else {
        return {
          ...prev,
          excludeInvalidUsers: cur.filter((x) => x !== optionValue),
        };
      }
    });
  }, []);
  const handleSelectAll = useCallback(
    (key, options, checked) => {
      handleValueChange(key, checked ? options.map((o) => o.value) : []);
    },
    [handleValueChange]
  );
  const handleGroupToggle = useCallback((groupType) => {
    setExpandedEventGroups((p) => ({ ...p, [groupType]: !p[groupType] }));
  }, []);

  const handleClearAll = useCallback(() => {
    const { startDate, endDate } = getDefaultDates();
    setFilterValues({
      startDate,
      endDate,
      optStartDate: null,
      optEndDate: null,
      keyDateFilterType:
        filterValues.keyDateFilterType !== undefined
          ? filterValues.keyDateFilterType
          : keyDateFilterType,
    });
    setSearchMap({});
    setCustomValues({});
  }, [filterValues.keyDateFilterType, keyDateFilterType]);

  /* ---------- Renderers ---------- */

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

          let isSelected = false;
          let selectedCount = null;

          if (group.type === "dateRange") {
            let startDate, endDate;
            if (key === "dateFilters") {
              startDate = filterValues.startDate;
              endDate = filterValues.endDate;
            } else if (key === "optDateFilters") {
              startDate = filterValues.optStartDate;
              endDate = filterValues.optEndDate;
            }
            isSelected = !!(startDate && endDate);
          } else {
            isSelected =
              (Array.isArray(value) && value.length > 0) ||
              (!!value && !Array.isArray(value));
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
                ${isSelected ? "border-l-4 border-blue-400" : ""}`}
              onClick={() =>
                setSelectedGroupIdx((prev) => {
                  const arr = [...prev];
                  arr[tabIdx] = idx;
                  return arr;
                })
              }
            >
              <span>{group.icon}</span>
              <span>{group.label}</span>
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

  const renderValueSelector = useCallback(
    (tabIdx) => {
      const group = tabFilterGroups[tabIdx]?.[selectedGroupIdx[tabIdx]];
      if (!group) return null;

      const key = group.key;
      const options = getOptions;
      const value = filterValues[key];

      if (group.type === "dateRange") {
        const isPrimary = key === "dateFilters";
        const isOptional = key === "optDateFilters";

        if (isPrimary) {
          const kType = filterValues.keyDateFilterType || keyDateFilterType;
          const isActivity = kType === "activity";
          const currentStartDate = filterValues.startDate;
          const currentEndDate = filterValues.endDate;

          return (
            <div className="w-full sm:w-1/2 flex flex-col gap-2 px-2">
              <div className="font-semibold mb-2 text-gray-700">
                {group.label} value
              </div>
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
              <div className="relative">
                <label className="block font-medium mb-1 text-gray-600">
                  {isActivity ? "Activity" : "Install"} Date Range
                </label>
                <div style={{ position: "relative", zIndex: 99999 }}>
                  <MyDateRangePicker
                    startDate={currentStartDate}
                    endDate={currentEndDate}
                    onStartDateChange={(d) => handleValueChange("startDate", d)}
                    onEndDateChange={(d) => handleValueChange("endDate", d)}
                    vertical={true}
                    portalWithin={portalWithin}
                  />
                </div>
              </div>
            </div>
          );
        } else if (isOptional) {
          return (
            <div className="w-full sm:w-1/2 flex flex-col gap-2 px-2">
              <div className="font-semibold mb-2 text-gray-700">
                {group.label} value
              </div>
              <div className="flex flex-row">
                <div
                  style={{ position: "relative" }}
                  className="flex items-center gap-2"
                >
                  <MyDateRangePicker
                    startDate={filterValues.optStartDate}
                    endDate={filterValues.optEndDate}
                    onStartDateChange={(d) =>
                      handleValueChange("optStartDate", d)
                    }
                    onEndDateChange={(d) => handleValueChange("optEndDate", d)}
                    vertical={true}
                  />
                  {(filterValues.optStartDate || filterValues.optEndDate) && (
                    <Button
                      icon="pi pi-trash"
                      className="p-button-text p-button-sm text-gray-500 hover:text-red-500"
                      onClick={() => {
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
          );
        }
      }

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

      if (group.type === "number") {
        const min = 0;
        const max = 365;
        const isInvalid = value !== undefined && (value < min || value > max);
        return (
          <div className="w-full sm:w-1/2 flex flex-col gap-2 max-h-[450px] overflow-y-auto px-2">
            <div className="font-semibold mb-2 text-gray-700">
              {group.label} value
            </div>
            <div className="relative">
              <InputNumber
                value={value}
                onValueChange={(e) => handleValueChange(key, e.value)}
                placeholder="Enter a number"
                className={`flex-row rounded-lg max-width-[80px] transition-all text-sm !rounded-none ${
                  isInvalid ? "border-red-500 ring-2 ring-red-200" : ""
                }`}
                min={min}
                max={max}
                showButtons
                size="small"
                buttonLayout="horizontal"
                incrementButtonClassName="bg-blue-300 rounded-tr-lg rounded-br-lg !rounded-l-none"
                decrementButtonClassName="bg-blue-300 rounded-tl-lg rounded-bl-lg !rounded-r-none"
                inputClassName="text-sm"
                style={{ minWidth: 0 }}
                useGrouping={false}
                aria-label={`${group.label} value input`}
                incrementButtonAriaLabel="Increase value"
                decrementButtonAriaLabel="Decrease value"
              />
              {isInvalid && (
                <div className="absolute left-0 mt-1 text-xs text-red-500 bg-white px-2 py-1 rounded shadow z-10">
                  Value must be between {min} and {max}
                </div>
              )}
            </div>
          </div>
        );
      }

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
                      const allValues = VALID_USERS_OPTIONS.map(
                        (opt) => opt.value
                      );
                      handleValueChange(key, allValues);
                    } else {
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

  const renderSelectedValues = useCallback(
    (tabIdx) => (
      <div className="w-full sm:w-1/4 flex flex-col gap-2 pl-0 sm:pl-2 border-t sm:border-t-0 sm:border-l border-gray-100 min-h-0 max-h-[340px] overflow-y-auto">
        <div className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
          <FaCheckCircle className="text-blue-400" /> Selected values
        </div>
        {tabFilterGroups[tabIdx]?.map((group) => {
          const key = group.key;
          const value = filterValues[key];
          let display = null;

          if (group.type === "dateRange") {
            let startDate, endDate;
            if (key === "dateFilters") {
              startDate = filterValues.startDate;
              endDate = filterValues.endDate;
            } else if (key === "optDateFilters") {
              startDate = filterValues.optStartDate;
              endDate = filterValues.optEndDate;
            }
            display =
              startDate && endDate ? (
                <div className="flex flex-col">
                  <span className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs">
                    {startDate.toLocaleDateString()} -{" "}
                    {endDate.toLocaleDateString()}
                  </span>
                </div>
              ) : (
                <span className="text-xs text-gray-400">None</span>
              );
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
              const map = getOptionsLabelValue(key).reduce(
                (acc, o) => ((acc[o.value] = o.label), acc),
                {}
              );
              const shown = value.slice(0, 5);
              const hiddenCount = value.length - shown.length;
              display = (
                <>
                  {shown.map((v, i) => {
                    const labelText = map[v] || String(v);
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
            if (Array.isArray(value) && value.length > 0) {
              const map = VALID_USERS_OPTIONS.reduce(
                (acc, o) => ((acc[o.value] = o.label), acc),
                {}
              );
              const shown = value.slice(0, 3);
              const hiddenCount = value.length - shown.length;
              display = (
                <>
                  {shown.map((ruleKey, i) => {
                    const labelText = map[ruleKey] || String(ruleKey);
                    return (
                      <span
                        key={i}
                        className="bg-red-100 text-red-700 rounded px-2 py-0.5 text-xs truncate max-w-[200px] flex items-center gap-1"
                        title={`Exclude: ${labelText}`}
                      >
                        <FaTimes size="8" /> {labelText}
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
              const map = getOptionsLabelValue(key).reduce(
                (acc, o) => ((acc[o.value] = o.label), acc),
                {}
              );
              const shown = value.slice(0, 5);
              const hiddenCount = value.length - shown.length;
              display = (
                <>
                  {shown.map((v, i) => {
                    const labelText = map[v] || String(v);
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

  const filterData = useCallback(() => {
    const keepFilters = keepFilterKeys.reduce((acc, key) => {
      if (savedFilterValues?.[key] !== undefined)
        acc[key] = savedFilterValues[key];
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
      for (const [k, v] of Object.entries(ticket)) {
        if (JSON.stringify(savedFilterValues[k]) !== JSON.stringify(v)) {
          hasChanges = true;
          break;
        }
      }
    } else {
      hasChanges = true;
    }
    return { ticket, validated: true, hasChanges };
  }, [filterValues, savedFilterValues, keepFilterKeys]);

  const onSave = useCallback(() => {
    setCustomValues((prev) => {
      const next = { ...prev };
      for (const k in next) {
        const selected = filterValues[k] || [];
        next[k] = next[k].filter((val) => selected.includes(val));
      }
      return next;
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
      onClose({ data: data.ticket, status: "OK" });
    }
  }, [filterValues, filterData, onClose, localKey]);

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
      <div className="relative text-sm flex flex-col overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <InsetSpinner loading={fetchingFilters} />
        <div className="dark:bg-gray-800 flex flex-col bg-white">
          <div className="flex justify-between items-center border-b bg-white min-w-0">
            <div className="flex overflow-x-auto scrollbar-hide text-xs font-semibold min-w-0 flex-shrink">
              {tabs.map((tab, idx) => {
                const filterGroups = tabFilterGroups[idx];
                let selectedCount = 0;
                if (filterGroups) {
                  selectedCount = filterGroups.reduce((acc, group) => {
                    const key = group.key;
                    const value = filterValues[key];
                    if (group.type === "dateRange") {
                      let hasDate = false;
                      if (key === "dateFilters") {
                        hasDate = !!(
                          filterValues.startDate && filterValues.endDate
                        );
                      } else if (key === "optDateFilters") {
                        hasDate = !!(
                          filterValues.optStartDate && filterValues.optEndDate
                        );
                      }
                      return acc + (hasDate ? 1 : 0);
                    }
                    if (Array.isArray(value))
                      return acc + (value.length > 0 ? 1 : 0);
                    if (value !== undefined && value !== null && value !== "")
                      return acc + 1;
                    return acc;
                  }, 0);
                }
                return (
                  <button
                    key={tab}
                    className={`px-4 py-3 focus:outline-none transition-all duration-150 whitespace-nowrap flex-shrink-0
                      ${
                        activeTab === idx
                          ? "border-b-2 border-blue-500 text-blue-700 bg-white shadow"
                          : "text-gray-500 bg-gray-50 hover:bg-white"
                      }`}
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
                    onStartDateChange={(d) => handleValueChange("startDate", d)}
                    onEndDateChange={(d) => handleValueChange("endDate", d)}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="p-4 h-full min-h-[380px] max-h-[400px] relative flex flex-col">
            <div className="flex flex-col sm:flex-row gap-4 flex-1 min-h-0">
              {renderGroupSelector(activeTab)}
              {renderValueSelector(activeTab)}
              {renderSelectedValues(activeTab)}
            </div>
          </div>

          {/* Sticky footer for action buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-2 p-2 bg-white sticky bottom-0 z-10 border-t border-gray-100">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="min-w-[60px] h-10 px-4 p-button-rounded p-button-text text-gray-500 flex items-center justify-center"
              onClick={() => onClose({ status: "CANCEL" })}
            />
            <Button
              label="Clear"
              icon="pi pi-trash"
              className="min-w-[60px] h-10 px-4 p-button-rounded p-button-danger flex items-center justify-center ml-0 sm:ml-4"
              onClick={handleClearAll}
              type="button"
            />
            <Button
              onClick={onSave}
              icon="pi pi-check"
              label={fetchingFilters ? "Loading..." : "Save"}
              className="min-w-[60px] h-10 px-4 p-button-rounded bg-blue-500 text-white hover:bg-blue-600 flex items-center justify-center shadow"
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
      renderGroupSelector,
      renderValueSelector,
      renderSelectedValues,
    ]
  );

  if (fullscreen) {
    // Add responsive modal width
    const portalWithin = document.getElementById("modal-root");
    return createPortal(
      <AnimatePresence>
        <motion.div
          className="fixed inset-0 bg-gray-600/50 flex items-center justify-center"
          style={{ zIndex: "var(--modal-z,1050)" }}
          {...overlayVariants}
        >
          <div
            className="absolute z-[-1] w-full h-full"
            onClick={() => onClose({ status: "CANCEL" })}
          />
          <motion.div
            className="w-full max-w-full sm:w-[990px]"
            style={{ zIndex: "calc(var(--modal-z,1050) + 1)" }}
            {...modalVariants}
          >
            {filterBoard}
          </motion.div>
        </motion.div>
      </AnimatePresence>,
      typeof window !== "undefined" && window.document && window.document.body
        ? window.document.body
        : document.body
    );
  }
  return filterBoard;
});

export default MyFilterBoard;
