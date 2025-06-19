import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "primereact/button";
import { useSelector, useDispatch } from "react-redux";
import Select, { components, createFilter } from "react-select";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { useNavigate, useParams } from "react-router-dom";
import ErrorMessage from "../../ErrorMessage";
import { Tree } from "primereact/tree";
import { treeData } from "./CohortMetric";
import MyDateRangePicker from "./MyDateRangePicker";
import { Option, MultiValue, togglerTemplate } from "./CustomSelect";
import "./custom-select.css";
import { Slider } from "primereact/slider";
import { Checkbox } from "primereact/checkbox";
import MyMetricPicker from "./MyMetricPicker";
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';

function AbTestNewTicket({ currentTicket, onClose }) {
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
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [creatingTicket, setCreatingTicket] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});

  const current = useMemo(() => {
    return {
      startDate: currentTicket?.start_date ? new Date(currentTicket.start_date) : new Date(),
      endDate: currentTicket?.end_date ? new Date(currentTicket.end_date) : new Date(),
      diffDateStart: currentTicket?.date_diff_start,
      diffDateEnd: currentTicket?.date_diff_end,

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
      stepLimit: currentTicket?.step_limit || null,
      firstEvent: currentTicket?.first_event || null,
      lastEvent: currentTicket?.last_event || null,
      event: (currentTicket?.event_id || "").split(",").filter(x => x != ""),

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
    const itemOptionMapper = (item) => { return { value: item, label: item } }
    return {
      experiment: (filters?.experiment || []).map(itemOptionMapper),
      country: (filters?.country || []).map(itemOptionMapper),
      version: (filters?.version || []).map(itemOptionMapper),
      variant: (filters?.variant || []).map(itemOptionMapper),

      channel: (filters?.channel || []).map(itemOptionMapper),
      campaign: (filters?.campaign || []).map(itemOptionMapper),
      adgroup: (filters?.adgroup || []).map(itemOptionMapper),
      creative: (filters?.creative || []).map(itemOptionMapper),

      events: (filters?.event_metric || []).map(item => { return { value: item.event_id, label: item.event_name } }),
      dataSource: ["ingame", "mmp"],


      activityMetric: filters.activity_metric
        ? filters.activity_metric.map((obj) => {
          return { id: obj.metric_id, name: obj.metric_name };
        }) : [],
      eventMetric: filters.event_metric
        ? filters.event_metric.map((obj) => {
          return { id: obj.event_id, name: obj.event_name };
        }) : [],
      customMetric: filters.custom_metric
        ? filters.custom_metric.map((obj) => {
          return { id: obj.metric_id, name: obj.metric_name };
        })
        : [],
    }
  }, [filters])

  const [reportName, setReportName] = useState(current.reportName);
  const [startDate, setStartDate] = useState(current.startDate);
  const [endDate, setEndDate] = useState(current.endDate);
  const [diffDateStart, setDiffDateStart] = useState(current.diffDateStart);
  const [diffDateEnd, setDiffDateEnd] = useState(current.diffDateEnd);

  const [countries, setCountries] = useState(current.country);
  const [experiments, setExperiments] = useState(current.experiment);
  const [versions, setVersions] = useState(current.version);
  const [platforms, setPlatforms] = useState([]);
  const [variants, setVariants] = useState(current.variant);

  const currentChannels =
    currentTicket && currentTicket.channel
      ? currentTicket.channel.split(",").map(itemOptionMapper)
      : [];
  const [channels, setChannels] = useState(currentChannels);
  const currentCampaigns =
    currentTicket && currentTicket.campaign
      ? currentTicket.campaign.split(",").map(itemOptionMapper)
      : [];
  const [campaigns, setCampaigns] = useState(currentCampaigns);
  const currentAdgroups =
    currentTicket && currentTicket.adgroup
      ? currentTicket.adgroup.split(",").map(itemOptionMapper)
      : [];
  const [adgroups, setAdgroups] = useState(currentAdgroups);
  const currentCreatives =
    currentTicket && currentTicket.creative
      ? currentTicket.creative.split(",").map(itemOptionMapper)
      : [];
  const [creatives, setCreatives] = useState(currentCreatives);

  const [includeSegment, setIncludeSegment] = useState(current.includeSegment);
  const [excludeSegment, setExcludeSegment] = useState(current.excludeSegment);
  const [segmentDateDiff, setSegmentDateDiff] = useState(current.segmentDateDiff);

  const [dataSource, setDataSource] = useState(current.dataSource)

  const metricClassOptions = [
    { value: "mean", label: "Mean" },
    { value: "median", label: "Median" },
  ];
  const currentMetricClass =
    currentTicket && currentTicket.metric_class
      ? itemOptionMapper(currentTicket.metric_class)
      : metricClassOptions[0];
  const [metricClass, setMetricClass] = useState(currentMetricClass);
  const baselineOptions = variants;
  const currentBaseline = currentTicket?.baseline
  const [baseline, setBaseline] = useState(currentBaseline);
  const currentSignificantInterval =
    currentTicket && currentTicket.significant_interval
      ? currentTicket.significant_interval
      : 0.05;
  const [significantInterval, setSignificantInterval] = useState(
    currentSignificantInterval
  );

  const [activityMetric, setActivityMetric] = useState(current.activityMetric);
  const [conversionMetric, setConversionMetric] = useState(current.conversionMetric);
  const [avgActionMetric, setAvgActionMetric] = useState(current.avgActionMetric);
  const [customMetric, setCustomMetric] = useState(current.customMetric);
  const [cohortMetrics, setCohortMetrics] = useState(current.cohortMetric);

  const ticketData = () => {
    const ticket = {
      project: gameId(),
      name: reportName,

      start_date: startDate.toISOString().split("T")[0],
      end_date: endDate.toISOString().split("T")[0],
      date_diff_start: diffDateStart,
      date_diff_end: diffDateEnd,

      experiment: experiments,
      variant: variants.join(","),
      country: countries.join(","),
      version: versions.join(","),

      channel: channels.map((item) => item.value).join(","),
      campaign: campaigns.map((item) => item.value).join(","),
      adgroup: adgroups.map((item) => item.value).join(","),
      creative: creatives.map((item) => item.value).join(","),

      include_segment: includeSegment.join(","),
      exclude_segment: excludeSegment.join(","),
      segment_date_diff: segmentDateDiff,

      data_source: dataSource,

      metric_class: metricClass.value,
      baseline: baseline,
      significant_interval: significantInterval,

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
        navigate(`/${selectedGame.id}/ab-test-custom-report/${result.id}`);
      }
    } catch (error) {
      console.error("Error creating ticket:", error);
    }
  };
  // Sửa custom report
  const editTicket = async (data) => {
    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket/${currentTicket.id}/`;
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
    const fetchFilterValues = async () => {
      try {
        setFetchingFilters(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/custom-report-ticket/filter-list`;
        url_builder += `?project_id=${gameId()}`;
        // url_builder += `&refresh=true`;
        const response = await fetch(url_builder);
        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData);
          return;
        }
        const data = await response.json();
        setFilters(data);
        // default variant
        if (variants.length == 0) {
          setVariants(data.variant)
          setBaseline(data.variant[0])
        }
        setFetchingFilters(false);
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };

    fetchFilterValues();
  }, []);

  const dateDiffRangeOnChange = (e) => {
    if (e.value[0] == 0 && e.value[1] == 0) {
      setDiffDateStart(null);
      setDiffDateEnd(null);
    } else if (e.value[0] < e.value[1]) {
      setDiffDateStart(e.value[0]);
      setDiffDateEnd(e.value[1]);
    } else {
      setDiffDateStart(e.value[1]);
      setDiffDateEnd(e.value[0]);
    }
  };
  const toggleDateDiff = (e) => {
    if (!!diffDateEnd) {
      setDiffDateStart(null);
      setDiffDateEnd(null);
    } else {
      setDiffDateStart(0);
      setDiffDateEnd(30);
    }
  };

  const onCustomSelectChange = (e, handler, options) => {
    const selectall = e.find((e) => e.value == "selectall");
    if (e.length > 0 && selectall) {
      handler(options);
    } else {
      handler(e);
    }
  };
  const customSelectOptions = (options) => {
    if (options.length < 100 && options.length > 0) {
      return [{ value: "selectall", label: "Select All" }].concat(options);
    } else {
      return options;
    }
  };

  const onMetricChange = (e) => {
    // console.log(e);
    setActivityMetric(e.value);
  };

  // Helper to truncate long option labels
  const truncateLabel = (label, maxLen = 20) =>
    label && label.length > maxLen ? label.slice(0, maxLen) + "..." : label;

  // Custom SingleValue and MultiValue for react-select
  const TruncatedSingleValue = (props) => (
    <components.SingleValue {...props}>
      {truncateLabel(props.data.label)}
    </components.SingleValue>
  );
  const TruncatedMultiValue = (props) => (
    <components.MultiValue {...props}>
      {truncateLabel(props.data.label)}
    </components.MultiValue>
  );

  // Custom label renderer for PrimeReact Tree nodes (metrics)
  const renderTruncatedTreeLabel = (node) => truncateLabel(node.label);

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
          {/* Filters Row: Responsive grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
            {/* Col 1: Report Name, Date Range, Date Diff */}
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Report name <span className="text-red-500">*</span>
                </label>
                <InputText
                  className="w-full rounded-lg border-gray-200 focus:ring-black text-black"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  placeholder="Enter report name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Date range
                </label>
                <MyDateRangePicker
                  startDate={startDate}
                  endDate={endDate}
                  onStartDateChange={setStartDate}
                  onEndDateChange={setEndDate}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Date diff
                </label>
                <div className="flex items-center gap-2 md:gap-3">
                  <Checkbox
                    onChange={toggleDateDiff}
                    checked={!!diffDateEnd}
                    className="mr-2"
                  />
                  <span className="w-8 text-center">{diffDateStart}</span>
                  <Slider
                    value={[diffDateStart, diffDateEnd]}
                    onChange={dateDiffRangeOnChange}
                    range
                    max={60}
                    className="flex-1 mx-2"
                    disabled={!!!diffDateEnd}
                  />
                  <span className="w-8 text-center">{diffDateEnd}</span>
                </div>
              </div>
            </div>
            {/* Col 2: General Filters */}
            <div className="flex flex-col gap-4">
              <h3 className="text-base md:text-lg font-bold mb-2">
                General Filters
              </h3>
              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    AB Test
                  </label>
                  <Dropdown
                    loading={fetchingFilters}
                    className="w-full"
                    options={options.experiment}
                    onChange={e => setExperiments(e.value)}
                    value={experiments}
                    placeholder="Select..."
                  />
                </div>
                {[
                  {
                    label: "Variant",
                    options: options.variant,
                    value: variants,
                    onChange: (e) => {
                      setVariants(e);
                      setBaseline(null);
                    },
                  },
                  {
                    label: "Country",
                    options: options.country,
                    value: countries,
                    onChange: setCountries,
                  },
                  {
                    label: "Version",
                    options: options.version,
                    value: versions,
                    onChange: setVersions,
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <label className="block text-sm font-semibold mb-1">
                      {item.label}
                    </label>
                    <MultiSelect
                      className="w-full"
                      filter
                      loading={fetchingFilters}
                      options={item.options}
                      onChange={e => item.onChange(e.value)}
                      value={item.value}
                      maxSelectedLabels={3}
                      placeholder="Select..."
                    />
                  </div>
                ))}
              </div>
            </div>
            {/* Col 3: UA Filters */}
            <div className="flex flex-col gap-4">
              <h3 className="text-base md:text-lg font-bold mb-2">
                UA Filters
              </h3>
              <div className="flex flex-col gap-3">
                {[
                  {
                    label: "Channel",
                    options: options.channel,
                    value: channels,
                    onChange: setChannels,
                  },
                  {
                    label: "Campaign",
                    options: options.campaign,
                    value: campaigns,
                    onChange: setCampaigns,
                  },
                  {
                    label: "Adgroup",
                    options: options.adgroup,
                    value: adgroups,
                    onChange: setAdgroups,
                  },
                  {
                    label: "Creative",
                    options: options.creative,
                    value: creatives,
                    onChange: setCreatives,
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <label className="block text-sm font-semibold mb-1">
                      {item.label}
                    </label>
                    <Select
                      isMulti
                      isLoading={fetchingFilters}
                      closeMenuOnSelect={false}
                      hideSelectedOptions={false}
                      components={{
                        Option: (props) => (
                          <components.Option {...props}>
                            {truncateLabel(props.data.label)}
                          </components.Option>
                        ),
                        MultiValue: TruncatedMultiValue,
                        SingleValue: TruncatedSingleValue,
                      }}
                      className="w-full"
                      classNamePrefix="select"
                      value={item.value}
                      options={customSelectOptions(item.options)}
                      onChange={(e) =>
                        onCustomSelectChange(e, item.onChange, item.options)
                      }
                      placeholder={`Select ${item.label}`}
                    />
                  </div>
                ))}
              </div>
            </div>
            {/* Col 4: Segment filters */}
            <div className="flex flex-col gap-4">
              <h3 className="text-base md:text-lg font-bold mb-2">
                Segment Filters
              </h3>
              <div className="flex flex-col gap-3">
                {[
                  {
                    label: "Include event",
                    options: options.events,
                    value: includeSegment,
                    onChange: setIncludeSegment,
                  },
                  {
                    label: "Exclude event",
                    options: options.events,
                    value: excludeSegment,
                    onChange: setExcludeSegment,
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <label className="block text-sm font-semibold mb-1">
                      {item.label}
                    </label>
                    <MultiSelect
                      className="w-full"
                      loading={fetchingFilters}
                      options={item.options}
                      onChange={e => item.onChange(e.value)}
                      value={item.value}
                      maxSelectedLabels={1}
                      virtualScrollerOptions={{ itemSize: 43 }}
                      showSelectAll={false}
                      filter
                      placeholder={`Select ${item.label}`}
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Segment date diff
                  </label>
                  <InputNumber
                    inputStyle={{
                      width: "100%",
                      minWidth: "80px",
                      padding: "6px",
                    }}
                    value={segmentDateDiff}
                    onValueChange={e => setSegmentDateDiff(e.value)}
                    placeholder="Input"
                  />
                </div>
              </div>
            </div>
            {/* Col 4: Calculation */}
            <div className="flex flex-col gap-4">
              <h3 className="text-base md:text-lg font-bold mb-2">
                Calculation
              </h3>
              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Metric class
                  </label>
                  <Select
                    className="w-full md:w-36"
                    classNamePrefix="select"
                    options={metricClassOptions}
                    value={metricClass}
                    onChange={setMetricClass}
                    menuPlacement="top"
                    components={{
                      SingleValue: TruncatedSingleValue,
                      MultiValue: TruncatedMultiValue,
                      Option: (props) => (
                        <components.Option {...props}>
                          {truncateLabel(props.data.label)}
                        </components.Option>
                      ),
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Baseline
                  </label>
                  <Dropdown
                    loading={fetchingFilters}
                    className="w-full"
                    options={baselineOptions}
                    onChange={e => setBaseline(e.value)}
                    value={baseline}
                    placeholder="Select..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    Significant interval
                  </label>
                  <InputNumber
                    inputStyle={{
                      width: "100%",
                      minWidth: "80px",
                      padding: "6px",
                    }}
                    buttonLayout="vertical"
                    value={significantInterval}
                    onValueChange={e => setSignificantInterval(e.value)}
                  />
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
                      nodeTemplate={renderTruncatedTreeLabel}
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
              label={
                fetchingFilters
                  ? "Loading..."
                  : creatingTicket
                    ? "Saving"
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
