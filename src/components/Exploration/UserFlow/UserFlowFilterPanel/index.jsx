import { Button } from "primereact/button";
import { useSelector } from "react-redux";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MyFilterBoard from "../../../MyFilterBoard";
import { MdOutlineSegment } from "react-icons/md";
import { FaCalendarAlt, FaFilter, FaRoute, FaProjectDiagram } from "react-icons/fa";
import { formatLocalDate } from "../../../../utils/datetime";

const chartTypeOptions = [
  { value: "1", label: "User's path", icon: FaRoute },
  { value: "2", label: "Sankey", icon: FaProjectDiagram },
];

// ===== Compact toggle cho "Type" =====
const ChartTypeToggle = ({ value, onChange }) => {
  const currentIndex = chartTypeOptions.findIndex((option) => option.value === value) || 0;
  return (
    <div className="relative bg-gray-100 rounded-md p-0.5 flex w-[210px] h-6">
      <div
        className="absolute top-[2px] bottom-[2px] bg-white rounded shadow transition-all duration-300 ease-in-out mx-1"
        style={{ left: `${currentIndex * 50}%`, width: "46%" }}
      />
      {chartTypeOptions.map((option) => {
        const Icon = option.icon;
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`relative z-10 flex-1 px-1.5 h-full rounded text-[11px] font-medium transition-all duration-300 flex items-center justify-center gap-1 ${
              isActive ? "text-blue-600" : "text-gray-600 hover:text-gray-800"
            }`}
          >
            <Icon className={`text-[11px] ${isActive ? "text-blue-600" : "text-gray-400"}`} />
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};

// ===== Compact toggle cho "Starting point" (giống hệt ChartTypeToggle) =====
const startPointOptions = [
  { value: "first", label: "Beginning" },
  { value: "last", label: "Ending" },
];

const StartingPointToggle = ({ value, onChange }) => {
  const safe = value === "last" ? "last" : "first";
  const currentIndex = startPointOptions.findIndex((o) => o.value === safe) || 0;
  return (
    <div className="relative bg-gray-100 rounded-md p-0.5 flex w-[210px] h-6">
      <div
        className="absolute top-[2px] bottom-[2px] bg-white rounded shadow transition-all duration-300 ease-in-out mx-1"
        style={{ left: `${currentIndex * 50}%`, width: "46%" }}
      />
      {startPointOptions.map((o) => {
        const isActive = o.value === safe;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`relative z-10 flex-1 px-1.5 h-full rounded text-[11px] font-medium transition-all duration-300 flex items-center justify-center ${
              isActive ? "text-blue-600" : "text-gray-600 hover:text-gray-800"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
};



/** =========================================
 *  Core component: TreeEventPicker (shared)
 *  mode = "multi" | "single"
 *  - single: value (string),     onChange(value)
 *  - multi:  valueCsv (string),  onChange(csv)
 *  UI: Tree + highlight, nhóm Default/Custom, search, clear,
 *      Select all (chỉ multi), click ngoài để đóng, cho phép nhập custom.
 *  Bổ sung:
 *  - Tự động expand nhóm khi đang search
 *  - "Select all" chọn TẤT CẢ KẾT QUẢ LỌC khi đang search, còn không search thì chọn toàn bộ.
 *  ========================================= */
export function TreeEventPicker({
  mode = "multi",
  options = [],
  value = "",        // single
  valueCsv = "",     // multi
  onChange,
  placeholder = "Select events",
  allowCustom = true,
  className = "",
}) {
  const isSingle = mode === "single";

  // popup state
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [openDefault, setOpenDefault] = useState(true);
  const [openCustom, setOpenCustom] = useState(true);
  const [customInput, setCustomInput] = useState("");
  const rootRef = useRef(null);

  // tách nhóm Default / Custom dựa vào option.group
  const [defaultOpts, customOpts] = useMemo(() => {
    const def = [], cus = [];
    (options || []).forEach(o => {
      const g = (o.group || "").toLowerCase();
      if (g.includes("default")) def.push(o);
      else cus.push(o);
    });
    return [def, cus];
  }, [options]);

  const matches = (label) =>
    String(label || "").toLowerCase().includes(q.trim().toLowerCase());

  const filteredDefault = useMemo(
    () => defaultOpts.filter(o => matches(o.label)),
    [defaultOpts, q]
  );
  const filteredCustomFromOptions = useMemo(
    () => customOpts.filter(o => matches(o.label)),
    [customOpts, q]
  );

  // map value -> label
  const optionMap = useMemo(() => {
    const m = new Map();
    (options || []).forEach(o => m.set(String(o.value), o.label));
    return m;
  }, [options]);

  // selected (single vs multi)
  const selectedVal = isSingle ? String(value || "") : null;
  const selectedSet = useMemo(
    () => (isSingle ? null : new Set((valueCsv || "").split(",").filter(Boolean).map(String))),
    [isSingle, valueCsv]
  );

  const optionVals = useMemo(
    () => new Set((options || []).map(o => String(o.value))),
    [options]
  );

  // custom đã chọn nhưng không nằm trong options
  const typedSelectedSingle = useMemo(() => {
    if (!isSingle) return [];
    return selectedVal && !optionVals.has(selectedVal) && matches(selectedVal)
      ? [selectedVal]
      : [];
  }, [isSingle, selectedVal, optionVals, q]);

  const typedSelectedMulti = useMemo(() => {
    if (isSingle) return [];
    return [...(selectedSet || new Set())].filter(v => !optionVals.has(v) && matches(v));
  }, [isSingle, selectedSet, optionVals, q]);

  // hành vi chọn
  const pickSingle = (val) => {
    onChange?.(String(val || ""));
    setOpen(false);
  };
  const toggleMulti = (val) => {
    const s = new Set(selectedSet);
    if (s.has(val)) s.delete(val);
    else s.add(val);
    onChange?.(Array.from(s).join(","));
  };

  // bulk
  const selectAll = () => {
    if (isSingle) return;
    const query = q.trim();
    const baseList = query
      ? [...filteredDefault, ...filteredCustomFromOptions]   // chỉ ALL kết quả lọc
      : (options || []);                                     // ALL events
    onChange?.(baseList.map(o => String(o.value)).join(","));
  };
  const clearAll = () => {
    onChange?.("");
  };

  // click outside để đóng
  useEffect(() => {
    if (!open) return;
    const onDocMouseDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [open]);

  // tự động expand nhóm khi đang search để hiện kết quả
  useEffect(() => {
    if (q.trim()) {
      setOpenDefault(true);
      setOpenCustom(true);
    }
  }, [q]);

  // thêm custom
  const addCustom = () => {
    const v = (customInput || "").trim();
    if (!v) return;
    if (isSingle) {
      pickSingle(v);
    } else {
      const s = new Set(selectedSet);
      s.add(v);
      onChange?.(Array.from(s).join(","));
    }
    setCustomInput("");
  };

  // label cho nút trigger
  const triggerLabel = useMemo(() => {
    if (isSingle) {
      const lbl = optionMap.get(selectedVal) || selectedVal;
      return lbl || placeholder;
    }
    const count = (selectedSet || new Set()).size;
    return count > 0 ? `${count} selected` : placeholder;
  }, [isSingle, selectedVal, optionMap, selectedSet, placeholder]);

  // shared sub-views
  const GroupHeader = ({ open, setOpen, title, count }) => (
    <button type="button" onClick={() => setOpen(o => !o)} className="tree-group-header">
      <span className="tree-toggle">{open ? "−" : "+"}</span>
      <span className="tree-title">{title}</span>
      <span className="tree-count">({count})</span>
    </button>
  );

  const ItemRow = ({ val, label }) => {
    const selected = isSingle ? selectedVal === val : (selectedSet || new Set()).has(val);
    const handleClick = () => (isSingle ? pickSingle(val) : toggleMulti(val));
    return (
      <div
        className={`tree-item ${selected ? "tree-item--selected" : ""}`}
        onClick={handleClick}
        title={label}
      >
        <span className="tree-bullet" />
        <span className="truncate">{label}</span>
      </div>
    );
  };

  return (
    <div className={`relative ${className}`} ref={rootRef}>
      <button
        type="button"
        className="w-full h-7 text-xs px-2 border rounded-md bg-white flex items-center justify-between"
        onClick={() => setOpen(o => !o)}
      >
        <span className={`truncate ${isSingle && !selectedVal ? "text-gray-500" : "text-gray-800"}`}>
          {triggerLabel}
        </span>
        <i className="pi pi-chevron-down text-gray-500 text-xs" />
      </button>

      {open && (
        <div className="absolute z-30 mt-1 w-[360px] max-h-80 overflow-auto bg-white border rounded-md shadow-lg p-2">
          {/* Search + bulk */}
          <div className="flex items-center gap-2 mb-2">
            <input
              className="flex-1 border rounded px-2 py-1 text-xs"
              placeholder={isSingle ? "Search event..." : "Search events..."}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {!isSingle && (
              <button type="button" className="text-xs text-blue-600" onClick={selectAll}>
                Select all
              </button>
            )}
            <button type="button" className="text-xs text-gray-600" onClick={clearAll}>
              Clear
            </button>
          </div>

          {/* Default Events */}
          <div className="tree-group">
            <GroupHeader
              open={openDefault}
              setOpen={setOpenDefault}
              title="Default Events"
              count={defaultOpts.length}
            />
            {openDefault && (
              <div className="tree-items">
                {filteredDefault.map(opt => (
                  <ItemRow key={`def-${opt.value}`} val={String(opt.value)} label={opt.label} />
                ))}
                {filteredDefault.length === 0 && (
                  <div className="text-xs text-gray-400 py-1">No results</div>
                )}
              </div>
            )}
          </div>

          {/* Custom Events */}
          <div className="tree-group mt-2">
            <GroupHeader
              open={openCustom}
              setOpen={setOpenCustom}
              title="Custom Events"
              count={
                customOpts.length +
                (isSingle ? typedSelectedSingle.length : typedSelectedMulti.length)
              }
            />
            {openCustom && (
              <>
                <div className="tree-items">
                  {filteredCustomFromOptions.map(opt => (
                    <ItemRow key={`cus-${opt.value}`} val={String(opt.value)} label={opt.label} />
                  ))}

                  {/* selected custom (not in options) */}
                  {(isSingle ? typedSelectedSingle : typedSelectedMulti).map(v => (
                    <ItemRow key={`typed-${v}`} val={String(v)} label={v} />
                  ))}

                  {filteredCustomFromOptions.length === 0 &&
                    (isSingle ? typedSelectedSingle.length === 0 : typedSelectedMulti.length === 0) && (
                      <div className="text-xs text-gray-400 py-1">No results</div>
                    )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** ===== Thin wrappers để giữ API cũ ===== */
export function EventsCheckboxPicker(props) {
  const { valueCsv = "", onChange, ...rest } = props;
  return (
    <TreeEventPicker
      mode="multi"
      valueCsv={valueCsv}
      onChange={onChange}
      placeholder="Select events"
      {...rest}
    />
  );
}

export function SingleSelectPicker(props) {
  const { value = "", onChange, placeholder = "Select event", ...rest } = props;
  return (
    <TreeEventPicker
      mode="single"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      {...rest}
    />
  );
}



function UserFlowFilterPanel({
  ticketDetail,
  onRefresh,
  onStartOver, // giữ để tương thích
  loading,
  onMoreFiltersClick,
  onApplyClick,
  onHasUpdatesChange,
}) {
  const ticketFilters = ticketDetail.filters || {};
  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  const eventOptions = useMemo(() => {
    const customMetric = (filters.custom_metric || []).map((item) => ({
      label: item.metric_name,
      value: item.metric_id,
      group: "Custom Event",
    }));
    const defaultMetric = (filters.event_metric || []).map((item) => ({
      label: item.event_name,
      value: item.event_id,
      group: "Default Event",
    }));
    return defaultMetric.concat(customMetric);
  }, [filters]);

  const [selectFirstOrLast, setSelectFirstOrLast] = useState("");
  const [firstOrLastEvent, setFirstOrLastEvent] = useState("");
  const [chartType, setChartType] = useState("");
  const [events, setEvents] = useState(""); // CSV (Chart settings)
  const [generalFilters, setGeneralFilters] = useState(""); // JSON string từ More filters
  const [openGeneralFilters, setOpenGeneralFilters] = useState(false);
  const [hasUpdates, setHasUpdates] = useState(false);

  // Init 1 lần từ ticketFilters; lần sau chỉ cập nhật generalFilters để không reset Chart settings
  const didInit = useRef(false);
  useEffect(() => {
    if (!didInit.current) {
      setSelectFirstOrLast(ticketFilters.select_first_or_last || "");
      setFirstOrLastEvent(ticketFilters.first_or_last_event || "");
      setChartType(ticketFilters.chart_type || "1");
      setEvents(ticketFilters.event_id || "");
      setGeneralFilters(ticketFilters.general_filter || "");
      didInit.current = true;
      return;
    }
    setGeneralFilters(ticketFilters.general_filter || "");
  }, [ticketFilters]);

  useEffect(() => {
    if (onHasUpdatesChange) onHasUpdatesChange(hasUpdates);
  }, [hasUpdates, onHasUpdatesChange]);

  // Đóng More filters -> lưu tất cả vào general_filter (kèm event) nhưng KHÔNG đụng tới events (Chart settings)
  const onFilterBoardClose = useCallback((data) => {
    setOpenGeneralFilters(false);
    if (data.status === "OK") {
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
        event: (saved?.event || []).join(","), // Primary đọc từ đây
      };
      setGeneralFilters(JSON.stringify(dataFormatted));
      setHasUpdates(true);
    }
  }, []);

  useEffect(() => {
    if (onMoreFiltersClick) onMoreFiltersClick(() => setOpenGeneralFilters(true));
  }, [onMoreFiltersClick]);

  useEffect(() => {
    if (onApplyClick) onApplyClick(() => refresh());
  }, [onApplyClick]);

  const refresh = (sfol, fole) => {
    const select_first_or_last = sfol || selectFirstOrLast;
    const first_or_last_event = fole || firstOrLastEvent;
    onRefresh({
      general_filter: generalFilters,
      event_id: events,
      select_first_or_last,
      first_or_last_event,
      chart_type: chartType || "1",
    });
    setHasUpdates(false);
  };

  // --------- Giá trị đã lưu trong More filters để hiển thị dưới Primary ----------
  const savedFilterValues = useMemo(() => {
    const current = JSON.parse(generalFilters || "{}");
    const split = (s) => (s || "").split(",").filter(Boolean);

    return {
      startDate: current?.start_date ? new Date(current.start_date) : null,
      endDate: current?.end_date ? new Date(current.end_date) : null,

      // Các filter tổng quát
      dateDiff: split(current?.date_diff),
      session: split(current?.session),
      experiment: current?.ab_test || "",
      variant: split(current?.variant),
      version: split(current?.version),

      // MKT filters
      country: split(current?.country),
      channel: split(current?.channel),
      campaign: split(current?.campaign),
      adgroup: split(current?.adgroup),
      creative: split(current?.creative),

      // Segment filters
      includeSegment: split(current?.include_segment),
      excludeSegment: split(current?.exclude_segment),
      segmentDateDiff: current?.segment_date_diff || "",

      // Events CHỈ từ More filters (không lấy từ Chart settings)
      event: split(current?.event),
    };
  }, [generalFilters]);

  // Gom tất cả pill về mảng phẳng & giới hạn hiển thị 5
  const primaryPills = useMemo(() => {
    const pills = [];

    // Date (gộp 1 pill)
    if (savedFilterValues.startDate && savedFilterValues.endDate) {
      pills.push({
        key: `date-${savedFilterValues.startDate?.toISOString?.() || ""}-${savedFilterValues.endDate?.toISOString?.() || ""}`,
        type: "date",
        content: `${formatLocalDate(savedFilterValues.startDate)} — ${formatLocalDate(savedFilterValues.endDate)}`,
      });
    }

    const addGroup = (title, arr) => {
      (arr || []).forEach((v, idx) =>
        pills.push({ key: `${title}-${v}-${idx}`, type: "text", content: `${title} ${v}` })
      );
    };

    // Các nhóm mảng
    addGroup("Country", savedFilterValues.country);
    addGroup("Channel", savedFilterValues.channel);
    addGroup("Campaign", savedFilterValues.campaign);
    addGroup("Adgroup", savedFilterValues.adgroup);
    addGroup("Creative", savedFilterValues.creative);
    addGroup("Version", savedFilterValues.version);
    addGroup("Variant", savedFilterValues.variant);
    addGroup("Session", savedFilterValues.session);
    addGroup("Date diff", savedFilterValues.dateDiff);
    addGroup("Include segment", savedFilterValues.includeSegment);
    addGroup("Exclude segment", savedFilterValues.excludeSegment);

    // Đơn trị
    if (savedFilterValues.experiment) {
      pills.push({ key: `experiment-${savedFilterValues.experiment}`, type: "text", content: `Experiment ${savedFilterValues.experiment}` });
    }
    if (savedFilterValues.segmentDateDiff) {
      pills.push({ key: `segdiff-${savedFilterValues.segmentDateDiff}`, type: "text", content: `Segment date diff ${savedFilterValues.segmentDateDiff}` });
    }

    // Events (từ More filters)
    addGroup("Event", savedFilterValues.event);

    return pills;
  }, [savedFilterValues]);

  // --------- Dùng cho hiển thị chip dưới Chart settings (không ảnh hưởng Primary) ----------
  const selectedEventsArr = useMemo(() => (events || "").split(",").filter(Boolean), [events]);

  const eventValueToLabel = useMemo(() => {
    const map = new Map();
    (eventOptions || []).forEach((opt) => map.set(String(opt.value), opt.label));
    return map;
  }, [eventOptions]);

  const selectedEventLabels = useMemo(
    () => selectedEventsArr.map((v) => eventValueToLabel.get(String(v)) || v),
    [selectedEventsArr, eventValueToLabel]
  );

  const EVENTS_TAG_LIMIT = 8;
  const firstOrLastLabel = selectFirstOrLast === "last" ? "Last event:" : "First event:";

  return (
    <div className="space-y-4">
      {/* === Primary's filters === */}
      <div className="bg-white rounded-xl shadow p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold text-gray-700">Primary&apos;s filters</div>
          <Button
            icon="pi pi-filter"
            label="More filters"
            outlined
            className="p-button-outlined p-button-sm !h-7 !py-0 !px-2 text-xs"
            onClick={() => setOpenGeneralFilters(true)}
            disabled={loading}
          />
        </div>

        <div className="flex flex-wrap gap-2 min-h-[44px]">
          {(() => {
            const MAX_PILLS = 5;
            const visible = primaryPills.slice(0, MAX_PILLS);
            const hidden = primaryPills.length - visible.length;

            return (
              <>
                {visible.map((p) =>
                  p.type === "date" ? (
                    <div
                      key={p.key}
                      className="flex items-center gap-2 px-3 py-1 rounded-lg border border-gray-200 bg-gray-50"
                    >
                      <FaCalendarAlt className="text-blue-500 text-[12px]" />
                      <span className="text-xs text-gray-700">{p.content}</span>
                    </div>
                  ) : (
                    <div
                      key={p.key}
                      className="px-3 py-1 rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-700"
                    >
                      {p.content}
                    </div>
                  )
                )}

                {hidden > 0 && (
                  <div className="px-3 py-1 rounded-lg border border-gray-200 bg-blue-50 text-xs text-blue-700">
                    +{hidden}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </div>

      {/* === Chart settings === */}
      <div className="bg-white rounded-xl shadow p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold text-gray-700">Chart settings</div>
        </div>

        {/* Type */}
        <div className="mb-2 flex items-center gap-3">
          <div className="w-28 text-xs text-gray-700">Type:</div>
          <ChartTypeToggle
            value={chartType || "1"}
            onChange={(value) => {
              setChartType(value);
              setHasUpdates(true);
            }}
          />
        </div>

        {/* Starting point (toggle giống Type) */}
        <div className="mb-2 flex items-center gap-3">
          <div className="w-28 text-xs text-gray-700">Starting point:</div>
          <StartingPointToggle
            value={selectFirstOrLast || "first"}
            onChange={(val) => {
              setSelectFirstOrLast(val);
              setHasUpdates(true);
            }}
          />
        </div>

        {/* First/Last event – SingleSelectPicker (UI giống Events) */}
        <div className="mb-2 flex items-center gap-3">
          <div className="w-28 text-xs text-gray-700">{firstOrLastLabel}</div>
          <div className="flex-1">
            <SingleSelectPicker
              options={eventOptions}
              value={firstOrLastEvent}
              onChange={(val) => {
                setFirstOrLastEvent(val);
                setHasUpdates(true);
              }}
              placeholder="Select event"
            />
          </div>
        </div>

        {/* Events (checkbox multi) */}
        <div className="mb-2">
          <div className="flex items-center gap-3">
            <div className="w-28 text-xs text-gray-700">Events:</div>
            <div className="flex-1">
              <EventsCheckboxPicker
                options={eventOptions}
                valueCsv={events}
                onChange={(csv) => {
                  setEvents(csv);
                  setHasUpdates(true);
                }}
              />
            </div>
          </div>

          {selectedEventLabels.length > 0 && (
            <div className="mt-2 border rounded-md bg-gray-50 p-3">
              <div className="flex flex-wrap gap-2">
                {selectedEventLabels.slice(0, EVENTS_TAG_LIMIT).map((label, idx) => (
                  <span key={idx} className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                    {label}
                  </span>
                ))}
                {selectedEventLabels.length > EVENTS_TAG_LIMIT && (
                  <span className="bg-blue-100 text-blue-700 text-xs rounded-full px-2 py-0.5">
                    +{selectedEventLabels.length - EVENTS_TAG_LIMIT}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Apply */}
        <div className="mt-3 flex justify-end">
          <Button
            label="Apply"
            icon="pi pi-refresh"
            className="p-button-primary p-button-sm !h-8 !py-0"
            onClick={() => refresh()}
            disabled={loading}
          />
        </div>
      </div>

      {/* Filter board */}
      {openGeneralFilters && (
        <MyFilterBoard
          filters={filters}
          fetchingFilters={fetchingFilters}
          savedFilterValues_={{
            startDate: savedFilterValues.startDate,
            endDate: savedFilterValues.endDate,
            dateDiff: savedFilterValues.dateDiff,
            session: savedFilterValues.session,
            experiment: savedFilterValues.experiment,
            variant: savedFilterValues.variant,
            version: savedFilterValues.version,
            country: savedFilterValues.country,
            channel: savedFilterValues.channel,
            campaign: savedFilterValues.campaign,
            adgroup: savedFilterValues.adgroup,
            creative: savedFilterValues.creative,
            includeSegment: savedFilterValues.includeSegment,
            excludeSegment: savedFilterValues.excludeSegment,
            segmentDateDiff: savedFilterValues.segmentDateDiff,
            event: savedFilterValues.event,
          }}
          onClose={onFilterBoardClose}
          tabs_={["General filters", "MKT filters", "User segment"]}
          tabFilterGroups_={[
            [
              { key: "dateDiff", label: "Date diff", icon: <FaCalendarAlt className="text-blue-400" /> },
              { key: "session", label: "Session", icon: <FaCalendarAlt className="text-blue-400" /> },
              { key: "experiment", type: "single", label: "Exp.", icon: <FaFilter className="text-blue-400" /> },
              { key: "variant", label: "Variant", icon: <FaFilter className="text-green-400" /> },
              { key: "version", label: "Version", icon: <FaFilter className="text-purple-400" /> },
              { key: "country", label: "Country", icon: <FaFilter className="text-yellow-400" /> },
            ],
            [
              { key: "channel", label: "Channel", icon: <FaFilter className="text-pink-400" /> },
              { key: "campaign", label: "Campaign", icon: <FaFilter className="text-indigo-400" /> },
              { key: "adgroup", label: "Adgroup", icon: <FaFilter className="text-teal-400" /> },
              { key: "creative", label: "Creative", icon: <FaFilter className="text-orange-400" /> },
            ],
            [
              { key: "includeSegment", label: "Include event", icon: <MdOutlineSegment className="text-blue-400" /> },
              { key: "excludeSegment", label: "Exclude event", icon: <MdOutlineSegment className="text-red-400" /> },
              { key: "segmentDateDiff", label: "Segment date diff", icon: <FaCalendarAlt className="text-gray-400" /> },
            ],
            [{ key: "event", label: "Events", icon: <MdOutlineSegment className="text-gray-400" /> }],
          ]}
        />
      )}
    </div>
  );
}

export default UserFlowFilterPanel;
