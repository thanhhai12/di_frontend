import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Button } from "primereact/button";
import { formatLocalDate } from "../../../../utils/datetime";

import PrimaryFiltersPanel from "./PrimaryFiltersPanel";
import ChartSettingPanel from "./ChartSettingPanel";

function UserFlowFilterPanel({
  ticketDetail,
  onRefresh,
  onStartOver,           // giữ để tương thích
  loading,
  onApplyClick,          // nếu cha muốn trigger Apply từ ngoài
  onHasUpdatesChange,
}) {
  const ticketFilters = ticketDetail.filters || {};
  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  // Build event options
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

  // Local states
  const [selectFirstOrLast, setSelectFirstOrLast] = useState("");
  const [firstOrLastEvent, setFirstOrLastEvent] = useState("");
  const [chartType, setChartType] = useState("");
  const [events, setEvents] = useState("");          // CSV (Chart settings)
  const [generalFilters, setGeneralFilters] = useState(""); // JSON string (Primary filters)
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
    onHasUpdatesChange && onHasUpdatesChange(hasUpdates);
  }, [hasUpdates, onHasUpdatesChange]);

  // Cho phép component cha gắn callback Apply
  useEffect(() => {
    if (onApplyClick) onApplyClick(() => refresh());
  }, [onApplyClick, generalFilters, events, selectFirstOrLast, firstOrLastEvent, chartType]);

  // Apply -> gọi API cha
  const refresh = useCallback(
    (sfol, fole) => {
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
    },
    [generalFilters, events, selectFirstOrLast, firstOrLastEvent, chartType, onRefresh]
  );

  // Handler từ PrimaryFiltersPanel
  const handlePrimaryUpdate = useCallback((payload) => {
    // payload.general_filter là JSON string đã chuẩn hoá
    if (payload?.general_filter !== undefined) {
      setGeneralFilters(payload.general_filter);
      setHasUpdates(true);
    }
  }, []);

  // Chips hiển thị dưới chart settings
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
      <PrimaryFiltersPanel
        generalFilters={generalFilters}
        onUpdate={handlePrimaryUpdate}
        filters={filters}
        fetchingFilters={fetchingFilters}
        formatLocalDate={formatLocalDate}
      />

      {/* === Chart settings === */}
      <ChartSettingPanel
        loading={loading}
        eventOptions={eventOptions}
        chartType={chartType || "1"}
        onChangeChartType={(v) => { setChartType(v); setHasUpdates(true); }}
        selectFirstOrLast={selectFirstOrLast || "first"}
        onChangeSelectFirstOrLast={(v) => { setSelectFirstOrLast(v); setHasUpdates(true); }}
        firstOrLastEvent={firstOrLastEvent}
        onChangeFirstOrLastEvent={(v) => { setFirstOrLastEvent(v); setHasUpdates(true); }}
        eventsCsv={events}
        onChangeEventsCsv={(csv) => { setEvents(csv); setHasUpdates(true); }}
        selectedEventLabels={selectedEventLabels}
        eventsTagLimit={EVENTS_TAG_LIMIT}
        firstOrLastLabel={firstOrLastLabel}
        onApply={refresh}
      />

      {/* Nút Apply dự phòng (giữ như cũ) */}
      <div className="hidden">
        <Button label="Apply" icon="pi pi-refresh" onClick={() => refresh()} disabled={loading} />
      </div>
    </div>
  );
}

export default UserFlowFilterPanel;
