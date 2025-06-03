import React, { useState, useEffect, useRef } from "react";
import { Button } from "primereact/button";
import { useSelector, useDispatch } from "react-redux";
import Select, { components, createFilter } from "react-select";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { InputNumber } from "primereact/inputnumber";
import { useNavigate, useParams } from "react-router-dom";
import ErrorMessage from "../../ErrorMessage";
import { Tree } from "primereact/tree";
import { treeData } from "./CohortMetric";
import MyDateRangePicker from "./MyDateRangePicker";
import { Option, MultiValue, togglerTemplate } from "./CustomSelect";
import { CascadeSelect } from "primereact/cascadeselect";
import "./custom-select.css";
import { Slider } from "primereact/slider";
import { Checkbox } from "primereact/checkbox";
import MyMetricPicker from "./MyMetricPicker";
import { MultiSelect } from 'primereact/multiselect';

function AbTestNewTicket({ currentTicket, onClose }) {
  const navigate = useNavigate();
  const { id } = useParams(); // Get ticket ID from URL
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const gameId = () => {
    if (currentTicket) {
      return currentTicket.project;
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

  const itemOptionMapper = (item) => {
    return { value: item, label: item };
  };

  const currentReportName = currentTicket?.name || "";
  const [reportName, setReportName] = useState(currentReportName);
  const currentStartDate = currentTicket?.start_date
    ? new Date(currentTicket.start_date)
    : new Date();
  const [startDate, setStartDate] = useState(currentStartDate);
  const currentEndDate = currentTicket?.end_date
    ? new Date(currentTicket.end_date)
    : new Date();
  const [endDate, setEndDate] = useState(currentEndDate);
  const currentDiffDateStart = currentTicket?.date_diff_start;
  const [diffDateStart, setDiffDateStart] = useState(currentDiffDateStart);
  const currentDiffDateEnd = currentTicket?.date_diff_end;
  const [diffDateEnd, setDiffDateEnd] = useState(currentDiffDateEnd);
  const countryOptions = (filters.country || []).map(itemOptionMapper);
  const currentCountries = currentTicket?.country
    ? currentTicket.country.split(",").map(itemOptionMapper)
    : [];
  const [countries, setCountries] = useState(currentCountries);
  const experimentOptions = filters.experiment
    ? filters.experiment.map(itemOptionMapper)
    : [];
  const currentExperiments =
    currentTicket && currentTicket.experiment
      ? currentTicket.experiment.split(",").map(itemOptionMapper)
      : [];
  const [experiments, setExperiments] = useState(currentExperiments);
  const versionOptions = filters.version
    ? filters.version.map(itemOptionMapper)
    : [];
  const currentVersions =
    currentTicket && currentTicket.version
      ? currentTicket.version.split(",").map(itemOptionMapper)
      : [];
  const [versions, setVersions] = useState(currentVersions);
  const [platforms, setPlatforms] = useState([]);
  const variantOptions = filters.variant
    ? filters.variant.map(itemOptionMapper)
    : [];
  const currentVariants =
    currentTicket && currentTicket.variant
      ? currentTicket.variant.split(",").map(itemOptionMapper)
      : [];
  const [variants, setVariants] = useState(currentVariants);
  const channelOptions = filters.channel
    ? filters.channel.map(itemOptionMapper)
    : [];
  const currentChannels =
    currentTicket && currentTicket.channel
      ? currentTicket.channel.split(",").map(itemOptionMapper)
      : [];
  const [channels, setChannels] = useState(currentChannels);
  const campaignOptions = filters.campaign
    ? filters.campaign.map(itemOptionMapper)
    : [];
  const currentCampaigns =
    currentTicket && currentTicket.campaign
      ? currentTicket.campaign.split(",").map(itemOptionMapper)
      : [];
  const [campaigns, setCampaigns] = useState(currentCampaigns);
  const adgroupOptions = filters.adgroup
    ? filters.adgroup.map(itemOptionMapper)
    : [];
  const currentAdgroups =
    currentTicket && currentTicket.adgroup
      ? currentTicket.adgroup.split(",").map(itemOptionMapper)
      : [];
  const [adgroups, setAdgroups] = useState(currentAdgroups);
  const creativeOptions = filters.creative
    ? filters.creative.map(itemOptionMapper)
    : [];
  const currentCreatives =
    currentTicket && currentTicket.creative
      ? currentTicket.creative.split(",").map(itemOptionMapper)
      : [];
  const [creatives, setCreatives] = useState(currentCreatives);


  const segmentOptions = filters.event_metric
    ? filters.event_metric.map((obj) => {
      return { value: obj.event_id, name: obj.event_name };
    }) : [];
  const currentIncludeSegment = currentTicket?.creative ? currentTicket.creative.split(",") : [];
  const [includeSegment, setIncludeSegment] = useState(currentIncludeSegment);
  const currentExcludeSegment = currentTicket?.creative ? currentTicket.creative.split(",") : [];
  const [excludeSegment, setExcludeSegment] = useState(currentExcludeSegment);
  const currentSegmentDateDiff = currentTicket?.segment_date_diff || 0
  const [segmentDateDiff, setSegmentDateDiff] = useState(currentSegmentDateDiff);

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
  const currentBaseline =
    currentTicket && currentTicket.baseline
      ? itemOptionMapper(currentTicket.baseline)
      : {};
  const [baseline, setBaseline] = useState(currentBaseline);
  const currentSignificantInterval =
    currentTicket && currentTicket.significant_interval
      ? currentTicket.significant_interval
      : 0.05;
  const [significantInterval, setSignificantInterval] = useState(
    currentSignificantInterval
  );

  const activityMetricOptions = filters.activity_metric
    ? filters.activity_metric.map((obj) => {
      return { id: obj.metric_id, name: obj.metric_name };
    }) : [];
  const currentActivityMetric = currentTicket?.activity_metric_id
    ? currentTicket.activity_metric_id.split(",") : [];
  const [activityMetric, setActivityMetric] = useState(currentActivityMetric);
  const eventMetricOptions = filters.event_metric
    ? filters.event_metric.map((obj) => {
      return { id: obj.event_id, name: obj.event_name };
    }) : [];
  const currentConversionMetric =
    currentTicket && currentTicket.conversion_metric_id
      ? currentTicket.conversion_metric_id.split(",") : [];
  const [conversionMetric, setConversionMetric] = useState(currentConversionMetric);
  const currentAvgactionMetric =
    currentTicket && currentTicket.avg_action_metric_id
      ? currentTicket.avg_action_metric_id.split(",") : [];
  const [avgActionMetric, setAvgActionMetric] = useState(
    currentAvgactionMetric
  );
  const customMetricOptions = filters.custom_metric
    ? filters.custom_metric.map((obj) => {
      return { id: obj.metric_id, name: obj.metric_name };
    })
    : [];
  const currentCustomMetric =
    currentTicket && currentTicket.custom_metric_id
      ? currentTicket.custom_metric_id.split(",") : [];
  const [customMetric, setCustomMetric] = useState(currentCustomMetric);
  const currentCohortMetrics =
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
      : {};
  const [cohortMetrics, setCohortMetrics] = useState(currentCohortMetrics);

  const ticketData = () => {
    const ticket = {
      project: gameId(),
      name: reportName,
      start_date: startDate.toISOString().split("T")[0],
      end_date: endDate.toISOString().split("T")[0],
      date_diff_start: diffDateStart,
      date_diff_end: diffDateEnd,
      country: countries.map((item) => item.value).join(","),
      experiment: experiments.value,
      version: versions.map((item) => item.value).join(","),
      variant: variants.map((item) => item.value).join(","),
      platform: platforms.map((item) => item.value).join(","),
      channel: channels.map((item) => item.value).join(","),
      campaign: campaigns.map((item) => item.value).join(","),
      adgroup: adgroups.map((item) => item.value).join(","),
      creative: creatives.map((item) => item.value).join(","),
      metric_class: metricClass.value,
      baseline: baseline ? baseline.value : null,
      significant_interval: significantInterval,

      date_metrics: activityMetricOptions.filter(
        item => activityMetric.includes(item.id)).map(item => item.name).join(","),
      activity_metric_id: activityMetric.join(","),
      conversion_metrics: eventMetricOptions.filter(
        item => conversionMetric.includes(item.id)).map(item => item.name).join(","),
      conversion_metric_id: conversionMetric.join(","),
      avg_action_metrics: eventMetricOptions.filter(
        item => avgActionMetric.includes(item.id)).map(item => item.name).join(","),
      avg_action_metric_id: avgActionMetric.join(","),
      custom_metrics: customMetricOptions.filter(
        item => customMetric.includes(item.id)).map(item => item.name).join(","),
      custom_metric_id: customMetric.join(","),

      cohort_metrics: Object.keys(cohortMetrics)
        .filter((v) => !v.startsWith("parent_"))
        .join(","),
    };
    let change = false;
    Object.entries(ticket).forEach(([key, value]) => {
      if (currentTicket && currentTicket[key] != value) {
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
      const response = await fetch(url_builder, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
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
        navigate(`/ab-test-custom-report/${result.id}`);
      }
    } catch (error) {
      console.error("Error creating ticket:", error);
    }
  };
  const editTicket = async (data) => {
    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/ab-test/custom-report-ticket`;
      url_builder += `/${id}`;
      const response = await fetch(url_builder, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData);
        return;
      }
      const result = await response.json();
      console.log("result:", result);

      // redirect to the ticket page
      if (result && result.id) {
        onClose({ status: "EDITED" });
      }
    } catch (error) {
      console.error("Error creating ticket:", error);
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
        const response = await fetch(url_builder);
        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData);
          return;
        }
        const data = await response.json();
        setFilters(data);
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
                  <Select
                    className="w-full"
                    classNamePrefix="select"
                    options={experimentOptions}
                    value={experiments}
                    onChange={setExperiments}
                    placeholder="Select AB Test"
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
                {[
                  {
                    label: "Variant",
                    options: variantOptions,
                    value: variants,
                    onChange: (e) => {
                      setVariants(e);
                      setBaseline(null);
                    },
                  },
                  {
                    label: "Country",
                    options: countryOptions,
                    value: countries,
                    onChange: setCountries,
                  },
                  {
                    label: "Version",
                    options: versionOptions,
                    value: versions,
                    onChange: setVersions,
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
            {/* Col 3: UA Filters */}
            <div className="flex flex-col gap-4">
              <h3 className="text-base md:text-lg font-bold mb-2">
                UA Filters
              </h3>
              <div className="flex flex-col gap-3">
                {[
                  {
                    label: "Channel",
                    options: channelOptions,
                    value: channels,
                    onChange: setChannels,
                  },
                  {
                    label: "Campaign",
                    options: campaignOptions,
                    value: campaigns,
                    onChange: setCampaigns,
                  },
                  {
                    label: "Adgroup",
                    options: adgroupOptions,
                    value: adgroups,
                    onChange: setAdgroups,
                  },
                  {
                    label: "Creative",
                    options: creativeOptions,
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
                      menuPlacement="top"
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
                    options: segmentOptions,
                    value: includeSegment,
                    onChange: setIncludeSegment,
                  },
                  {
                    label: "Exclude event",
                    options: segmentOptions,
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
                      optionLabel="name"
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
                    onValueChange={setSegmentDateDiff}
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
                  <Select
                    className="w-full md:w-36"
                    classNamePrefix="select"
                    options={baselineOptions}
                    value={baseline}
                    onChange={setBaseline}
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
                    onValueChange={setSignificantInterval}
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
                <h4 className="font-semibold text-base mb-2">Default</h4>
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-semibold mb-2">
                      Activity metrics
                    </label>
                    <MyMetricPicker
                      className="w-full"
                      items={activityMetricOptions}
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
                      items={eventMetricOptions}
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
                      items={eventMetricOptions}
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
                    className="w-full"
                    items={customMetricOptions}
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
