import { useEffect, useRef } from "react";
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
  eventsTagLimit = 8,
  firstOrLastLabel,
  onApply,
}) {
  const didDefaultSelectRef = useRef(false);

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

  const TAGS_BOX_HEIGHT = 240; // px, giữ panel ổn định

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
              <EventsCheckboxPicker
                options={eventOptions}
                valueCsv={eventsCsv}
                onChange={onChangeEventsCsv}
              />
            </div>
          </div>

          {/* Hộp xám luôn hiển thị, cố định chiều cao và cuộn nội dung */}
          <div
            className="mt-2 border rounded-md bg-gray-50 p-3 overflow-y-auto"
            style={{ height: TAGS_BOX_HEIGHT }}
          >
            {selectedEventLabels.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedEventLabels.slice(0, eventsTagLimit).map((label, idx) => (
                  <span
                    key={idx}
                    className="bg-blue-100 text-blue-700 text-xs rounded-full px-2 py-0.5"
                  >
                    {label}
                  </span>
                ))}
                {selectedEventLabels.length > eventsTagLimit && (
                  <span className="bg-blue-100 text-blue-700 text-xs rounded-full px-2 py-0.5">
                    +{selectedEventLabels.length - eventsTagLimit}
                  </span>
                )}
              </div>
            ) : (
              <div className="text-xs text-gray-400">
                No events selected...
              </div>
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
