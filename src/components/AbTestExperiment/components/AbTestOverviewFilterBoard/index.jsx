import MyDateRangePicker from "../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { useState, useEffect, useMemo } from 'react';
import { Checkbox } from 'primereact/checkbox';
import { Slider } from 'primereact/slider';
import { MultiSelect } from 'primereact/multiselect';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import './custom-select.css'
import ErrorMessage from "../../../ErrorMessage";
import { useSelector, useDispatch } from "react-redux";
import { FaCheckCircle, FaFilter, FaCalendarAlt } from "react-icons/fa";
import { MdOutlineSegment } from "react-icons/md";
import { InputText } from "primereact/inputtext";
import { VirtualScroller } from 'primereact/virtualscroller';
import { useNavigate } from 'react-router-dom';
import { tabFilterGroups } from '../../constants';

function AbTestOverviewFilterBoard({ currentTicket, onClose, localKey, filters, fetchingFilters, hideDateRange }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("")
  const [error, setError] = useState(null);
  const savedFilterValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(localKey.filterValue));
    } catch {
      return {};
    }
  }, [localKey.filterValue]);

  // Helper to get yesterday and 7 days before
  const getDefaultDates = () => {
    const end = new Date();
    end.setDate(end.getDate() - 1); // yesterday
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7 days before yesterday
    return { startDate: start, endDate: end };
  };

  // Map filter key to options
  const itemOptionMapper = (item) => ({ value: item, label: item });
  const getOptions = (key) => {
    if (key === "includeSegment" || key === "excludeSegment") {
      return (filters.event_metric || []).filter(x => x.event_name.includes(search)).map(item => ({ value: item.event_id, label: item.event_name }));
    }
    if (key == "dateDiff" || key == "session") return [...Array(30)].map((item, idx) => ({ value: idx, label: String(idx) })).filter(x => x.label.includes(search));
    if (key === "segmentDateDiff") return [];
    return (filters[key] || []).filter(x => x.includes(search)).map(itemOptionMapper);
  };

  // State for each filter value
  const [filterValues, setFilterValues] = useState(() => {
    const { startDate, endDate } = getDefaultDates();
    return {
      dateDiff: savedFilterValues?.dateDiff && savedFilterValues.dateDiff.length > 0 ? savedFilterValues.dateDiff : [],
      session: savedFilterValues?.session || [],
      experiment: savedFilterValues?.experiment || null,
      variant: savedFilterValues?.variant || [],
      version: savedFilterValues?.version || [],
      country: savedFilterValues?.country || [],
      channel: savedFilterValues?.channel || [],
      campaign: savedFilterValues?.campaign || [],
      adgroup: savedFilterValues?.adgroup || [],
      creative: savedFilterValues?.creative || [],
      includeSegment: savedFilterValues?.includeSegment || [],
      excludeSegment: savedFilterValues?.excludeSegment || [],
      segmentDateDiff: savedFilterValues?.segmentDateDiff || null,
      startDate: savedFilterValues?.startDate ? new Date(savedFilterValues.startDate) : startDate,
      endDate: savedFilterValues?.endDate ? new Date(savedFilterValues.endDate) : endDate,
    };
  });

  // State for selected filter group in each tab
  const [activeTab, setActiveTab] = useState(0);
  const [selectedGroupIdx, setSelectedGroupIdx] = useState([0, 0, 0]);

  // Handle filter value change
  const handleValueChange = (key, value) => {
    setFilterValues(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Clear all filters handler
  const handleClearAll = () => {
    const { startDate, endDate } = getDefaultDates();
    setFilterValues({
      experiment: null,
      dateDiff: [],
      session: [],
      variant: [],
      version: [],
      country: [],
      channel: [],
      campaign: [],
      adgroup: [],
      creative: [],
      includeSegment: [],
      excludeSegment: [],
      segmentDateDiff: null,
      startDate,
      endDate,
    });
    // Optionally clear localStorage
    localStorage.removeItem(localKey.filterValue);
    localStorage.removeItem(localKey.filterId);
  };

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
        
        // Get the appropriate icon component
        const IconComponent = group.icon === "FaCalendarAlt" ? FaCalendarAlt : 
                             group.icon === "FaFilter" ? FaFilter : 
                             group.icon === "MdOutlineSegment" ? MdOutlineSegment : 
                             FaFilter; // default
        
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
            <IconComponent className={
              group.icon === "FaCalendarAlt" ? "text-blue-400" :
              group.icon === "FaFilter" && group.key === "variant" ? "text-green-400" :
              group.icon === "FaFilter" && group.key === "version" ? "text-purple-400" :
              group.icon === "FaFilter" && group.key === "country" ? "text-yellow-400" :
              group.icon === "FaFilter" && group.key === "channel" ? "text-pink-400" :
              group.icon === "FaFilter" && group.key === "campaign" ? "text-indigo-400" :
              group.icon === "FaFilter" && group.key === "adgroup" ? "text-teal-400" :
              group.icon === "FaFilter" && group.key === "creative" ? "text-orange-400" :
              group.icon === "MdOutlineSegment" && group.key === "includeSegment" ? "text-blue-400" :
              group.icon === "MdOutlineSegment" && group.key === "excludeSegment" ? "text-red-400" :
              group.icon === "MdOutlineSegment" && group.key === "segmentDateDiff" ? "text-gray-400" :
              "text-gray-400"
            } />
            <span>{group.label}</span>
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
    const options = getOptions(key);
    const value = filterValues[key];

    // Single select (experiment)
    if (key === "experiment") {
      return (
        <div className="w-full sm:w-1/2 flex flex-col gap-2 max-h-[340px] overflow-y-auto px-2">
          <div className="font-semibold mb-2 text-gray-700">{group.label} value</div>
          <InputText
            style={{ 'padding': "2px" }}
            placeholder='Search...'
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="flex flex-col gap-1">
            {options.length === 0 && (
              <span className="text-xs text-gray-400">No options</span>
            )}
            {options.map(opt => (
              <label key={opt.value} className="flex items-center gap-2 cursor-pointer rounded hover:bg-blue-50 px-2 py-1 transition">
                <input
                  type="radio"
                  name={`radio-${key}`}
                  checked={value === opt.value}
                  onClick={() => {
                    if (value === opt.value) {
                      handleValueChange(key, null);
                    }
                  }}
                  onChange={() => handleValueChange(key, opt.value)}
                  disabled={fetchingFilters}
                  className="accent-blue-500"
                />
                <span className="truncate max-w-[180px]" title={opt.label}>{opt.label}</span>
                {value === opt.value && <FaCheckCircle className="text-blue-400 ml-2" />}
              </label>
            ))}
          </div>
        </div>
      );
    }

    // Input number for segmentDateDiff
    if (key === "segmentDateDiff") {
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
    return (
      <div className="w-full sm:w-1/2 flex flex-col gap-2 overflow-y-auto px-2">
        <div className="font-semibold mb-2 text-gray-700">{group.label} value</div>
        <InputText
          style={{ 'padding': "2px" }}
          placeholder='Search...'
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="flex flex-col">
          {options.length > 0 && (
            <label className="flex items-center gap-2 cursor-pointer font-medium text-blue-600 hover:bg-blue-50 px-2 py-1 rounded">
              <Checkbox
                checked={Array.isArray(value) && value.length === options.length && options.length > 0}
                onChange={e => {
                  if (e.target.checked) {
                    handleValueChange(key, options.map(opt => opt.value));
                  } else {
                    handleValueChange(key, []);
                  }
                }}
                disabled={fetchingFilters || options.length === 0}
                className="accent-blue-500"
              />
              <span>Select all</span>
            </label>
          )}
          {options.length === 0 && (
            <span className="text-xs text-gray-400">No options</span>
          )}
          {options.length > 0 && (
            <VirtualScroller
              items={options}
              itemSize={38}
              style={{ height: '240px' }}
              itemTemplate={(opt) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer rounded hover:bg-blue-50 px-2 py-1 transition w-full">
                  <Checkbox
                    checked={Array.isArray(value) && value.includes(opt.value)}
                    onChange={e => {
                      if (e.target.checked) {
                        handleValueChange(key, [...(value || []), opt.value]);
                      } else {
                        handleValueChange(key, (value || []).filter(v => v !== opt.value));
                      }
                    }}
                    disabled={fetchingFilters}
                    className="accent-blue-500"
                  />
                  <span className="truncate max-w-[180px]" title={opt.label}>{opt.label}</span>
                </label>
              )}
            />
          )}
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
        const value = filterValues[key];
        let display = null;
        if (key === "segmentDateDiff") {
          display = value !== null && value !== undefined ? value : <span className="text-xs text-gray-400">None</span>;
        } else if (key === "experiment") {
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
    const ticket = {
      ...savedFilterValues,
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
      validate: true,
      message: change ? "OK" : "CANCEL"
    };
  };

  const onSave = () => {
    const data = filterData();
    if (!data.validate) return;
    if (data.message === "CANCEL") {
      onClose({ status: "CANCEL" });
      return;
    }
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
  };

  return (
    <div className='text-sm flex flex-col gap-y-5 max-h-[99vh] overflow-y-auto rounded-xl'>
      <div className="dark:bg-gray-800 shadow-xl rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col bg-white">
        <div className="flex border-b bg-white">
          {["General filters", "MKT filters", "User segment"].map((tab, idx) => (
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
            </button>
          ))}
        </div>
        <div className="p-6  h-[500px]">
          {/* Date range only for General filters */}
          {activeTab === 0 && !hideDateRange && (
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
                  vertical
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

}

export default AbTestOverviewFilterBoard
