import { Tooltip } from "primereact/tooltip";
import { Card } from "primereact/card";
import { useSelector } from "react-redux";
import { useEffect, useMemo, useRef, useState } from "react";
// ⬇️ Thay thế MyMultipleSelector bằng EventsCheckboxPicker
import { EventsCheckboxPicker } from "@/components/Exploration/UserFlow/UserFlowFilterPanel/EventsCheckboxPicker";

function UserPathEventSelector({ ticketDetail, ticketNewData, callbackUpdate }) {
  const filters = useSelector((state) => state.filter.filters) || {};
  const fetchingFilters = !filters;

  // Chuẩn hoá options phẳng (phù hợp EventsCheckboxPicker: {value,label,group})
  const eventOptions = useMemo(() => {
    const events = (filters.event_metric || []).map((item) => ({
      value: String(item.event_id),
      label: item.event_name,
      group: "Default Events",
    }));
    const custom_events = (filters.custom_metric || []).map((item) => ({
      value: String(item.metric_id),
      label: item.metric_name,
      group: "Custom Events",
    }));
    return events.concat(custom_events);
  }, [filters]);

  // Map để tra nhãn nhanh theo value
  const labelMap = useMemo(() => {
    const m = new Map();
    (eventOptions || []).forEach((o) => m.set(String(o.value), o.label));
    return m;
  }, [eventOptions]);

  // State hiển thị chip vẫn giữ dạng mảng để không ảnh hưởng phần còn lại
  const [selectedEvent, setSelectedEvent] = useState([]); // array<string>
  // State CSV cho EventsCheckboxPicker
  const [selectedEventCsv, setSelectedEventCsv] = useState(""); // comma-separated
  const hasUpdatesRef = useRef(false);

  useEffect(() => {
    const f = ticketDetail?.filters || {};
    const arr = String(f.event_id || "")
      .split(",")
      .filter(Boolean)
      .map(String);
    setSelectedEvent(arr);
    setSelectedEventCsv(arr.join(","));
  }, [ticketDetail]);

  const getDisplaySelected = () => {
    const arr = selectedEvent || [];
    const maxDisplay = 10;
    return arr.slice(0, maxDisplay);
  };

  // Helper lấy label theo value từ map mới
  const getLabel = (value) => labelMap.get(String(value)) || String(value);

  const overflowCount =
    (selectedEvent?.length || 0) > 10 ? selectedEvent.length - 10 : 0;

  return (
    <Card className="shadow-2">
      <div className="flex items-center gap-2 mb-4">
        <i className="pi pi-list text-purple-500"></i>
        <h2 className="text-xl font-semibold text-gray-800">Event Selection</h2>
        <Tooltip target=".event-info" content="Select events to analyze in the user path" />
        <i className="pi pi-info-circle event-info text-gray-400 cursor-help"></i>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="w-[300px] p-2 rounded">
          Event
          {/* ⬇️ Thay thế UI chọn events bằng EventsCheckboxPicker */}
          <EventsCheckboxPicker
            options={eventOptions}
            valueCsv={selectedEventCsv}
            onChange={(csv) => {
              // csv: string từ picker mới
              const nextCsv = csv || "";
              setSelectedEventCsv(nextCsv);
              const arr = String(nextCsv).split(",").filter(Boolean).map(String);
              setSelectedEvent(arr);
              hasUpdatesRef.current = true;

              // ✅ QUAN TRỌNG: Đẩy ngay vào ticketNewData để Apply PATCH đúng giá trị mới
              callbackUpdate?.({ event_id: arr.join(",") });
            }}
            // Các props UI tuỳ chọn để đồng nhất kích thước/thiết kế
            placeholder="Select events"
            minWidth={220}
            maxWidth={300}
            panelMin={300}
            panelMax={420}
            className="ml-0"
          />
        </div>

        <div className="w-[70%] ml-5 flex flex-wrap gap-2">
          {getDisplaySelected().map((val) => (
            <span
              key={val}
              className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs inline-block"
              title={getLabel(val)}
            >
              {getLabel(val)}
            </span>
          ))}
          {overflowCount > 0 && (
            <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs inline-block">
              ... +{overflowCount}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

export default UserPathEventSelector;
