import { useState, useEffect, useMemo } from 'react';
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
  return (
    <>
      <MultiSelect
        loading={fetchingFilters}
        onBlur={saveFilters}
        options={eventOptions}
        value={selectedEvents}
        onChange={e => setSelectedEvents(e.value)}
        virtualScrollerOptions={{ itemSize: 43 }}
        className='w-[300px]'
        maxSelectedLabels={1}
        placeholder='Select events...'
      />
    </>
  )
}

export default UserPathEventSelector