import { Tooltip } from "primereact/tooltip";
import { Card } from "primereact/card";
import { useSelector } from "react-redux";
import { useEffect, useMemo, useRef, useState } from "react";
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
  const hasUpdatesRef = useRef(false);


  useEffect(() => {
    const f = ticketDetail.filters || {}
    setSelectedEvent((f.event_id || "").split(",").filter(Boolean));
  }, [ticketDetail])

  const onEventSelectDone = (e) => {
    console.log('hasUpdatesRef.current');
    console.log(hasUpdatesRef.current);
    
    if (hasUpdatesRef.current) {
      hasUpdatesRef.current = false;
      callbackUpdate({
        event_id: selectedEvent.join(","),
      });
    }
  }

  const getDisplaySelected = () => {
    const arr = selectedEvent || [];
    const maxDisplay = 10;
    return arr.slice(0, maxDisplay);
  };
  // Helper to get label by value
  const getLabel = (value) => {
    // Search in all groups
    if (Array.isArray(eventOptions)) {
      for (const group of eventOptions) {
        if (group.items) {
          const found = group.items.find(opt => opt.value === value);
          if (found) return found.label;
        }
      }
    }
    return value;
  };
  const overflowCount = (selectedEvent?.length || 0) > 10 ? (selectedEvent.length - 10) : 0;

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
          <MyMultipleSelector
            options={eventOptions}
            value={selectedEvent}
            onChange={e => {
              setSelectedEvent(e); hasUpdatesRef.current = true;
            }}
            groupBy="group"
            isMultiple={true}
            placeholder="Select events"
            onClose={onEventSelectDone}
            showMaxLabels={0}
          />
        </div>
        <div className='w-[70%] ml-5 flex flex-wrap gap-2'>
          {getDisplaySelected().map(val => (
            <span
              key={val}
              className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs inline-block"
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
  )
}

export default UserPathEventSelector;