import { useState, useEffect, useMemo } from 'react';
import { Checkbox } from 'primereact/checkbox';
import { Slider } from 'primereact/slider';
import { MultiSelect } from 'primereact/multiselect';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import ErrorMessage from '../../ErrorMessage';
import { useSelector, useDispatch } from "react-redux";
import MyDateRangePicker from '../../AbTestTicket/AbTestNewTicket/MyDateRangePicker';
import { InputText } from "primereact/inputtext";
import { useNavigate, useParams } from "react-router-dom";
import { FaCheckCircle, FaFilter, FaCalendarAlt } from "react-icons/fa";
import { MdOutlineSegment } from "react-icons/md";
import { VirtualScroller } from 'primereact/virtualscroller';

const formatLocalDate = (date) => {
  const d = new Date(date);
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
};

function UserFlowFilterBoard({ currentTicket, onClose, localKey, filters, fetchingFilters }) {
  const [search, setSearch] = useState("")
  const navigate = useNavigate();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [error, setError] = useState(null);

  const [expandedEventGroups, setExpandedEventGroups] = useState({
    default: true,
    custom: true,
  });

  const filterData = () => {
    const ticket = {
      name: filterValues.reportName,
      project: selectedGame.id,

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

      select_first_or_last: filterValues.selectFirstOrLast,
      first_or_last_event: filterValues.firstOrLastEvent,
      event_id: filterValues.event.join(","),
      custom_event_id: filterValues.customEvent.join(","),
    }

    let change = false
    Object.entries(ticket).forEach(([key, value]) => {
      if (currentTicket &&
        currentTicket[key] != value
      ) {
        change = true
      }
    })

    if (!change && currentTicket) {
      return {
        ticket: ticket,
        validate: true,
        message: "CANCEL"
      }
    }
    return {
      ticket: ticket,
      validate: true,
      message: "OK"
    }
  }
  const onSave = (e) => {
    const data = filterData()
    if (!data.validate) {
      return
    }
    if (data.message == "CANCEL") {
      onClose({ status: "CANCEL" })
      return
    }
    console.log(data.ticket);

    if (currentTicket) {
      editTicket(data.ticket);
    } else {
      createTicket(data.ticket);
    }
  }
  const createTicket = async (data) => {
    try {
      setCreatingTicket(true)
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/user-flow/`;
      const token = localStorage.getItem('userToken');
      const response = await fetch(url_builder, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        const result = await response.json();
        onClose({ status: "CREATED", item: result })
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      setError(error);
      console.error("Error creating ticket:", error);
    } finally {
      setCreatingTicket(false)
    }
  };
  const editTicket = async (data) => {
    try {
      setCreatingTicket(true)
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/user-flow/${currentTicket.id}`;
      const token = localStorage.getItem('userToken');
      const response = await fetch(url_builder, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Token ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        onClose({ status: "SAVED" })
      } else {
        const errorData = await response.json();
        setError(errorData);
      }
    } catch (error) {
      setError(error);
      console.error("Error editing ticket:", error);
    } finally {
      setCreatingTicket(false)
    }
  };

  // Helper to get yesterday and 7 days before
  const getDefaultDates = () => {
    const end = new Date();
    end.setDate(end.getDate() - 1); // yesterday
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7 days before yesterday
    return { startDate: start, endDate: end };
  };

  const tabs = ["General filters", "MKT filters", "User segment", "Event"]
  // Define filter groups for each tab
  const tabFilterGroups = [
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
      { key: "segmentDateDiff", type: "number", label: "Segment date diff", icon: <FaCalendarAlt className="text-gray-400" /> }
    ],
    [
      // { key: "selectFirstOrLast", type: "single", label: "Select first or last", icon: <MdOutlineSegment className="text-blue-400" /> },
      // { key: "firstOrLastEvent", type: "single", label: "First or last event", icon: <MdOutlineSegment className="text-red-400" /> },
      { key: "event", label: "Events", icon: <MdOutlineSegment className="text-gray-400" /> },
      // { key: "customEvent", label: "Custom events", icon: <MdOutlineSegment className="text-gray-400" /> }
    ]
  ];

  // State for each filter value
  const [filterValues, setFilterValues] = useState(() => {
    const { startDate, endDate } = getDefaultDates();
    return {
      startDate: currentTicket?.start_date ? new Date(currentTicket.start_date) : startDate,
      endDate: currentTicket?.end_date ? new Date(currentTicket.end_date) : endDate,
      dateDiff: (currentTicket?.date_diff || "").split(",").filter(x => x != ""),
      session: (currentTicket?.session || "").split(",").filter(x => x != ""),

      experiment: currentTicket?.experiment || null,
      variant: (currentTicket?.variant || "").split(",").filter(x => x != ""),
      version: (currentTicket?.version || "").split(",").filter(x => x != ""),
      country: (currentTicket?.country || "").split(",").filter(x => x != ""),

      channel: (currentTicket?.channel || "").split(",").filter(x => x != ""),
      campaign: (currentTicket?.campaign || "").split(",").filter(x => x != ""),
      adgroup: (currentTicket?.adgroup || "").split(",").filter(x => x != ""),
      creative: (currentTicket?.creative || "").split(",").filter(x => x != ""),

      includeSegment: (currentTicket?.include_segment || "").split(",").filter(x => x != ""),
      excludeSegment: (currentTicket?.exclude_segment || "").split(",").filter(x => x != ""),
      segmentDateDiff: currentTicket?.segment_date_diff,

      reportName: currentTicket?.name,
      selectFirstOrLast: currentTicket?.select_first_or_last || "first",
      firstOrLastEvent: currentTicket?.first_or_last_event || "first_open",
      event: (currentTicket?.event_id || "").split(",").filter(x => x != ""),
      customEvent: (currentTicket?.custom_event_id || "").split(",").filter(x => x != ""),
    };
  });

  // State for selected filter group in each tab
  const [activeTab, setActiveTab] = useState(0);
  const [selectedGroupIdx, setSelectedGroupIdx] = useState([0, 0, 0, 0]);
  const currentKey = tabFilterGroups[activeTab][selectedGroupIdx[activeTab]].key

  // Map filter key to options
  const getOptionsLabelValue = (key) => {
    let options = []
    if (["includeSegment", "excludeSegment", "event"].includes(key)) {
      const events = (filters?.event_metric || [])
        .map(item => ({ value: item.event_id, label: item.event_name }));
      const custom_events = (filters?.custom_metric || [])
        .map(item => ({ value: item.metric_id, label: item.metric_name, type: "custom" }));
      options = custom_events.concat(events)
    } else if (key == "customEvent") {
      options = (filters?.custom_metric || [])
        .map(item => ({ value: item.metric_id, label: item.metric_name }));
    } else if (["dateDiff", "session"].includes(key)) {
      options = [...Array(30)]
        .map((item, idx) => ({ value: String(idx), label: String(idx) }))
    } else if (key == "segmentDateDiff") options = [];
    else {
      options = (filters[key] || [])
        .map((item) => ({ value: item, label: item }));
    }
    return options
  }
  const getOptions = useMemo(() => {
    const key = currentKey
    const options = getOptionsLabelValue(key)
      .filter(x => x.label.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        const selected = filterValues[key] || []
        const aSelected = selected.includes(a.value);
        const bSelected = selected.includes(b.value);
        return bSelected - aSelected;
      });
    return options
  }, [currentKey, filters, search]);

  const eventOptions = useMemo(() => {
    let options = []
    const events = (filters?.event_metric || [])
      .map(item => ({ value: item.event_id, label: item.event_name }));
    const custom_events = (filters?.custom_metric || [])
      .map(item => ({ value: item.metric_id, label: item.metric_name }));
    options = custom_events.concat(events)
    return options
  }, [filters]);

  // Handle filter value change
  const handleValueChange = (key, value) => {
    setFilterValues(prev => ({
      ...prev,
      [key]: value
    }));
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

    if (group.type == "single") {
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
    if (group.type == "number") {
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
          {options.length > 0 && (() => {
            const customEvents = options.filter(x => x.type == "custom")
            if (customEvents.length == 0) {
              return <VirtualScroller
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
                      const expanded = expandedEventGroups[item.groupType];
                      return (
                        <button
                          type="button"
                          className={`flex items-center gap-2 px-2 py-1 rounded font-semibold text-gray-700 bg-gray-50 hover:bg-blue-50 transition w-full`}
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            setExpandedEventGroups(prev => ({
                              ...prev,
                              [item.groupType]: !prev[item.groupType],
                            }))
                          }
                        >
                          <span className={item.groupType === "custom" ? "text-pink-500" : "text-blue-500"}>
                            {expanded ? "▼" : "▶"}
                          </span>
                          <span>{item.label}</span>
                        </button>
                      );
                    }
                    // Render event item
                    return (
                      <label key={item.value} className={`flex items-center gap-2 cursor-pointer rounded hover:bg-${item.groupType === "custom" ? "pink" : "blue"}-50 px-2 py-1 transition w-full`}>
                        <Checkbox
                          checked={Array.isArray(value) && value.includes(item.value)}
                          onChange={e => {
                            if (e.target.checked) {
                              handleValueChange(key, [...(value || []), item.value]);
                            } else {
                              handleValueChange(key, (value || []).filter(v => v !== item.value));
                            }
                          }}
                          disabled={fetchingFilters}
                          className={item.groupType === "custom" ? "accent-pink-500" : "accent-blue-500"}
                        />
                        <span className="truncate max-w-[180px]" title={item.label}>{item.label}</span>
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
        if (group.type == "number") {
          display = value !== null && value !== undefined ? value : <span className="text-xs text-gray-400">None</span>;
        } else if (group.type == "single") {
          display = value ? (
            <span
              className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs truncate max-w-[120px] inline-block"
              title={value}
            >
              {value}
            </span>
          ) : <span className="text-xs text-gray-400">None</span>;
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

  return (
    <div className='text-sm flex flex-col gap-y-5 max-h-[99vh] overflow-y-auto rounded-xl'>
      <div className="dark:bg-gray-800 shadow-xl rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col bg-white">
        <div className='flex items-center p-4'>
          <InputText
            // className="w-full rounded-lg border-gray-200 focus:ring-black text-black"
            value={filterValues.reportName}
            onChange={(e) => handleValueChange("reportName", e.target.value)}
            placeholder="Report name*"
          />
        </div>
        <div className="flex border-b bg-white">
          {tabs.map((tab, idx) => (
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
          {activeTab === 0 && (
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className='flex gap-4' style={{ position: "relative", zIndex: 1050 }}>
                {/* <label className="block text-sm font-semibold mb-1 flex items-center gap-2 text-gray-700">
                  Date range
                </label> */}
                <MyDateRangePicker
                  startDate={filterValues.startDate}
                  endDate={filterValues.endDate}
                  onStartDateChange={date => handleValueChange("startDate", date)}
                  onEndDateChange={date => handleValueChange("endDate", date)}
                  horizontal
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
          {(
            <div className="flex justify-center gap-4 mt-8">
              {!filterValues.selectFirstOrLast ?
                <>
                  <Button label='Add first event'
                    className="p-button-outlined p-button-sm"
                    onClick={() => handleValueChange("selectFirstOrLast", "first")}
                  />
                  <Button label='Add last event'
                    className="p-button-outlined p-button-sm"
                    onClick={() => handleValueChange("selectFirstOrLast", "last")}
                  />
                </>
                : <div className='flex items-center gap-3'>
                  <div>{filterValues.selectFirstOrLast == "first" ? "First event" : "Last event"}</div>
                  <Dropdown
                    className='w-[250px]'
                    options={eventOptions}
                    value={filterValues.firstOrLastEvent}
                    onChange={e => handleValueChange("firstOrLastEvent", e.value)}
                    placeholder='Select event...'
                    filter
                  />
                  <Button label='╳'
                    className="p-button-text p-button-sm"
                    onClick={() => handleValueChange("selectFirstOrLast", null)}
                  />
                </div>
              }
            </div>
          )}
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-1 px-4 pb-3 ">
          <Button label='Cancel'
            className="p-button-rounded p-button-text"
            onClick={() => onClose({ status: "CANCEL" })}
          />
          <Button onClick={onSave}
            disabled={creatingTicket}
            label={
              fetchingFilters
                ? "Loading..."
                : creatingTicket
                  ? "Saving..."
                  : currentTicket
                    ? "Save Ticket"
                    : "Create Ticket"
            }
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

export default UserFlowFilterBoard