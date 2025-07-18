
import { useMemo, useState } from 'react';
import { MultiSelect } from "primereact/multiselect";
import { useNavigate } from 'react-router-dom';
import './event-selector.css'


function UserPathEventSelector({ filters, fetchingFilters, saveEventsKey, label = "Events", treeMode }) {
  // State to manage expanded/collapsed groups
  const [expandedGroups, setExpandedGroups] = useState({ Default: true, Custom: true });
  const navigate = useNavigate();
  const savedEventsLocal = JSON.parse(localStorage.getItem(saveEventsKey));

  // Tree/grouped options
  const eventOptions = useMemo(() => {
    if (!treeMode || !filters) {
      // Fallback: flat list
      if (!filters) return [];
      if (Array.isArray(filters)) {
        return filters.map(item => ({ value: item.event_id || item.metric_id, label: item.event_name || item.metric_name }));
      }
      return [];
    }
    // Tree mode: group by firebase & custom
    const groups = [];
    if (filters.firebase && Array.isArray(filters.firebase) && filters.firebase.length > 0) {
      groups.push({
        label: 'Default events',
        groupKey: 'Default',
        items: filters.firebase.map(item => ({ value: item.event_id || item.metric_id, label: item.event_name || item.metric_name }))
      });
    }
    if (filters.custom && Array.isArray(filters.custom) && filters.custom.length > 0) {
      groups.push({
        label: 'Custom events',
        groupKey: 'Custom',
        items: filters.custom.map(item => ({ value: item.event_id || item.metric_id, label: item.event_name || item.metric_name }))
      });
    }
    return groups;
  }, [filters, treeMode]);

  const saveFilters = (selectedEvents) => {
    localStorage.setItem(saveEventsKey, JSON.stringify(selectedEvents));
    const params = new URLSearchParams(window.location.search);
    params.set(saveEventsKey, JSON.stringify(selectedEvents));
    navigate(`${window.location.pathname}?${params.toString()}`);
  };

  // Helper to get up to 10 selected events for display
  const getDisplaySelected = () => {
    const arr = savedEventsLocal || [];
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

  // Calculate overflow count
  const overflowCount = (savedEventsLocal?.length || 0) > 10 ? (savedEventsLocal.length - 10) : 0;

  // Custom group template for MultiSelect
  const groupTemplate = (option) => {
    const key = option.groupKey;
    const expanded = expandedGroups[key];
    return (
      <div
        className="flex items-center cursor-pointer select-none rounded-full transition-colors hover:bg-blue-50"
        onClick={e => {
          e.stopPropagation();
          setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
        }}
      >
        <span
          className={`h-[15px] w-[15px] mr-2 flex items-center justify-center rounded-full border border-gray-400 bg-white font-bold transition-all`}
          style={{
            fontSize: 14,
            // boxShadow: expanded ? '0 2px 8px #dbeafe' : 'none',
          }}
        >
          {expanded ? (
            <span className='text-md'>–</span>
          ) : (
            <span className=''>+</span>
          )}
        </span>
        <span className="font-semibold text-gray-500 text-xs">{option.label}</span>
      </div>
    );
  };

  // Filter eventOptions based on expandedGroups for MultiSelect
  const filteredEventOptions = eventOptions.map(group => {
    const key = group.groupKey;
    if (!expandedGroups[key]) {
      return { ...group, items: [] };
    }
    return group;
  });

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="font-semibold text-sm">{label}</label>
      <div className="flex items-center w-full">
        <div className="relative">
          <MultiSelect
            loading={fetchingFilters}
            options={filteredEventOptions}
            value={savedEventsLocal}
            onChange={e => { saveFilters(e.value); }}
            optionGroupLabel="label"
            optionGroupChildren="items"
            itemTemplate={(option) => (
              <div className="flex items-center gap-2 rounded w-[10px]">
                <span className="text-xs text-gray-800">{option.label}</span>
              </div>
            )}
            virtualScrollerOptions={{
              itemSize: 30, // slightly larger for pretty padding
              style: { minHeight: 200, maxHeight: 320 }
            }}
            panelClassName="my-event-selector-panel"
            className="w-full pr-3"
            maxSelectedLabels={0}
            placeholder="Search or select events..."
            filter
            filterPlaceholder="Type to search"
            display="chip"
            showSelectAll={true}
            resetFilterOnHide
            emptyMessage="No events found"
            optionGroupTemplate={groupTemplate}
          />
          {savedEventsLocal?.length > 0 && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 p-1"
              style={{ zIndex: 2 }}
              onClick={() => {
                saveFilters([]);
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
  );
}

export default UserPathEventSelector;