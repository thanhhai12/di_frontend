import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Checkbox } from 'primereact/checkbox';
import { Slider } from 'primereact/slider';
import { MultiSelect } from 'primereact/multiselect';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import ErrorMessage from '../ErrorMessage';
import { useSelector, useDispatch } from "react-redux";
import MyDateRangePicker from '../AbTestTicket/AbTestNewTicket/MyDateRangePicker';
import { FaCheckCircle, FaFilter, FaCalendarAlt } from "react-icons/fa";
import { MdOutlineSegment } from "react-icons/md";
import { InputText } from "primereact/inputtext";
import { VirtualScroller } from 'primereact/virtualscroller';
import InsetSpinner from '../InsetSpinner';
import { motion, AnimatePresence } from "framer-motion";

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

// Helper to get yesterday and 7 days before
const getDefaultDates = () => {
  const end = new Date();
  end.setDate(end.getDate() - 1); // yesterday
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 days before yesterday
  return { startDate: start, endDate: end };
};

function MyFilterBoard({
  savedFilterValues_,
  keepFilterKeys = [],
  onClose,
  localKey,
  filters,
  fetchingFilters,
  fullscreen = true,
  showDatePicker = true,
  tabs_,
  tabFilterGroups_
}) {
  // Store search value per filter key with debouncing
  const [searchMap, setSearchMap] = useState({});
  const debouncedSearchMap = useDebounce(searchMap, 300);
  
  // Track custom values per filter key
  const [customValues, setCustomValues] = useState({});
  const [error, setError] = useState(null);

  const savedFilterValues = savedFilterValues_ || JSON.parse(localStorage.getItem(localKey.filterValue))

  const [expandedEventGroups, setExpandedEventGroups] = useState({
    default: true,
    custom: true,
  });

  const tabs = tabs_ || ["General filters", "MKT filters", "User segment"]
  // Define filter groups for each tab
  const tabFilterGroups = tabFilterGroups_ || [
    [
      { key: "dateDiff", label: "Date diff", icon: <FaCalendarAlt className="text-blue-400" /> },
      { key: "session", label: "Session", icon: <FaCalendarAlt className="text-blue-400" /> },
      { key: "experiment", type: "single", label: "Exp.", icon: <FaFilter className="text-blue-400" /> },
      { key: "variant", label: "Variant", icon: <FaFilter className="text-green-400" /> },
      { key: "version", label: "Version", icon: <FaFilter className="text-purple-400" /> },
      { key: "country", label: "Country", icon: <FaFilter className="text-yellow-400" /> }
    ],
    [
      { key: "channel", label: "Channel", icon: <FaFilter className="text-pink-400" /> },
      { key: "campaign", label: "Campaign", icon: <FaFilter className="text-indigo-400" /> },
      { key: "adgroup", label: "Adgroup", icon: <FaFilter className="text-teal-400" /> },
      { key: "creative", label: "Creative", icon: <FaFilter className="text-orange-400" /> }
    ],
    [
      { key: "includeSegment", label: "Include event", icon: <MdOutlineSegment className="text-blue-400" /> },
      { key: "excludeSegment", label: "Exclude event", icon: <MdOutlineSegment className="text-red-400" /> },
      { key: "segmentDateDiff", label: "Segment date diff", icon: <FaCalendarAlt className="text-gray-400" /> }
    ]
  ];

  // State for each filter value
  const [filterValues, setFilterValues] = useState(() => {
    const { startDate, endDate } = getDefaultDates();
    return {
      dateDiff: savedFilterValues?.dateDiff,
      session: savedFilterValues?.session,
      experiment: savedFilterValues?.experiment,
      variant: savedFilterValues?.variant,
      version: savedFilterValues?.version,
      country: savedFilterValues?.country,
      channel: savedFilterValues?.channel,
      campaign: savedFilterValues?.campaign,
      adgroup: savedFilterValues?.adgroup,
      creative: savedFilterValues?.creative,
      includeSegment: savedFilterValues?.includeSegment,
      excludeSegment: savedFilterValues?.excludeSegment,
      segmentDateDiff: savedFilterValues?.segmentDateDiff,
      startDate: savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : startDate,
      endDate: savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : endDate,
    };
  });

  // State for selected filter group in each tab
  const [activeTab, setActiveTab] = useState(0);
  const [selectedGroupIdx, setSelectedGroupIdx] = useState(Array(tabs.length).fill(0));
  const currentKey = tabFilterGroups[activeTab][selectedGroupIdx[activeTab]].key

  // Map filter key to options with memoization
  const getOptionsLabelValue = useCallback((key) => {
    let options = []
    if (["includeSegment", "excludeSegment", "event"].includes(key)) {
      const events = (filters.event_metric || [])
        .map(item => ({ value: item.event_id, label: item.event_name }));
      const custom_events = (filters.custom_metric || [])
        .map(item => ({ value: item.metric_id, label: item.metric_name, type: "custom" }));
      options = events.concat(custom_events)
    } else if (key == "customEvent") {
      options = (filters.custom_metric || [])
        .map(item => ({ value: item.metric_id, label: item.metric_name }));
    } else if (["dateDiff", "session"].includes(key)) {
      options = [...Array(30)]
        .map((item, idx) => ({ value: String(idx), label: String(idx) }))
    } else if (key == "segmentDateDiff" || key == "significantInterval") {
      options = [];
    } else if (key == "metricClass") {
      options = [
        { value: "mean", label: "Mean" },
        { value: "median", label: "Median" },
      ]
    } else if (key == "baseline") {
      // Get baseline options from variant filter values
      const variantValues = filterValues.variant || [];
      options = variantValues.map(item => ({ value: item, label: item }));
    } else {
      options = (filters[key] || [])
        .map((item) => ({ value: item, label: item }));
    }
    return options
  }, [filters, filterValues.variant]);

  // Optimized options calculation with better memoization
  const getOptions = useMemo(() => {
    const key = currentKey;
    const search = debouncedSearchMap[key] || "";
    let options = getOptionsLabelValue(key);
    
    // Filter options only if there's a search term
    if (search) {
      const searchLower = search.toLowerCase();
      options = options.filter(x => x.label.toLowerCase().includes(searchLower));
    }
    
    // Sort with selected items first
    const selected = filterValues[key] || [];
    options.sort((a, b) => {
      const aSelected = selected.includes(a.value);
      const bSelected = selected.includes(b.value);
      return bSelected - aSelected;
    });
    
    // Handle custom values
    let selectedArray = Array.isArray(selected) ? selected : (selected ? [selected] : []);
    const customForKey = customValues[key] || [];
    const customToShow = [...new Set([...customForKey, ...selectedArray.filter(v => !options.some(x => x.value === v))])];
    
    // Add custom values to options
    customToShow.forEach(val => {
      if (!options.some(x => x.value === val)) {
        options.unshift({ value: val, label: val, isCustom: true });
      }
    });
    
    // Add search value as custom option if it doesn't exist
    if (search && !options.some(x => x.label.toLowerCase() === search.toLowerCase())) {
      options.unshift({ value: search, label: search, isCustom: true });
    }
    
    return options;
  }, [currentKey, debouncedSearchMap, filterValues, customValues, getOptionsLabelValue]);


  // Handle filter value change with useCallback for better performance
  const handleValueChange = useCallback((key, value) => {
    setFilterValues(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  // Optimized search handler
  const handleSearchChange = useCallback((key, value) => {
    setSearchMap(prev => ({ ...prev, [key]: value }));
  }, []);

  // Optimized checkbox change handler
  const handleCheckboxChange = useCallback((key, optValue, checked) => {
    setFilterValues(prev => {
      const currentValue = prev[key] || [];
      if (checked) {
        return { ...prev, [key]: [...currentValue, optValue] };
      } else {
        return { ...prev, [key]: currentValue.filter(v => v !== optValue) };
      }
    });
  }, []);

  // Optimized select all handler
  const handleSelectAll = useCallback((key, options, checked) => {
    if (checked) {
      handleValueChange(key, options.map(opt => opt.value));
    } else {
      handleValueChange(key, []);
    }
  }, [handleValueChange]);

  // Memoized components for better performance
  const CheckboxItem = useCallback(({ opt, value, filterKey, disabled }) => (
    <label key={opt.value} className="flex items-center gap-2 cursor-pointer rounded hover:bg-blue-50 px-2 py-1 transition w-full">
      <Checkbox
        checked={Array.isArray(value) && value.includes(opt.value)}
        onChange={e => handleCheckboxChange(filterKey, opt.value, e.target.checked)}
        disabled={disabled}
        className="accent-blue-500"
      />
      <span className="truncate max-w-[180px]" title={opt.label}>{opt.label}</span>
      {opt.isCustom && <span className="ml-2 text-xs text-blue-200">New</span>}
    </label>
  ), [handleCheckboxChange]);

  const RadioItem = useCallback(({ opt, value, filterKey, disabled }) => (
    <label key={opt.value} className="flex items-center gap-2 cursor-pointer rounded hover:bg-blue-50 px-2 py-1 transition">
      <input
        type="radio"
        name={`radio-${filterKey}`}
        checked={value === opt.value}
        onClick={() => {
          if (value === opt.value) {
            handleValueChange(filterKey, null);
          }
        }}
        onChange={() => handleValueChange(filterKey, opt.value)}
        disabled={disabled}
        className="accent-blue-500"
      />
      <span className="truncate max-w-[180px]" title={opt.label}>{opt.label}</span>
      {value === opt.value && <FaCheckCircle className="text-blue-400 ml-2" />}
      {opt.isCustom && <span className="ml-2 text-xs text-gray-500">New</span>}
    </label>
  ), [handleValueChange]);

  const GroupHeader = useCallback(({ item, onToggle }) => {
    const expanded = expandedEventGroups[item.groupType];
    return (
      <button
        type="button"
        className={`flex items-center gap-2 px-2 py-1 rounded font-semibold text-gray-700 bg-gray-50 hover:bg-blue-50 transition w-full`}
        style={{ cursor: "pointer" }}
        onClick={() => onToggle(item.groupType)}
      >
        <span className={item.groupType === "custom" ? "text-pink-500" : "text-blue-500"}>
          {expanded ? "▼" : "▶"}
        </span>
        <span>{item.label}</span>
      </button>
    );
  }, [expandedEventGroups]);

  const handleGroupToggle = useCallback((groupType) => {
    setExpandedEventGroups(prev => ({
      ...prev,
      [groupType]: !prev[groupType],
    }));
  }, []);
  // Clear all filters handler
  const handleClearAll = useCallback(() => {
    const { startDate, endDate } = getDefaultDates();
    setFilterValues({
      startDate,
      endDate,
    });
    setSearchMap({});
    setCustomValues({});
    // Optionally clear localStorage
    // localStorage.removeItem(localKey.filterValue);
    // localStorage.removeItem(localKey.filterId);
  }, []);

  // Render left column: filter group selector
  const renderGroupSelector = (tabIdx) => (
    <div className="w-full sm:w-1/4 flex flex-row sm:flex-col gap-2 pr-0 sm:pr-2 border-b sm:border-b-0 sm:border-r border-gray-100">
      <div className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
        <FaFilter className="text-gray-400" /> Filter group
      </div>
      {tabFilterGroups[tabIdx].map((group, idx) => {
        const key = group.key;
        const value = filterValues[key];
        const isActive = selectedGroupIdx[tabIdx] === idx;
        const isSelected = (Array.isArray(value) && value.length > 0) || (!!value && !Array.isArray(value));
        // Calculate selected count for array values
        let selectedCount = null;
        if (Array.isArray(value) && value.length > 0) {
          selectedCount = value.length;
        }
        return (
          <button
            key={group.key}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-150
                ${isActive ? "bg-blue-100 text-blue-700 font-semibold shadow" : "hover:bg-gray-50 text-gray-700"}
                ${isSelected ? "border-l-4 border-blue-400" : ""}
              `}
            onClick={() => {
              setSelectedGroupIdx(prev => {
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
              <span className="text-gray-400 rounded px-1 text-xs">+{selectedCount}</span>
            )}
            {isSelected && <FaCheckCircle className="ml-auto text-blue-400" />}
          </button>
        );
      })}
    </div>
  );

  // Render middle column: filter value selector (show all options directly, not dropdown)
  const renderValueSelector = (tabIdx) => {
    const group = tabFilterGroups[tabIdx][selectedGroupIdx[tabIdx]];
    const key = group.key;
    const options = getOptions;
    const value = filterValues[key];

    // Single select based on group type
    if (group.type === "single") {
      const search = searchMap[key] || "";
      return (
        <div className="w-full sm:w-1/2 flex flex-col gap-2 max-h-[340px] overflow-y-auto px-2">
          <div className="font-semibold mb-2 text-gray-700">{group.label} value</div>
          <div className="flex flex-col gap-1">
            <InputText
              style={{ 'padding': "2px" }}
              placeholder='Search...'
              value={search}
              onChange={e => handleSearchChange(key, e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && search) {
                  if (value !== search) handleValueChange(key, search);
                  setCustomValues(prev => ({
                    ...prev,
                    [key]: [...new Set([...(prev[key] || []), search])]
                  }));
                }
              }}
            />
            {options.length === 0 && (
              <span className="text-xs text-gray-400">No options</span>
            )}
            {options.map(opt => (
              <RadioItem 
                key={opt.value}
                opt={opt}
                value={value}
                filterKey={key}
                disabled={fetchingFilters}
              />
            ))}
          </div>
        </div>
      );
    }

    // Input number based on group type
    if (group.type === "number") {
      return (
        <div className="w-full sm:w-1/2 flex flex-col gap-2 max-h-[340px] overflow-y-auto px-2">
          <div className="font-semibold mb-2 text-gray-700">{group.label} value</div>
          <InputNumber
            value={value}
            onValueChange={e => handleValueChange(key, e.value)}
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

    // Multi select (checkboxes)
    const search = searchMap[key] || "";
    return (
      <div className="w-full sm:w-1/2 flex flex-col gap-2 overflow-y-auto px-2">
        <div className="font-semibold mb-2 text-gray-700">{group.label} value</div>
        <InputText
          style={{ 'padding': "2px" }}
          placeholder='Search...'
          value={search}
          onChange={e => handleSearchChange(key, e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && search) {
              // Only add if not already selected
              if (!Array.isArray(value) || !value.includes(search)) {
                handleValueChange(key, [...(value || []), search]);
                setCustomValues(prev => ({
                  ...prev,
                  [key]: [...new Set([...(prev[key] || []), search])]
                }));
              }
            }
          }}
        />
        <div className="flex flex-col">
          {options.length > 0 && (
            <label className="flex items-center gap-2 cursor-pointer font-medium text-blue-600 hover:bg-blue-50 px-2 py-1 rounded">
              <Checkbox
                checked={Array.isArray(value) && value.length === options.length && options.length > 0}
                onChange={e => handleSelectAll(key, options, e.target.checked)}
                disabled={fetchingFilters || options.length === 0}
                className="accent-blue-500"
              />
              <span>Select all</span>
            </label>
          )}
          {options.length === 0 && (
            <span className="text-xs text-gray-400">No options</span>
          )}
          {options.length > 0 && (() => {
            const customEvents = options.filter(x => x.type == "custom")
            if (customEvents.length == 0) {
              return <VirtualScroller
                items={options}
                itemSize={38}
                style={{ height: '240px' }}
                itemTemplate={(opt) => (
                  <CheckboxItem 
                    key={opt.value}
                    opt={opt}
                    value={value}
                    filterKey={key}
                    disabled={fetchingFilters}
                  />
                )}
              />
            } else {
              const defaultEvents = options.filter(x => x.type != "custom")
              // Prepare grouped items for VirtualScroller
              const groupedItems = [
                { type: "group", groupType: "default", label: `Default Events (${defaultEvents.length})` },
                ...(
                  expandedEventGroups.default
                    ? defaultEvents.map(opt => ({ ...opt, groupType: "default", type: "item" }))
                    : []
                ),
                { type: "group", groupType: "custom", label: `Custom Events (${customEvents.length})` },
                ...(
                  expandedEventGroups.custom
                    ? customEvents.map(opt => ({ ...opt, groupType: "custom", type: "item" }))
                    : []
                ),
              ];
              return (
                <VirtualScroller
                  items={groupedItems}
                  itemSize={38}
                  style={{ height: '240px' }}
                  itemTemplate={(item) => {
                    if (item.type === "group") {
                      return (
                        <GroupHeader 
                          key={item.groupType}
                          item={item}
                          onToggle={handleGroupToggle}
                        />
                      );
                    }
                    // Render event item
                    return (
                      <label key={item.value} className={`flex items-center gap-2 cursor-pointer rounded hover:bg-${item.groupType === "custom" ? "pink" : "blue"}-50 px-2 py-1 transition w-full`}>
                        <Checkbox
                          checked={Array.isArray(value) && value.includes(item.value)}
                          onChange={e => handleCheckboxChange(key, item.value, e.target.checked)}
                          disabled={fetchingFilters}
                          className={item.groupType === "custom" ? "accent-pink-500" : "accent-blue-500"}
                        />
                        <span className="truncate max-w-[180px]" title={item.label}>{item.label}</span>
                        {item.isCustom && <span className="ml-2 text-xs text-pink-500">New</span>}
                      </label>
                    );
                  }}
                />
              );
            }
          }
          )()}
        </div>
      </div>
    );
  };

  // Render right column: selected values for all filters in tab
  const renderSelectedValues = (tabIdx) => (
    <div className="w-full sm:w-1/4 flex flex-col gap-2 pl-0 sm:pl-2 border-t sm:border-t-0 sm:border-l border-gray-100">
      <div className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
        <FaCheckCircle className="text-blue-400" /> Selected values
      </div>
      {tabFilterGroups[tabIdx].map(group => {
        const key = group.key;
        let value = filterValues[key]
        if (Array.isArray(value)) {
          value = getOptionsLabelValue(key).filter(x => filterValues[key].includes(x.value));
        }
        let display = null;
        if (group.type === "number") {
          display = value !== null && value !== undefined ? value : <span className="text-xs text-gray-400">None</span>;
        } else if (group.type === "single") {
          display = value ? (
            <span
              className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs truncate max-w-[120px] inline-block"
              title={value}
            >
              {value}
            </span>
          ) : <span className="text-xs text-gray-400">None</span>;
        } else if (key === "includeSegment" || key === "excludeSegment") {
          if (Array.isArray(value) && value.length > 0) {
            const shown = value.slice(0, 5);
            const hiddenCount = value.length - shown.length;
            display = (
              <>
                {shown.map((v, i) => (
                  <span
                    key={i}
                    className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs truncate max-w-[120px] inline-block"
                    title={typeof v === "object" && v.label ? v.label : v}
                  >
                    {typeof v === "object" && v.label ? v.label : v}
                  </span>
                ))}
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
        } else {
          if (Array.isArray(value) && value.length > 0) {
            const shown = value.slice(0, 5);
            const hiddenCount = value.length - shown.length;
            display = (
              <>
                {shown.map((v, i) => (
                  <span
                    key={i}
                    className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs truncate max-w-[120px] inline-block"
                    title={typeof v === "object" && v.label ? v.label : v}
                  >
                    {typeof v === "object" && v.label ? v.label : v}
                  </span>
                ))}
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
  );

  // Save logic
  const filterData = () => {
    const keepFilters = keepFilterKeys.reduce((acc, key) => {
      acc[key] = savedFilterValues[key]
      return acc;
    }, {});
    const ticket = {
      ...keepFilters,
      ...filterValues,
      startDate: filterValues.startDate,
      endDate: filterValues.endDate,
    };

    let change = false;
    if (savedFilterValues) {
      for (const [key, value] of Object.entries(ticket)) {
        if (JSON.stringify(savedFilterValues[key]) !== JSON.stringify(value)) {
          change = true;
          break;
        }
      }
    } else {
      change = true;
    }
    return {
      ticket,
      validated: true,
      hasChanges: change,
    };
  };

  const onSave = useCallback(() => {
    // Remove custom values that are not selected anymore before closing
    setCustomValues(prev => {
      const newCustom = { ...prev };
      for (const key in newCustom) {
        const selected = filterValues[key] || [];
        newCustom[key] = newCustom[key].filter(val => selected.includes(val));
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
      const filterId = JSON.stringify(Date.now())
      localStorage.setItem(localKey.filterId, filterId);
      const params = new URLSearchParams(window.location.search);
      params.set(localKey.filterValue, JSON.stringify(data.ticket));
      params.set(localKey.filterId, filterId);
      window.history.replaceState(
        {},
        '',
        `${window.location.pathname}?${params.toString()}`
      );
      onClose({ status: "SAVED" });
    } else {
      onClose({
        data: data.ticket,
        status: "OK"
      });
    }
  }, [filterValues, customValues, filterData, onClose, localKey]);

  const filterBoard = (
    <div className='relative text-sm flex flex-col gap-y-5 max-h-[99vh] overflow-y-auto rounded-xl'>
      <InsetSpinner loading={fetchingFilters} />
      <div className="dark:bg-gray-800 shadow-xl rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col bg-white">
        <div className="flex border-b bg-white">
          {tabs.map((tab, idx) => {
            // Count selected filters in this tab
            const filterGroups = tabFilterGroups[idx];
            let selectedCount = 0;
            if (filterGroups) {
              selectedCount = filterGroups.reduce((acc, group) => {
                const value = filterValues[group.key];
                if (Array.isArray(value)) {
                  return acc + (value.length > 0 ? 1 : 0);
                } else if (value !== undefined && value !== null && value !== "") {
                  return acc + 1;
                }
                return acc;
              }, 0);
            }
            return (
              <button
                key={tab}
                className={`px-6 py-3 font-semibold focus:outline-none transition-all duration-150
                  ${activeTab === idx
                  ? "border-b-4 border-blue-500 text-blue-700 bg-white shadow"
                  : "text-gray-500 bg-gray-50 hover:bg-white"}
                `}
                onClick={() => setActiveTab(idx)}
              >
                {tab}
                {selectedCount > 0 && (
                  <span className="ml-2 bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs font-semibold">{selectedCount}</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="p-6  h-[500px]">
          {/* Date range only for General filters */}
          {activeTab === 0 && showDatePicker && (
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div style={{ position: "relative", zIndex: 1050 }}>
                <label className="block text-sm font-semibold mb-1 flex items-center gap-2 text-gray-700">
                  Date range
                </label>
                <MyDateRangePicker
                  startDate={filterValues.startDate}
                  endDate={filterValues.endDate}
                  onStartDateChange={date => handleValueChange("startDate", date)}
                  onEndDateChange={date => handleValueChange("endDate", date)}
                  vertical={showDatePicker == "vertical"}
                />
              </div>
            </div>
          )}
          {/* Responsive 3 columns: group selector, value selector, selected values */}
          <div className="flex flex-col sm:flex-row gap-4">
            {renderGroupSelector(activeTab)}
            {renderValueSelector(activeTab)}
            {renderSelectedValues(activeTab)}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-1 px-4 pb-3 ">
          <Button label='Cancel'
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
          <Button onClick={onSave}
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
  );


  if (fullscreen) {
    return (
      <>
        <AnimatePresence>
            {/* // 1. The container for the entire modal (overlay + content)
          // It's a `motion.div` to animate its properties. */}
          <motion.div
            className='fixed inset-0 bg-gray-900/50 z-[999] flex items-center justify-center'
            // Animation properties for the background overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} // Control animation speed
          >
            {/* This clickable background closes the modal */}
            <div
              className='absolute z-[-1] w-full h-full'
              onClick={() => onClose({ status: "CANCEL" })}
            ></div>

            {/* 2. The pop-up content container, also a `motion.div` */}
            <motion.div
              className="w-[900px]"
              // Animation properties for the pop-up effect
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }} // A slightly different timing for a nice effect
            >
              {filterBoard}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </>
    );
  } else {
    return filterBoard
  }
}

export default MyFilterBoard