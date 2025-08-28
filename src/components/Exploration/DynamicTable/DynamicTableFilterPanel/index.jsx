import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { SingleSelectPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";
import { EventsCheckboxPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import DTParamSelector from "./ParamSelector";
import { Dialog } from "primereact/dialog";
import MyFilterBoard from "../../../MyFilterBoard";
import MyDateRangePicker from "../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { formatLocalDate } from "../../../../utils/datetime";
import "./filter-panel.css";

const groupByOptions = [
  { label: "first_date", value: "first_date", group: "User info" },
  { label: "event_date", value: "event_date", group: "User info" },
  { label: "app_version", value: "app_version", group: "User info" },
  { label: "platform", value: "platform", group: "User info" },
  { label: "install_source", value: "install_source", group: "User info" },
  { label: "country", value: "country", group: "User info" },
  { label: "date_diff", value: "date_diff", group: "User info" },
  { label: "session", value: "session", group: "User info" },
  { label: "ab_test", value: "ab_test", group: "User info" },
  { label: "variant", value: "variant", group: "User info" },
  { label: "device_name", value: "device_name", group: "Device" },
  { label: "device_category", value: "device_category", group: "Device" },
  { label: "device_os_version", value: "device_os_version", group: "Device" },
  { label: "iw_channel_name", value: "iw_channel_name", group: "Marketing" },
  { label: "campaign_network", value: "campaign_network", group: "Marketing" },
  { label: "adgroup_network", value: "adgroup_network", group: "Marketing" },
  { label: "creative_network", value: "creative_network", group: "Marketing" },
  { label: "event_name", value: "event_name", group: "Firebase" },
];

const calculationOptions = [
  { label: "Conversion", value: "cvr", group: "Rates & Ratios" },
  { label: "Mean", value: "avg_rate", group: "Rates & Ratios" },
  { label: "Ratio", value: "ratio", group: "Rates & Ratios" },
  { label: "Event occurrences", value: "event_count_numerator", group: "Counts" },
  { label: "Users who triggered event", value: "user_count_numerator", group: "Counts" },
];
const numeratorOptions = [
  { label: "Event occurrences", value: "event_count" },
  { label: "Users who triggered event", value: "user_count" },
];

const noPivotOption = { label: "No pivot", value: "NO_PIVOT" };

// Helper to get yesterday and 7 days before
const getDefaultDates = () => {
  const end = new Date();
  end.setDate(end.getDate() - 1); // yesterday
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 days before yesterday
  return { startDate: start, endDate: end };
};

function DynamicTableFilterPanel({ ticketDetail, onRefresh, overlayHostRef }) {
  // KHÔNG truyền portalTarget nữa để ép component render panel lên document.body
  const portalTarget = null;

  const [additionalGroupByOptions, setAdditionalGroupByOptions] = useState([]);
  const [selectedGroupBy, setSelectedGroupBy] = useState([]);
  const [selectedGroupByCsv, setSelectedGroupByCsv] = useState(""); // CSV cho picker multi

  const [selectedCalculation, setSelectedCalculation] = useState("");
  const isRatioCalculation = selectedCalculation === "ratio";
  const isSpecificNumeratorCalculation =
    selectedCalculation === "event_count_numerator" ||
    selectedCalculation === "user_count_numerator";
  const [pivotOptions, setPivotOptions] = useState([noPivotOption]);
  const [selectedPivot, setSelectedPivot] = useState("NO_PIVOT");

  const [selectedMetric, setSelectedMetric] = useState("");
  const [selectedParams, setSelectedParams] = useState("");
  const [openParamSelector, setOpenParamSelector] = useState(false);
  const [generalFilters, setGeneralFilters] = useState("");
  const [openGeneralFilters, setOpenGeneralFilters] = useState(false);

  const [selectedNumerator, setSelectedNumerator] = useState("event_count");
  const [selectedNumeratorCsv, setSelectedNumeratorCsv] = useState(""); // CSV cho picker single
  const [selectedDenominator, setSelectedDenominator] = useState("user_count");
  const [selectedDenominatorCsv, setSelectedDenominatorCsv] = useState(""); // CSV cho picker single

  const [selectedMetric2, setSelectedMetric2] = useState("");
  const [selectedParams2, setSelectedParams2] = useState("");

  // Date range state
  const [startDate, setStartDate] = useState(() => {
    const { startDate } = getDefaultDates();
    return startDate;
  });
  const [endDate, setEndDate] = useState(() => {
    const { endDate } = getDefaultDates();
    return endDate;
  });

  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  // 🔧 Sanitize overlayHostRef nếu trang cha truyền vào một container có transform/scroll/contain
  useEffect(() => {
    const el = overlayHostRef?.current;
    if (!el) return;

    const prev = {
      transform: el.style.transform,
      contain: el.style.contain,
      filter: el.style.filter,
      perspective: el.style.perspective,
      overflow: el.style.overflow,
      overflowX: el.style.overflowX,
      overflowY: el.style.overflowY,
      willChange: el.style.willChange,
      position: el.style.position,
    };

    // nếu container có scroll/transform => xóa để không ảnh hưởng tới panel fixed
    const cs = window.getComputedStyle(el);
    const needFix =
      cs.transform !== "none" ||
      cs.perspective !== "none" ||
      cs.filter !== "none" ||
      /(auto|scroll|overlay)/.test(`${cs.overflow}${cs.overflowX}${cs.overflowY}`) ||
      /(layout|paint|strict|content|size)/.test(cs.contain || "");

    if (needFix) {
      el.style.transform = "none";
      el.style.contain = "initial";
      el.style.filter = "none";
      el.style.perspective = "none";
      el.style.overflow = "visible";
      el.style.overflowX = "visible";
      el.style.overflowY = "visible";
      // tránh tạo containing block mới
      if (cs.position === "static" || !cs.position) {
        el.style.position = "relative";
      }
      el.style.willChange = "auto";
    }

    return () => {
      // khôi phục
      el.style.transform = prev.transform;
      el.style.contain = prev.contain;
      el.style.filter = prev.filter;
      el.style.perspective = prev.perspective;
      el.style.overflow = prev.overflow;
      el.style.overflowX = prev.overflowX;
      el.style.overflowY = prev.overflowY;
      el.style.willChange = prev.willChange;
      el.style.position = prev.position;
    };
  }, [overlayHostRef]);

  useEffect(() => {
    const f = ticketDetail.filters || {};
    const groupBy = (f.group_by || "").split(",").filter(Boolean);
    setSelectedGroupBy(groupBy);
    setPivotOptions(
      groupBy.length
        ? groupBy.map((item) => ({ label: item, value: item }))
        : [noPivotOption]
    );

    if (f.calculation == "ecn_ecd") {
      setSelectedNumerator("event_count");
      setSelectedDenominator("event_count");
      setSelectedCalculation("ratio");
    } else if (f.calculation == "ucn_ecd") {
      setSelectedNumerator("user_count");
      setSelectedDenominator("event_count");
      setSelectedCalculation("ratio");
    } else if (f.calculation == "ecn_ucd") {
      setSelectedNumerator("event_count");
      setSelectedDenominator("user_count");
      setSelectedCalculation("ratio");
    } else if (f.calculation == "ucn_ecd") {
      setSelectedNumerator("user_count");
      setSelectedDenominator("event_count");
      setSelectedCalculation("ratio");
    } else if (f.calculation == "event_count_numerator") {
      setSelectedCalculation("event_count_numerator");
    } else if (f.calculation == "user_count_numerator") {
      setSelectedCalculation("user_count_numerator");
    } else {
      setSelectedCalculation(f.calculation || "");
    }
    setSelectedMetric(f.event || "");
    setSelectedParams(f.param || "");
    setSelectedMetric2(f.event2 || "");
    setSelectedParams2(f.param2 || "");

    const generalFiltersParsed = JSON.parse(f.general_filter || "{}");
    setGeneralFilters(f.general_filter || "");

    if (generalFiltersParsed.start_date) {
      setStartDate(new Date(generalFiltersParsed.start_date));
    } else {
      const { startDate: defaultStart } = getDefaultDates();
      setStartDate(defaultStart);
    }

    if (generalFiltersParsed.end_date) {
      setEndDate(new Date(generalFiltersParsed.end_date));
    } else {
      const { endDate: defaultEnd } = getDefaultDates();
      setEndDate(defaultEnd);
    }
  }, [ticketDetail]);

  const eventOptions = useMemo(() => {
    const customMetric = (filters.custom_metric || []).map((item) => ({
      label: item.metric_name,
      value: item.metric_id,
    }));
    const defaultMetric = (filters.event_metric || []).map((item) => ({
      label: item.event_name,
      value: item.event_id,
    }));
    return [...defaultMetric, ...customMetric];
  }, [filters]);

  const groupByOptions2 = useMemo(() => {
    const seenKeys = new Set();
    const uniqueEventParams = (filters.event_params || []).filter((item) => {
      if (seenKeys.has(item.event_params_key)) return false;
      seenKeys.add(item.event_params_key);
      return true;
    });
    const epOptions = uniqueEventParams.map((item) => ({
      label: `ep_${item.event_params_key}`,
      value: `ep_${item.event_params_key}`,
      group: "Event param",
    }));
    const upOptions = (filters.user_props || []).map((item) => ({
      label: `up_${item}`,
      value: `up_${item}`,
      group: "User property",
    }));
    const additional = additionalGroupByOptions.map((item) => ({
      label: item,
      value: item,
      group: item.startsWith("ep_")
        ? "Event param"
        : item.startsWith("up_")
        ? "User property"
        : "",
    }));
    return [...groupByOptions, ...epOptions, ...upOptions, ...additional];
  }, [filters, additionalGroupByOptions]);

  // === GroupBy handler for CSV-based EventsCheckboxPicker
  const onGroupByCsvChange = useCallback(
    (csv) => {
      const arr = String(csv || "").split(",").filter(Boolean);
      setSelectedGroupBy(arr);
      const addToOptions = [...additionalGroupByOptions];
      arr.forEach((key) => {
        if (
          !groupByOptions2.some((item) => item.value === key) &&
          !addToOptions.includes(key)
        ) {
          addToOptions.push(key);
        }
      });
      if (addToOptions.length !== additionalGroupByOptions.length)
        setAdditionalGroupByOptions(addToOptions);
      setPivotOptions(
        arr.length
          ? arr.map((item) => ({ label: item, value: item }))
          : [noPivotOption]
      );
      setSelectedPivot("NO_PIVOT");
      setSelectedGroupByCsv(arr.join(","));
    },
    [additionalGroupByOptions, groupByOptions2]
  );

  const paramSelectorCallback = useCallback(
    (data) => {
      if (openParamSelector === "numerator") {
        setSelectedMetric(data.event);
        setSelectedParams(data.event_param);
      } else if (openParamSelector === "denominator") {
        setSelectedMetric2(data.event);
        setSelectedParams2(data.event_param);
      }
      setOpenParamSelector(null);
    },
    [openParamSelector]
  );

  const refresh = () => {
    let finalCalculation = "";
    if (isRatioCalculation) {
      if (selectedNumerator == "event_count" && selectedDenominator == "event_count") {
        finalCalculation = "ecn_ecd";
      } else if (selectedNumerator == "user_count" && selectedDenominator == "user_count") {
        finalCalculation = "ucn_ecd";
      } else if (selectedNumerator == "event_count" && selectedDenominator == "user_count") {
        finalCalculation = "ecn_ucd";
      } else if (selectedNumerator == "user_count" && selectedDenominator == "event_count") {
        finalCalculation = "ucn_ecd";
      }
    } else if (selectedCalculation === "event_count_numerator") {
      finalCalculation = "event_count_numerator";
    } else if (selectedCalculation === "user_count_numerator") {
      finalCalculation = "user_count_numerator";
    } else {
      finalCalculation = selectedCalculation;
    }

    const currentGeneralFilters = JSON.parse(generalFilters || "{}");
    const updatedGeneralFilters = {
      ...currentGeneralFilters,
      start_date: formatLocalDate(startDate),
      end_date: formatLocalDate(endDate),
    };

    const groupByParam = selectedGroupBy.join(",");

    onRefresh({
      general_filter: JSON.stringify(updatedGeneralFilters),
      event: selectedMetric,
      param: selectedParams,
      event2: selectedMetric2,
      param2: selectedParams2,
      group_by: groupByParam,
      calculation: finalCalculation,
    });
  };

  const savedFilterValues = useMemo(() => {
    const current = JSON.parse(generalFilters || "{}");
    return {
      dateDiff: (current?.date_diff || "").split(",").filter(Boolean),
      session: (current?.session || "").split(",").filter(Boolean),
      experiment: current?.ab_test || null,
      variant: (current?.variant || "").split(",").filter(Boolean),
      version: (current?.version || "").split(",").filter(Boolean),
      country: (current?.country || "").split(",").filter(Boolean),
      channel: (current?.channel || "").split(",").filter(Boolean),
      campaign: (current?.campaign || "").split(",").filter(Boolean),
      adgroup: (current?.adgroup || "").split(",").filter(Boolean),
      creative: (current?.creative || "").split(",").filter(Boolean),
      includeSegment: (current?.include_segment || "").split(",").filter(Boolean),
      excludeSegment: (current?.exclude_segment || "").split(",").filter(Boolean),
      segmentDateDiff: current?.segment_date_diff,
    };
  }, [generalFilters]);

  const onFilterBoardClose = useCallback(
    (data) => {
      setOpenGeneralFilters(false);
      if (data.status === "OK") {
        const saved = data.data;
        const dataFormatted = {
          start_date: formatLocalDate(startDate),
          end_date: formatLocalDate(endDate),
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
        };
        setGeneralFilters(JSON.stringify(dataFormatted));
      }
    },
    [startDate, endDate]
  );

  // ===== Options cho picker Numerator/Denominator (single)
  const numeratorPickerOptions = useMemo(
    () =>
      numeratorOptions.map((o) => ({
        value: String(o.value),
        label: o.label,
        group: "Metric type",
      })),
    []
  );

  // ===== Đồng bộ CSV <-> value (single & multi) tránh loop
  useEffect(() => {
    const csv = selectedNumerator ? String(selectedNumerator) : "";
    if (csv !== selectedNumeratorCsv) setSelectedNumeratorCsv(csv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNumerator]);

  useEffect(() => {
    const csv = selectedDenominator ? String(selectedDenominator) : "";
    if (csv !== selectedDenominatorCsv) setSelectedDenominatorCsv(csv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDenominator]);

  useEffect(() => {
    const csv = (selectedGroupBy || []).join(",");
    if (csv !== selectedGroupByCsv) setSelectedGroupByCsv(csv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGroupBy]);

  return (
    <div className="dtfp-root w-full mt-[-20px]">
      {/* CSS phụ trợ trang: không tạo containing block, tránh trượt panel */}
      <style>{`
        .dtfp-root { position: relative; isolation: isolate; }
        .dtfp-pickers { position: relative; z-index: 10000; overflow: visible; }
        .dtfp-compact { width: 100%; max-width: 260px; box-sizing: border-box; }
        @media (min-width: 1024px) { .dtfp-compact { max-width: 240px; } }

        .breakdown-dimensions-section { position: relative; isolation: isolate; }
        .breakdown-picker { position: relative; overflow: visible !important; }
        .breakdown-picker .picker-width { width: clamp(260px, 40vw, 360px); }

        /* Panel dropdown (áp qua prop panelClassName) cho PrimeReact (nếu có) */
        .ecp-panel { 
          z-index: 2147483000 !important;
          pointer-events: auto !important;
        }
        .ecp-panel .p-multiselect-items-wrapper,
        .ecp-panel .p-dropdown-items-wrapper {
          max-height: 320px;
          overflow-y: auto !important;
          overscroll-behavior: contain;
        }
        .ecp-panel .p-multiselect-header,
        .ecp-panel .p-dropdown-header {
          position: sticky;
          top: 0;
          background: #fff;
          z-index: 1;
        }
        .ecp-panel *{ pointer-events: auto !important; }
      `}</style>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <i className="pi pi-filter text-blue-600 text-lg"></i>
          </div>
          Analysis Configuration
        </h2>
      </div>

      <div className="space-y-6">
        {/* Date Range Section */}
        <div className="filter-section space-y-3" style={{ position: "relative", zIndex: 1000 }}>
          <label className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full section-indicator"></div>
            Filters
          </label>
          <div className="flex items-center gap-4" style={{ position: "relative", zIndex: 1001 }}>
            <MyDateRangePicker
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              vertical={true}
            />
            <Button
              icon="pi pi-filter"
              label="Filter"
              outlined
              className="text-gray-600 border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
              onClick={() => setOpenGeneralFilters(true)}
            />
            {(() => {
              const current = JSON.parse(generalFilters || "{}");
              const filterKeys = [
                "date_diff","session","ab_test","variant","version","country",
                "channel","campaign","adgroup","creative","include_segment",
                "exclude_segment","segment_date_diff",
              ];
              let count = 0;
              filterKeys.forEach((key) => {
                const val = current[key];
                if (Array.isArray(val)) {
                  count += val.filter(Boolean).length > 0 ? 1 : 0;
                } else if (typeof val === "string") {
                  count += val.split(",").filter(Boolean).length > 0 ? 1 : 0;
                } else if (val) {
                  count += 1;
                }
              });
              return count > 0 ? (
                <span className="text-gray-500 rounded py-0.5 text-xs ml-[-10px]">
                  + {count} filter{count > 1 ? "s" : ""}
                </span>
              ) : null;
            })()}
          </div>
        </div>

        {/* Calculation Section */}
        <div className="dtfp-pickers dtfp-compact">
          <SingleSelectPicker
            options={calculationOptions}
            value={selectedCalculation}
            onChange={setSelectedCalculation}
            placeholder="Choose calculation type..."
            minWidth={160}
            maxWidth={220}
            panelMin={220}
            panelMax={300}
            // appendTo={portalTarget}  // ❌ bỏ: để component tự portal lên body
            panelClassName="ecp-panel"
          />
        </div>

        {/* Metrics Configuration */}
        <div className="filter-section bg-gray-50 rounded-xl p-4 space-y-4" style={{ position: "relative", zIndex: 100 }}>
          <div className="text-base font-semibold text-gray-800 flex items-center gap-2">
            Metrics Configuration
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            {/* Left side - Fraction 1 */}
            <div className="flex-1 min-w-0">
              <div className="fraction-container flex flex-col items-center">
                {/* Numerator */}
                <div className="w-full mb-2">
                  <div className="text-xs font-medium text-gray-700 text-left">
                    {isRatioCalculation ? "Numerator" : "Numerator"}
                  </div>
                  {isRatioCalculation ? (
                    <div className="w-full dtfp-pickers dtfp-compact">
                      <EventsCheckboxPicker
                        options={numeratorPickerOptions}
                        valueCsv={selectedNumeratorCsv}
                        onChange={(csv) => {
                          const v = (csv || "").split(",")[0] || "";
                          if (v !== selectedNumerator) setSelectedNumerator(v);
                          if ((csv || "") !== selectedNumeratorCsv)
                            setSelectedNumeratorCsv(csv || "");
                        }}
                        placeholder="Select..."
                        minWidth={160}
                        maxWidth={220}
                        panelMin={220}
                        panelMax={300}
                        // appendTo={portalTarget} // ❌
                        panelClassName="ecp-panel"
                      />
                    </div>
                  ) : isSpecificNumeratorCalculation ? (
                    <div className="flex justify-center items-center h-12 bg-white rounded-lg border border-gray-200 text-gray-600 text-sm px-2 w-full">
                      <span className="text-center truncate">
                        {selectedCalculation === "event_count_numerator"
                          ? "Event occurrences"
                          : "Users who triggered event"}
                      </span>
                    </div>
                  ) : (
                    <div className="flex justify-center items-center h-12 bg-white rounded-lg border border-gray-200 text-gray-600 text-sm px-2 w-full">
                      <span className="text-center truncate">
                        {selectedCalculation === "cvr"
                          ? "Users who triggered event"
                          : selectedCalculation === "event_count_numerator"
                          ? "Event occurrences"
                          : selectedCalculation === "user_count_numerator"
                          ? "Users who triggered event"
                          : "Event occurrences"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Fraction line */}
                {!isSpecificNumeratorCalculation && <div className="border-t border-gray-400 w-full my-2"></div>}

                {/* Denominator */}
                {!isSpecificNumeratorCalculation && (
                  <div className="w-full">
                    <div className="text-xs font-medium text-gray-700 text-left">
                      {isRatioCalculation ? "Denominator" : "Denominator"}
                    </div>
                    {isRatioCalculation ? (
                      <div className="w-full dtfp-pickers dtfp-compact">
                        <EventsCheckboxPicker
                          options={numeratorPickerOptions}
                          valueCsv={selectedDenominatorCsv}
                          onChange={(csv) => {
                            const v = (csv || "").split(",")[0] || "";
                            if (v !== selectedDenominator) setSelectedDenominator(v);
                            if ((csv || "") !== selectedDenominatorCsv)
                              setSelectedDenominatorCsv(csv || "");
                          }}
                          placeholder="Select..."
                          minWidth={160}
                          maxWidth={220}
                          panelMin={220}
                          panelMax={300}
                          // appendTo={portalTarget} // ❌
                          panelClassName="ecp-panel"
                        />
                      </div>
                    ) : (
                      <div className="flex justify-center items-center h-12 bg-white rounded-lg border border-gray-200 text-gray-600 text-sm px-2 w-full">
                        <span className="text-center">Total users</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Equals sign */}
            <div className="flex items-center justify-center flex-shrink-0 lg:mt-2">
              <span className="text-2xl lg:text-3xl text-gray-500 font-bold">=</span>
            </div>

            {/* Right side - Fraction 2 (Events) */}
            <div className="flex-1 min-w-0">
              <div className="fraction-container flex flex-col items-center">
                {/* Numerator Event */}
                <div className="w-full mb-2">
                  <div className="text-xs font-medium text-gray-700 text-left">
                    {isRatioCalculation ? "Numerator" : isSpecificNumeratorCalculation ? "Event" : "Numerator"}
                  </div>
                  <div
                    className="w-full bg-transparent border border-gray-300 rounded-lg shadow-sm flex items-center justify-between p-2 cursor-pointer min-h-[42px] hover:border-blue-400 transition-colors duration-200"
                    onClick={() => setOpenParamSelector("numerator")}
                  >
                    {selectedMetric ? (
                      <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 max-w-full overflow-hidden">
                        <span className="truncate">
                          {(() => {
                            const metricLabel = eventOptions.find((x) => x.value === selectedMetric)?.label || "";
                            const paramCount = (selectedParams || "").split(";").filter(Boolean).length;
                            return `${metricLabel}${paramCount > 0 ? ` +${paramCount} filters` : ""}`;
                          })()}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMetric("");
                            setSelectedParams("");
                          }}
                          className="text-blue-300 hover:text-blue-700 text-[9px] leading-none p-0 h-3 w-3 flex items-center justify-center flex-shrink-0"
                          style={{ minWidth: "unset", minHeight: "unset" }}
                        >
                          ╳
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400 truncate">Select event...</span>
                    )}
                  </div>
                </div>

                {/* Fraction line */}
                {!isSpecificNumeratorCalculation && <div className="border-t border-gray-400 w-full my-2"></div>}

                {/* Denominator Event */}
                {!isSpecificNumeratorCalculation && (
                  <div className="w-full">
                    <div className="text-xs font-medium text-gray-700 text-left">
                      {isRatioCalculation ? "Denominator" : "Denominator"}
                    </div>
                    {isRatioCalculation ? (
                      <div
                        className="w-full bg-transparent border border-gray-300 rounded-lg shadow-sm flex items-center justify-between p-2 cursor-pointer min-h-[42px] hover:border-blue-400 transition-colors duration-200"
                        onClick={() => setOpenParamSelector("denominator")}
                      >
                        {selectedMetric2 ? (
                          <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1 max-w-full overflow-hidden">
                            <span className="truncate">
                              {(() => {
                                const metricLabel = eventOptions.find((x) => x.value === selectedMetric2)?.label || "";
                                const paramCount = (selectedParams2 || "").split(";").filter(Boolean).length;
                                return `${metricLabel}${paramCount > 0 ? ` +${paramCount} filters` : ""}`;
                              })()}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedMetric2("");
                                setSelectedParams2("");
                              }}
                              className="text-blue-300 hover:text-blue-700 text-[9px] leading-none p-0 h-3 w-3 flex items-center justify-center flex-shrink-0"
                              style={{ minWidth: "unset", minHeight: "unset" }}
                            >
                              ╳
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400 truncate">Select event...</span>
                        )}
                      </div>
                    ) : (
                      <div className="flex justify-center items-center h-12 bg-white rounded-lg border border-gray-200 text-gray-600 text-sm px-2 w-full">
                        <span className="text-center">Total users</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Group By Section */}
        <div className="breakdown-dimensions-section filter-section space-y-3">
          <label className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full section-indicator"></div>
            Breakdown Dimensions
          </label>

          <div className="breakdown-picker">
            <div className="picker-width">
              <EventsCheckboxPicker
                options={groupByOptions2}
                valueCsv={selectedGroupByCsv}
                onChange={onGroupByCsvChange}
                placeholder={
                  selectedGroupBy.length === 0
                    ? "Leave empty for aggregated result"
                    : "Select dimensions..."
                }
                minWidth={160}
                maxWidth={220}
                panelMin={220}
                panelMax={300}
                // appendTo={portalTarget} // ❌
                panelClassName="ecp-panel"
              />
            </div>
          </div>

          {selectedGroupBy.length === 0 && (
            <div className="text-xs text-gray-500 flex items-center gap-1">
              <i className="pi pi-info-circle"></i>
              <span>
                No breakdown selected - will return a single aggregated value
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end mt-2 mb-2">
        <div className="action-buttons flex items-center justify-end mt-2">
          <Button
            label="Apply"
            icon="pi pi-refresh"
            className="transition-all duration-200"
            onClick={refresh}
            outlined
          />
        </div>
      </div>

      {/* Parameter Configuration Dialog */}
      <Dialog
        visible={openParamSelector}
        onHide={() => setOpenParamSelector(null)}
        dismissableMask
        className="w-11/12 max-w-4xl"
        header={
          <div className="flex items-center gap-3 text-lg font-semibold text-gray-800">
            <div className="p-2 bg-blue-50 rounded-lg">
              <i className="pi pi-cog text-blue-600"></i>
            </div>
            Event & Parameter Configuration
          </div>
        }
        pt={{
          root: { className: "shadow-2xl", style: { zIndex: 100000 } },
          content: { className: "p-6" },
          mask: { style: { zIndex: 99999 } },
        }}
      >
        <DTParamSelector
          selectedMetric={openParamSelector === "numerator" ? selectedMetric : selectedMetric2}
          selectedParams={openParamSelector === "numerator" ? selectedParams : selectedParams2}
          projectId={ticketDetail?.project?.id}
          callbackUpdate={paramSelectorCallback}
        />
      </Dialog>

      {openGeneralFilters && (
        <MyFilterBoard
          filters={filters}
          fetchingFilters={fetchingFilters}
          savedFilterValues_={savedFilterValues}
          onClose={onFilterBoardClose}
          keyDateFilterType={null}
          datePickerClassName="dtfp-calendar-dropdown"
        />
      )}
    </div>
  );
}

export default DynamicTableFilterPanel;
