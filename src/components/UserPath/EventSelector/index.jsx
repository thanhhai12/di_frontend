import { useState, useMemo, useEffect } from 'react';
import { MultiSelect } from "primereact/multiselect";
import { useNavigate } from 'react-router-dom';

function UserPathEventSelector({ filters, fetchingFilters, saveEventsKey, label = "Events" }) {
  const navigate = useNavigate();
  const eventOptions = useMemo(() => {
    if (!filters) { return [] }
    return filters.map(item => {
      return { value: item.event_id || item.metric_id, label: item.event_name || item.metric_name }
    })
  }, [filters])
  const savedEventsLocal = JSON.parse(localStorage.getItem(saveEventsKey))
  // const [selectedEvents, setSelectedEvents] = useState(savedEventsLocal)

  // useEffect(() => {
  //   setSelectedEvents(savedEventsLocal)
  // }, [savedEventsLocal]);

  const saveFilters = (selectedEvents) => {
    localStorage.setItem(saveEventsKey, JSON.stringify(selectedEvents))
    const params = new URLSearchParams(window.location.search);
    params.set(saveEventsKey, JSON.stringify(selectedEvents));
    navigate(`${window.location.pathname}?${params.toString()}`);
  }
  // Helper to get up to 10 selected events for display
  const getDisplaySelected = () => {
    const arr = savedEventsLocal || [];
    const maxDisplay = 10;
    return arr.slice(0, maxDisplay);
  };

  // Helper to get label by value
  const getLabel = (value) => {
    const option = eventOptions.find(opt => opt.value === value);
    return option ? option.label : value;
  };

  // Calculate overflow count
  const overflowCount = (savedEventsLocal?.length || 0) > 10 ? (savedEventsLocal.length - 10) : 0;

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="font-semibold text-sm">{label}</label>
      <div className="flex items-center w-full">
        <div className="relative">
          <MultiSelect
            loading={fetchingFilters}
            options={eventOptions}
            value={savedEventsLocal}
            onChange={e => { saveFilters(e.value) }}
            // onBlur={saveFilters}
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
          {savedEventsLocal?.length > 0 && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 p-1"
              style={{ zIndex: 2 }}
              onClick={() => {
                saveFilters([])
              }}
              aria-label="Clear all"
            >
              &#10005;
            </button>
          )}
        </div>
        <div className='ml-5 flex flex-wrap gap-2'>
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
    </div>
  )
}

export default UserPathEventSelector