import { useState, useMemo } from 'react';
import { MultiSelect } from "primereact/multiselect";

function UserPathEventSelector({ filters, fetchingFilters, saveEventsKey }) {
  const eventOptions = useMemo(() => {
    const fetchedEvents = filters?.event_metric || []
    return fetchedEvents.map(item => {
      return { value: item.event_id, label: item.event_name }
    })
  }, [filters])
  const savedEventsLocal = JSON.parse(localStorage.getItem(saveEventsKey))
  const savedEvents = useMemo(() => {
    return savedEventsLocal
  }, [savedEventsLocal])
  const [selectedEvents, setSelectedEvents] = useState(savedEvents)

  const saveFilters = () => {
    localStorage.setItem(saveEventsKey, JSON.stringify(selectedEvents))
  }
  // Helper to get up to 10 selected events for display
  const getDisplaySelected = () => {
    const arr = selectedEvents || [];
    const maxDisplay = 10;
    return arr.slice(0, maxDisplay);
  };

  // Helper to get label by value
  const getLabel = (value) => {
    const option = eventOptions.find(opt => opt.value === value);
    return option ? option.label : value;
  };

  // Calculate overflow count
  const overflowCount = (selectedEvents?.length || 0) > 10 ? (selectedEvents.length - 10) : 0;

  return (
    <div className="flex flex-col gap-2 w-full max-w-xs">
      <label className="font-semibold text-sm mb-1">Events</label>
      <div className="flex items-center relative">
        <div className="relative w-full">
          <MultiSelect
            loading={fetchingFilters}
            options={eventOptions}
            value={selectedEvents}
            onChange={e => setSelectedEvents(e.value)}
            onBlur={saveFilters}
            virtualScrollerOptions={{ itemSize: 43 }}
            className="w-full pr-5" // space for the x button
            maxSelectedLabels={0}
            placeholder="Search or select events..."
            filter
            filterPlaceholder="Type to search"
            display="chip"
            showSelectAll={true}
            resetFilterOnHide
            panelClassName="max-h-72"
            emptyMessage="No events found"
          />
          {selectedEvents?.length > 0 && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 p-1"
              style={{ zIndex: 2 }}
              onClick={() => {
                setSelectedEvents([]);
                localStorage.removeItem(saveEventsKey);
              }}
              aria-label="Clear all"
            >
              &#10005;
            </button>
          )}
        </div>
        <div className="flex flex-col gap-1 ml-2">
          {[0, 1].map(row => {
            const start = row * 5;
            const end = start + 5;
            const display = getDisplaySelected().slice(start, end);
            return (
              <div key={row} className="flex flex-row gap-1 overflow-x-auto whitespace-nowrap">
                {display.map(val => (
                  <span
                    key={val}
                    className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs inline-block"
                  >
                    {getLabel(val)}
                  </span>
                ))}
                {row === 1 && overflowCount > 0 && (
                  <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs inline-block">
                    ... +{overflowCount}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  )
}

export default UserPathEventSelector