import { useState, useEffect, useRef, useMemo } from "react";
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
import { Slider } from "primereact/slider";
import { Checkbox } from "primereact/checkbox";
import MyMetricPicker from "./MyMetricPicker";
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import { FaCheckCircle, FaFilter, FaCalendarAlt } from "react-icons/fa";
import { MdOutlineSegment } from "react-icons/md";
import { VirtualScroller } from 'primereact/virtualscroller';

const formatLocalDate = (date) => {
  const d = new Date(date);
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
};

function AbTestNewTicket({ currentTicket, onClose, filters, fetchingFilters }) {
  const [search, setSearch] = useState("")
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
  const [error, setError] = useState(null);

  const [expandedEventGroups, setExpandedEventGroups] = useState({
    default: true,
    custom: true,
  });

  const current = useMemo(() => {
    return {
      dataSource: currentTicket?.data_source || "ingame",
      activityMetric: currentTicket?.activity_metric_id ? currentTicket.activity_metric_id.split(",") : [],
      cohortMetric: currentTicket && currentTicket.cohort_metrics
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
      avgActionMetric: currentTicket && currentTicket.avg_action_metric_id
        ? currentTicket.avg_action_metric_id.split(",") : [],
      conversionMetric: currentTicket && currentTicket.conversion_metric_id
        ? currentTicket.conversion_metric_id.split(",") : [],
      customMetric: currentTicket && currentTicket.custom_metric_id
        ? currentTicket.custom_metric_id.split(",") : [],
    }
  }, [currentTicket])

  const itemOptionMapper = (item) => {
    return { value: item, label: item };
  };
  const options = useMemo(() => {
    return {
      dataSource: ["ingame", "mmp"],
      activityMetric: filters?.activity_metric
        ? filters?.activity_metric.map((obj) => {
          return { id: obj.metric_id, name: obj.metric_name };
        }) : [],
      eventMetric: filters?.event_metric
        ? filters?.event_metric.map((obj) => {
          return { id: obj.event_id, name: obj.event_name };
        }) : [],
      customMetric: filters?.custom_metric
        ? filters?.custom_metric.map((obj) => {
          return { id: obj.metric_id, name: obj.metric_name };
        })
        : [],
    }
  }, [filters])

  const [dataSource, setDataSource] = useState(current.dataSource)
  const [activityMetric, setActivityMetric] = useState(current.activityMetric);
  const [conversionMetric, setConversionMetric] = useState(current.conversionMetric);
  const [avgActionMetric, setAvgActionMetric] = useState(current.avgActionMetric);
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

      metric_class: filterValues.metricClass,
      baseline: filterValues.baseline,
      significant_interval: filterValues.significantInterval,

      data_source: dataSource,

      date_metrics: options.activityMetric.filter(
        item => activityMetric.includes(item.id)).map(item => item.name).join(","),
      activity_metric_id: activityMetric.join(","),
      conversion_metrics: options.eventMetric.filter(
        item => conversionMetric.includes(item.id)).map(item => item.name).join(","),
      conversion_metric_id: conversionMetric.join(","),
      avg_action_metrics: options.eventMetric.filter(
        item => avgActionMetric.includes(item.id)).map(item => item.name).join(","),
      avg_action_metric_id: avgActionMetric.join(","),
      custom_metrics: options.customMetric.filter(
        item => customMetric.includes(item.id)).map(item => item.name).join(","),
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
    if (!ticket.name || !ticket.experiment) {
      alert("Please fill in all required fields: Report name and Experiment.");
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
      setCreatingTicket(true)
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`;
      const token = localStorage.getItem('userToken');
      const response = await fetch(url_builder, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Token ${token}`,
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
        navigate(`/${selectedGame.id}/ab-test-custom-report/${result.id}`);
      }
    } catch (error) {
      console.error("Error creating ticket:", error);
    } finally {
      setCreatingTicket(false)
    }
  };
  // Sửa custom report
  const editTicket = async (data) => {
    try {
      setCreatingTicket(true)
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket/${currentTicket.id}`;
      const token = localStorage.getItem('userToken');
      const response = await fetch(url_builder, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Token ${token}`,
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
      setCreatingTicket(false)
    }
  };
  const onSave = () => {
    if (fetchingFilters) {
      return;
    }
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

  useEffect(() => {
    if (filterValues.variant.length == 0) {
      const v = filters?.variant || []
      handleValueChange("variant", v)
      handleValueChange("baseline", v.includes("0") ? "0" : v[0])
      handleValueChange("significant", 0.05)
    }
  }, [filters]);

  // Helper to truncate long option labels
  const truncateLabel = (label, maxLen = 20) =>
    label && label.length > maxLen ? label.slice(0, maxLen) + "..." : label;


  // Helper to get yesterday and 7 days before
  const getDefaultDates = () => {
    const end = new Date();
    end.setDate(end.getDate() - 1); // yesterday
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7 days before yesterday
    return { startDate: start, endDate: end };
  };

  const tabs = ["General filters", "MKT filters", "User segment", "Calculation properties"]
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
      { key: "metricClass", type: "single", label: "Metric class", icon: <MdOutlineSegment className="text-blue-400" /> },
      { key: "baseline", type: "single", label: "Baseline", icon: <MdOutlineSegment className="text-red-400" /> },
      { key: "significant", type: "number", label: "Significant interval", icon: <MdOutlineSegment className="text-gray-400" /> }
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

      metricClass: currentTicket?.metric_class || "mean",
      baseline: currentTicket?.baseline,
      significantInterval: currentTicket?.significant_interval || 0.05,

      reportName: currentTicket?.name,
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
    else if (key == "metricClass") {
      options = [
        { value: "mean", label: "Mean" },
        { value: "median", label: "Median" },
      ]
    } else if (key == "baseline") options = filterValues.variant.map(item => ({ value: item, label: item }))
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




  useEffect(() => {
    if (onClose) {
      if (typeof onClose === 'function') {
        if (currentTicket && currentTicket.isEdit) {
          // Nếu vừa sửa xong thì refresh lại bảng
          onClose({ status: "EDITED" });
        }
      }
    }
  }, [currentTicket]);

  return (
    <div className="filter-board fixed inset-0 z-[99] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className='absolute z-[-1] w-full h-full' onClick={() => onClose({ status: "CANCEL" })}></div>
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
            <div className='flex items-center mb-4'>
              <InputText
                value={filterValues.reportName}
                onChange={(e) => handleValueChange("reportName", e.target.value)}
                placeholder="Report name*"
              />
            </div>
            <div className='w-full text-sm flex flex-col gap-y-5 max-h-[99vh] overflow-y-auto rounded-xl'>
              <div className="dark:bg-gray-800 shadow-xl rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col bg-white">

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
                      <div style={{ position: "relative", zIndex: 1050 }}>
                        <label className="block text-sm font-semibold mb-1 flex items-center gap-2 text-gray-700">
                          Date range
                        </label>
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
                </div>
              </div>
            </div>

          </div>
          {/* Metrics Selection: Responsive grid */}
          <div>
            <h3 className="text-lg md:text-xl font-bold mb-3 md:mb-4">
              Metrics Selection
            </h3>
            <div
              className="
                grid grid-cols-1
                sm:grid-cols-2
                md:grid-cols-3
                lg:grid-cols-5
                gap-3 md:gap-5
              "
            >
              {/* Default Group: Activity metrics & Cohort metrics */}
              <div className="bg-white rounded-lg p-2 md:p-3 shadow-sm border border-gray-200 flex flex-col gap-3 col-span-1 md:col-span-2">
                <div className="flex justify-between">
                  <h4 className="font-semibold text-base mb-2">Default</h4>
                  <Dropdown
                    value={dataSource}
                    onChange={e => setDataSource(e.value)}
                    options={options.dataSource}
                    placeholder="Source..."
                  />
                </div>
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-semibold mb-2">
                      Activity metrics
                    </label>
                    <MyMetricPicker
                      selectAll
                      className="w-full"
                      items={options.activityMetric}
                      selectedItems={activityMetric}
                      onChange={setActivityMetric}
                      id="acv"
                    />
                  </div>
                  <div className="flex-1 mt-3 md:mt-0">
                    <label className="block text-sm font-semibold mb-2">
                      Cohort metrics
                    </label>
                    <Tree
                      selectionMode="checkbox"
                      value={treeData}
                      selectionKeys={cohortMetrics}
                      onSelectionChange={(e) => setCohortMetrics(e.value)}
                      className="w-full h-60 md:h-96 overflow-auto metric-tree"
                      togglerTemplate={togglerTemplate}
                      nodeTemplate={(node) => truncateLabel(node.label)}
                    />
                  </div>
                </div>
              </div>
              {/* Event Group: Avg Action & Conversion rate */}
              <div className="bg-white rounded-lg p-2 md:p-3 shadow-sm border border-gray-200 flex flex-col gap-3 col-span-1 md:col-span-2">
                <h4 className="font-semibold text-base mb-2">Event</h4>
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-semibold mb-2">
                      Avg Action
                    </label>
                    <MyMetricPicker
                      className="w-full"
                      items={options.eventMetric}
                      selectedItems={avgActionMetric}
                      onChange={setAvgActionMetric}
                      id="avg"
                    />
                  </div>
                  <div className="flex-1 mt-3 md:mt-0">
                    <label className="block text-sm font-semibold mb-2">
                      Conversion rate
                    </label>
                    <MyMetricPicker
                      className="w-full"
                      items={options.eventMetric}
                      selectedItems={conversionMetric}
                      onChange={setConversionMetric}
                      id="cvr"
                    />
                  </div>
                </div>
              </div>
              {/* Custom Group: Custom metrics */}
              <div className="bg-white rounded-lg p-2 md:p-3 shadow-sm border border-gray-200 flex flex-col gap-3 col-span-1">
                <h4 className="font-semibold text-base mb-2">Custom</h4>
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Custom metrics
                  </label>
                  <MyMetricPicker
                    selectAll
                    className="w-full"
                    items={options.customMetric}
                    selectedItems={customMetric}
                    onChange={setCustomMetric}
                    id="cm"
                  />
                </div>
              </div>
            </div>
          </div>
          {/* Actions */}
          <div className="flex flex-col sm:flex-row justify-end gap-2 md:gap-4 pt-2 md:pt-4 border-t border-gray-200">
            <Button
              label="Cancel"
              className="p-button-rounded p-button-text text-black hover:bg-gray-100"
              onClick={() => onClose({ status: "CANCEL" })}
            />
            <Button
              onClick={onSave}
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
              className="bg-black text-white font-semibold px-6 py-2 rounded-lg shadow hover:bg-gray-800 transition"
            />
          </div>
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
