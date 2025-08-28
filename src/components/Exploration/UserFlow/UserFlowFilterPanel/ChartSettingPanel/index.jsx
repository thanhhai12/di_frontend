import { useEffect, useMemo, useRef } from "react";
import { FaRoute, FaProjectDiagram, FaChartBar } from "react-icons/fa";
import { Button } from "primereact/button";
import { SingleSelectPicker, EventsCheckboxPicker } from "../EventsCheckboxPicker";

// ===== Toggle cho Type =====
const chartTypeOptions = [
  { value: "1", label: "User's path", icon: FaRoute },
  { value: "2", label: "Sankey", icon: FaProjectDiagram },
];

function ChartTypeToggle({ value, onChange }) {
  const currentIndex = chartTypeOptions.findIndex((o) => o.value === value) || 0;
  return (
    <div className="relative bg-gray-100 rounded-md p-0.5 flex w-full h-6">
      <div
        className="absolute top-[2px] bottom-[2px] bg-white rounded shadow transition-all duration-300 ease-in-out mx-1"
        style={{ left: `${currentIndex * 50}%`, width: "46%" }}
      />
      {chartTypeOptions.map((o) => {
        const Icon = o.icon;
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`relative z-10 flex-1 px-1.5 h-full rounded text-[11px] font-medium transition-all duration-300 flex items-center justify-center gap-1 ${
              active ? "text-blue-600" : "text-gray-600 hover:text-gray-800"
            }`}
          >
            <Icon className={`text-[11px] ${active ? "text-blue-600" : "text-gray-400"}`} />
            <span className="hidden sm:inline">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ===== Toggle cho Starting point (giống hệt) =====
const startPointOptions = [
  { value: "first", label: "Beginning" },
  { value: "last", label: "Ending" },
];

function StartingPointToggle({ value, onChange }) {
  const safe = value === "last" ? "last" : "first";
  const currentIndex = startPointOptions.findIndex((o) => o.value === safe) || 0;
  return (
    <div className="relative bg-gray-100 rounded-md p-0.5 flex w-full h-6">
      <div
        className="absolute top-[2px] bottom-[2px] bg-white rounded shadow transition-all duration-300 ease-in-out mx-1"
        style={{ left: `${currentIndex * 50}%`, width: "46%" }}
      />
      {startPointOptions.map((o) => {
        const active = o.value === safe;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`relative z-10 flex-1 px-1.5 h-full rounded text-[11px] font-medium transition-all duration-300 flex items-center justify-center ${
              active ? "text-blue-600" : "text-gray-600 hover:text-gray-800"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export default function ChartSettingPanel({
  loading,
  eventOptions,
  chartType,
  onChangeChartType,
  selectFirstOrLast,
  onChangeSelectFirstOrLast,
  firstOrLastEvent,
  onChangeFirstOrLastEvent,
  eventsCsv,
  onChangeEventsCsv,
  selectedEventLabels,
  eventsTagLimit = 8, // vẫn giữ prop để không phá API, nhưng KHÔNG dùng nữa khi giới hạn theo dòng
  firstOrLastLabel,
  onApply,
}) {
  const didDefaultSelectRef = useRef(false);

  // ===== REMOVED AUTO RELOAD LOGIC to prevent chart settings loss =====
  // This auto-reload was causing chart settings to be lost on refresh
  // useEffect(() => {
  //   try {
  //     const url = new URL(window.location.href);
  //     if (!url.searchParams.has("_once")) {
  //       url.searchParams.set("_once", "1");
  //       window.history.replaceState(null, "", url.toString());
  //       window.location.reload();
  //       return;
  //     } else {
  //       // Lần mount sau reload: dọn URL cho sạch (không reload)
  //       setTimeout(() => {
  //         const clean = new URL(window.location.href);
  //         clean.searchParams.delete("_once");
  //         window.history.replaceState(null, "", clean.toString());
  //       }, 0);
  //     }
  //   } catch (_) {
  //     // an toàn: nếu lỗi vì URL API, không reload để tránh loop
  //   }
  // }, []);

  // Auto-select ALL events đúng 1 lần nếu chưa có lựa chọn
  useEffect(() => {
    if (didDefaultSelectRef.current) return;
    const hasSelection = !!(eventsCsv && eventsCsv.trim());
    if (hasSelection) {
      didDefaultSelectRef.current = true;
      return;
    }
    const allCsv = (eventOptions || []).map((o) => String(o.value)).join(",");
    if (allCsv) {
      onChangeEventsCsv?.(allCsv);
      didDefaultSelectRef.current = true;
    }
  }, [eventOptions]); // không phụ thuộc eventsCsv để không re-select sau khi user chỉnh

  // ===== Cố định chiều cao theo 8 DÒNG (không còn theo 8 item) =====
  const TAGS_LINE_HEIGHT = 30; // px (chip + gap)
  const TAGS_FIXED_LINES = 8;
  const TAGS_BOX_HEIGHT = TAGS_LINE_HEIGHT * TAGS_FIXED_LINES; // CHIỀU CAO CỐ ĐỊNH

  // ===== Suy diễn label từ eventsCsv + eventOptions (đảm bảo UI hiển thị lại khi quay về trang) =====
  const derivedSelectedEventLabels = useMemo(() => {
    if (Array.isArray(selectedEventLabels) && selectedEventLabels.length > 0) {
      return selectedEventLabels;
    }
    if (!eventsCsv || !eventOptions?.length) return [];
    const ids = eventsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const labelMap = new Map(
      (eventOptions || []).map((o) => [String(o.value), o.label ?? String(o.value)])
    );
    // giữ theo thứ tự trong CSV
    return ids.map((id) => labelMap.get(id) ?? id);
  }, [selectedEventLabels, eventsCsv, eventOptions]);

  return (
    <div className="bg-white rounded-xl shadow p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold text-gray-700 flex items-center gap-2">
          <FaChartBar className="text-blue-500" />
          Chart settings
        </div>
      </div>

      {/* Đẩy lùi nhóm control + chuẩn hóa bề rộng */}
      <div className="pl-6 space-y-2">
        {/* Type */}
        <div className="flex items-center gap-3">
          <div className="w-28 text-xs text-gray-700">Type:</div>
          <div className="flex-1 max-w-[360px]">
            <ChartTypeToggle value={chartType || "1"} onChange={(v) => onChangeChartType?.(v)} />
          </div>
        </div>

        {/* Starting point */}
        <div className="flex items-center gap-3">
          <div className="w-28 text-xs text-gray-700">Starting point:</div>
          <div className="flex-1 max-w-[360px]">
            <StartingPointToggle
              value={selectFirstOrLast || "first"}
              onChange={(v) => onChangeSelectFirstOrLast?.(v)}
            />
          </div>
        </div>

        {/* First event */}
        <div className="flex items-center gap-3">
          <div className="w-28 text-xs text-gray-700">{firstOrLastLabel}</div>
          <div className="flex-1 max-w-[360px]">
            <SingleSelectPicker
              options={eventOptions}
              value={firstOrLastEvent}
              onChange={(v) => onChangeFirstOrLastEvent?.(v)}
              placeholder="Select event"
            />
          </div>
        </div>

        {/* Events (multi) */}
        <div>
          <div className="flex items-center gap-3">
            <div className="w-28 text-xs text-gray-700">Events:</div>
            <div className="flex-1 max-w-[360px]">
              {/* Stable key to prevent unnecessary remounting that causes loss of selection */}
              <EventsCheckboxPicker
                key={`ecp-stable-${eventOptions?.length || 0}`}
                options={eventOptions}
                valueCsv={eventsCsv}
                onChange={onChangeEventsCsv}
              />
            </div>
          </div>

          {/* Hộp xám: CHIỀU CAO CỐ ĐỊNH = 8 dòng, luôn hiển thị, cuộn khi tràn */}
          <div
            className="mt-2 border rounded-md bg-gray-50 p-3 overflow-y-auto"
            style={{ height: TAGS_BOX_HEIGHT }}
          >
            {derivedSelectedEventLabels.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {/* KHÔNG slice, KHÔNG +N — hiển thị đủ và cho cuộn */}
                {derivedSelectedEventLabels.map((label, idx) => (
                  <span
                    key={`${label}-${idx}`}
                    className="bg-blue-100 text-blue-700 text-xs rounded-full px-2 py-0.5"
                  >
                    {label}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-xs text-gray-400">No events selected...</div>
            )}
          </div>
        </div>
      </div>

      {/* Apply */}
      <div className="mt-3 flex justify-end">
        <Button
          label="Apply"
          icon="pi pi-refresh"
          className="p-button-primary p-button-sm !h-8 !py-0"
          onClick={() => onApply?.()}
          disabled={loading}
        />
      </div>
    </div>
  );
}
