import { Tooltip } from "primereact/tooltip";
import { Card } from "primereact/card";
import { useSelector } from "react-redux";
import { useEffect, useMemo, useState } from "react";
import MyMultipleSelector from "../MyMultipleSelector";

function UserPathEventSelector({ ticketDetail, ticketNewData, callbackUpdate }) {
  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters

  const eventOptions = useMemo(() => {
    const events = (filters.event_metric || [])
      .map(item => ({ value: item.event_id, label: item.event_name, group: "Default Events" }));
    const custom_events = (filters.custom_metric || [])
      .map(item => ({ value: item.metric_id, label: item.metric_name, group: "Custom Events" }));
    return events.concat(custom_events)
  }, [filters]);

  const [selectedEvent, setSelectedEvent] = useState([]);

  useEffect(() => {
    const f = ticketDetail.filters || {}
    setSelectedEvent((f.event_id || "").split(",").filter(Boolean));
  }, [ticketDetail])

  const onEventSelectDone = (e) => {
    callbackUpdate({
      event_id: selectedEvent.join(","),
    });
  }

  return (
    <Card className="shadow-2">
      <div className="flex items-center gap-2 mb-4">
        <i className="pi pi-list text-purple-500"></i>
        <h2 className="text-xl font-semibold text-gray-800">Event Selection</h2>
        <Tooltip target=".event-info" content="Select events to analyze in the user path" />
        <i className="pi pi-info-circle event-info text-gray-400 cursor-help"></i>
      </div>
      <div>
        <div className="w-[100%] p-2 rounded">
          Event
          <MyMultipleSelector
            options={eventOptions}
            value={selectedEvent}
            onChange={setSelectedEvent}
            groupBy="group"
            isMultiple={true}
            placeholder="Select events"
            onClose={onEventSelectDone}
          />
        </div>
      </div>
    </Card>
  )
}

export default UserPathEventSelector;