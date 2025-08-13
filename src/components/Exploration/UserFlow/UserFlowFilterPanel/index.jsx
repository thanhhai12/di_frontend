import { Button } from "primereact/button"
import MyMultipleSelector from "../../../Common/MyMultipleSelector"
import { useSelector } from "react-redux"
import { useCallback, useEffect, useMemo, useState } from "react"
import MyFilterBoard from "../../../MyFilterBoard"
import { MdOutlineSegment } from "react-icons/md"
import { FaCalendarAlt, FaFilter, FaRoute, FaProjectDiagram } from "react-icons/fa"
import { formatLocalDate } from "../../../../utils/datetime"

const chartTypeOptions = [
  { value: "1", label: "User's path", icon: FaRoute },
  { value: "2", label: "Sankey", icon: FaProjectDiagram }
]

// Custom Sliding Toggle Component
const ChartTypeToggle = ({ value, onChange }) => {
  const currentIndex = chartTypeOptions.findIndex(option => option.value === value) || 0;
  
  return (
    <div className="relative bg-gray-100 rounded-lg p-1 flex">
      {/* Sliding background */}
      <div 
        className="absolute top-1 bottom-1 bg-white rounded-md shadow-md transition-all duration-300 ease-in-out mx-2"
        style={{
          left: `${currentIndex * 50}%`,
          width: '45%'
        }}
      />
      
      {/* Options */}
      {chartTypeOptions.map((option, index) => {
        const Icon = option.icon;
        const isActive = option.value === value;
        
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`relative z-10 flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
              isActive 
                ? 'text-blue-600' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Icon className={`text-base ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};

function UserFlowFilterPanel({ ticketDetail, onRefresh, onStartOver, loading, onMoreFiltersClick, onApplyClick, onHasUpdatesChange }) {
  const ticketFilters = ticketDetail.filters || {}
  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters

  const eventOptions = useMemo(() => {
    const customMetric = (filters.custom_metric || [])
      .map(item => ({ label: item.metric_name, value: item.metric_id, group: "Custom Event" }))
    const defaultMetric = (filters.event_metric || [])
      .map(item => ({ label: item.event_name, value: item.event_id, group: "Default Event" }))
    return defaultMetric.concat(customMetric)
  }, [filters])

  const [selectFirstOrLast, setSelectFirstOrLast] = useState("")
  const [firstOrLastEvent, setFirstOrLastEvent] = useState("")
  const [chartType, setChartType] = useState("")
  const [events, setEvents] = useState("")
  const [generalFilters, setGeneralFilters] = useState("")
  const [openGeneralFilters, setOpenGeneralFilters] = useState(false)
  const [hasUpdates, setHasUpdates] = useState(false)

  useEffect(() => {
    setSelectFirstOrLast(ticketFilters.select_first_or_last)
    setFirstOrLastEvent(ticketFilters.first_or_last_event)
    setChartType(ticketFilters.chart_type)
    setEvents(ticketFilters.event_id)
    setGeneralFilters(ticketFilters.general_filter)
  }, [ticketFilters])

  // useEffect(() => {
  //   setHasUpdates(true)
  // }, [chartType, generalFilters])

  // Notify parent about hasUpdates changes
  useEffect(() => {
    if (onHasUpdatesChange) {
      onHasUpdatesChange(hasUpdates)
    }
  }, [hasUpdates, onHasUpdatesChange])


  const startOver = () => {
    setSelectFirstOrLast("")
    setFirstOrLastEvent("")
    onStartOver()
  }

  const refresh = (sfol, fole) => {
    const select_first_or_last = sfol || selectFirstOrLast
    const first_or_last_event = fole || firstOrLastEvent
    onRefresh({
      general_filter: generalFilters,
      event_id: events,
      select_first_or_last: select_first_or_last,
      first_or_last_event: first_or_last_event,
      chart_type: chartType || "1"
    })
    setHasUpdates(false)
  }


  const savedFilterValues = useMemo(() => {
    const current = JSON.parse(generalFilters || "{}")
    return {
      startDate: current?.start_date ? new Date(current.start_date) : null,
      endDate: current?.end_date ? new Date(current.end_date) : null,
      dateDiff: (current?.date_diff || "").split(",").filter(Boolean),
      session: (current?.session || "").split(",").filter(Boolean),
      experiment: current?.ab_test || null,
      variant: (current?.variant || "").split(",").filter(Boolean),
      version: (current?.version || "").split(",").filter(Boolean),
      country: (current?.country || "").split(",").filter(Boolean),
      channel: (current?.channel || "").split(",").filter(Boolean),
      campaign: (current?.campaign || "").split(",").filter(Boolean),
      adgroup: (current?.adgroup || "").split(",").filter(Boolean),
      creative: (current?.creative || "").split(",").filter(Boolean),
      includeSegment: (current?.include_segment || "").split(",").filter(Boolean),
      excludeSegment: (current?.exclude_segment || "").split(",").filter(Boolean),
      segmentDateDiff: current?.segment_date_diff,
      event: (events || "").split(",").filter(Boolean)
    }
  }, [generalFilters, events])

  const onFilterBoardClose = useCallback((data) => {
    setOpenGeneralFilters(false)
    if (data.status === "OK") {
      const saved = data.data
      const dataFormatted = {
        start_date: formatLocalDate(saved?.startDate),
        end_date: formatLocalDate(saved?.endDate),
        date_diff: (saved?.dateDiff || []).join(","),
        session: (saved?.session || []).join(","),
        ab_test: saved?.experiment,
        variant: (saved?.variant || []).join(","),
        version: (saved?.version || []).join(","),
        country: (saved?.country || []).join(","),
        channel: (saved?.channel || []).join(","),
        campaign: (saved?.campaign || []).join(","),
        adgroup: (saved?.adgroup || []).join(","),
        creative: (saved?.creative || []).join(","),
        include_segment: (saved?.includeSegment || []).join(","),
        exclude_segment: (saved?.excludeSegment || []).join(","),
        segment_date_diff: saved?.segmentDateDiff,
      }
      setGeneralFilters(JSON.stringify(dataFormatted))
      setEvents((saved?.event || []).join(","))
      setHasUpdates(true)
    }
  }, [setGeneralFilters, setEvents])

  // Expose functions to parent component
  useEffect(() => {
    if (onMoreFiltersClick) {
      onMoreFiltersClick(() => setOpenGeneralFilters(true))
    }
  }, [onMoreFiltersClick, setOpenGeneralFilters])

  useEffect(() => {
    if (onApplyClick) {
      onApplyClick(() => refresh())
    }
  }, [onApplyClick, refresh])
  return (
    <div>
      {/* Existing filter panel controls */}
      <div className="flex justify-end gap-6 mb-4">
        {/* <div className="flex items-center gap-2">
          <div>
            {selectFirstOrLast == "first" ? "First event:" : selectFirstOrLast == "last" ? "Last event:" : ""}
          </div>
          <div className="font-bold">
            {firstOrLastEvent}
          </div>
        </div> */}
        <Button
          // icon="pi pi-filter"
          label="Start over"
          outlined
          className="hover:bg-gray-50"
          onClick={startOver}
        />
        <div className="w-[280px]">
          <ChartTypeToggle
            value={chartType || "1"}
            onChange={(value) => { setChartType(value); setHasUpdates(true) }}
          />
        </div>
      </div>
      <div className="flex justify-center items-center gap-4">
        {Object.keys(ticketDetail).length > 0 && (!selectFirstOrLast && !loading) &&
          (
            <div className="flex justify-center items-center gap-10 mb-24">
              {/* First step dropdown */}
              <div className="flex flex-col items-center bg-white rounded-xl shadow-lg p-6 w-[420px] transition-all border border-gray-200 hover:shadow-xl">
                <div className="w-full text-center font-bold text-lg mb-3 tracking-wide text-gray-800">
                  First step
                </div>
                <div className="w-full">
                  <MyMultipleSelector
                    options={eventOptions}
                    value={firstOrLastEvent}
                    onChange={e => { setFirstOrLastEvent(e); setSelectFirstOrLast("first"); refresh("first", e) }}
                    style={{ height: '150px', border: '1px dashed #ccc' }}
                    placeholder="Select step"
                    centerText={true}
                  />
                </div>
              </div>
              <div className="font-bold text-gray-400 text-xl select-none">
                or
              </div>
              {/* Last step dropdown */}
              <div className="flex flex-col items-center bg-white rounded-xl shadow-lg p-6 w-[420px] transition-all border border-gray-200 hover:shadow-xl">
                <div className="w-full text-center font-bold text-lg mb-3 tracking-wide text-gray-800">
                  Last step
                </div>
                <div className="w-full">
                  <MyMultipleSelector
                    options={eventOptions}
                    value={firstOrLastEvent}
                    onChange={e => { setFirstOrLastEvent(e); setSelectFirstOrLast("last"); refresh("last", e) }}
                    style={{ height: '150px', border: '1px dashed #ccc' }}
                    placeholder="Select step"
                    centerText={true}
                  />
                </div>
              </div>
            </div>
          )
        }
      </div>
      {openGeneralFilters && (
        <MyFilterBoard
          filters={filters}
          fetchingFilters={fetchingFilters}
          savedFilterValues_={savedFilterValues}
          onClose={onFilterBoardClose}

          tabs_={["General filters", "MKT filters", "User segment", "Event"]}
          tabFilterGroups_={
            [
              [
                { key: "dateDiff", label: "Date diff", icon: <FaCalendarAlt className="text-blue-400" /> },
                { key: "session", label: "Session", icon: <FaCalendarAlt className="text-blue-400" /> },
                { key: "experiment", type: "single", label: "Exp.", icon: <FaFilter className="text-blue-400" /> },
                { key: "variant", label: "Variant", icon: <FaFilter className="text-green-400" /> },
                { key: "version", label: "Version", icon: <FaFilter className="text-purple-400" /> },
                { key: "country", label: "Country", icon: <FaFilter className="text-yellow-400" /> }
              ],
              [
                { key: "channel", label: "Channel", icon: <FaFilter className="text-pink-400" /> },
                { key: "campaign", label: "Campaign", icon: <FaFilter className="text-indigo-400" /> },
                { key: "adgroup", label: "Adgroup", icon: <FaFilter className="text-teal-400" /> },
                { key: "creative", label: "Creative", icon: <FaFilter className="text-orange-400" /> }
              ],
              [
                { key: "includeSegment", label: "Include event", icon: <MdOutlineSegment className="text-blue-400" /> },
                { key: "excludeSegment", label: "Exclude event", icon: <MdOutlineSegment className="text-red-400" /> },
                { key: "segmentDateDiff", label: "Segment date diff", icon: <FaCalendarAlt className="text-gray-400" /> }
              ],
              [
                { key: "event", label: "Events", icon: <MdOutlineSegment className="text-gray-400" /> }
              ]
            ]
          }
        />
      )}
    </div>
  )
}

export default UserFlowFilterPanel