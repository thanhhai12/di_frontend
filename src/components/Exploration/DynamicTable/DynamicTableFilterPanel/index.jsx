import { Button } from "primereact/button"
import { Card } from "primereact/card"
import { Dropdown } from "primereact/dropdown"
import { MultiSelect } from "primereact/multiselect"
import MyMultipleSelector from "../../../Common/MyMultipleSelector"
import { useState, useMemo, useEffect, useCallback } from "react"
import { useSelector } from "react-redux"
import DTParamSelector from "./ParamSelector"
import { Dialog } from "primereact/dialog"
import MyFilterBoard from "../../../MyFilterBoard"
import { formatLocalDate } from "../../../../utils/datetime"

const groupByOptions = [
  { label: "first_date", value: "first_date", group: "User info" },
  { label: "event_date", value: "event_date", group: "User info" },
  { label: "app_version", value: "app_version", group: "User info" },
  { label: "platform", value: "platform", group: "User info" },
  { label: "install_source", value: "install_source", group: "User info" },
  { label: "country", value: "country", group: "User info" },
  { label: "date_diff", value: "date_diff", group: "User info" },
  { label: "session", value: "session", group: "User info" },
  { label: "ab_test", value: "ab_test", group: "User info" },
  { label: "variant", value: "variant", group: "User info" },
  // { label: "traffic_source_medium", value: "traffic_source_medium", group: "Traffic" },
  // { label: "traffic_source_name", value: "traffic_source_name", group: "Traffic" },
  // { label: "traffic_source_source", value: "traffic_source_source", group: "Traffic" },
  { label: "device_name", value: "device_name", group: "Device" },
  { label: "device_category", value: "device_category", group: "Device" },
  { label: "device_os_version", value: "device_os_version", group: "Device" },
  { label: "iw_channel_name", value: "iw_channel_name", group: "Marketing" },
  { label: "campaign_network", value: "campaign_network", group: "Marketing" },
  { label: "adgroup_network", value: "adgroup_network", group: "Marketing" },
  { label: "creative_network", value: "creative_network", group: "Marketing" },
  { label: "event_name", value: "event_name", group: "Firebase" },
]

const calculationOptions = [
  { label: "Conversion rate", value: "cvr" },
  { label: "Average rate", value: "avg_rate" },
  // { label: "Total Users", value: "total_users" },
  { label: "Ratio", value: "ratio" },
]

const numeratorOptions = [
  { label: "Number of event triggered", value: "event_count" },
  { label: "Number of user triggered event", value: "user_count" },
]

const noPivotOption = { label: "No pivot", value: "NO_PIVOT" }

function DynamicTableFilterPanel({ ticketDetail, onRefresh }) {
  const [additionalGroupByOptions, setAdditionalGroupByOptions] = useState([])
  const [selectedGroupBy, setSelectedGroupBy] = useState([])
  const [selectedCalculation, setSelectedCalculation] = useState("")
  const isRatioCalculation = selectedCalculation === "ratio"
  const [pivotOptions, setPivotOptions] = useState([noPivotOption])
  const [selectedPivot, setSelectedPivot] = useState("NO_PIVOT")
  const [selectedMetric, setSelectedMetric] = useState("")
  const [selectedParams, setSelectedParams] = useState("")
  const [openParamSelector, setOpenParamSelector] = useState(false)
  const [generalFilters, setGeneralFilters] = useState("")
  const [openGeneralFilters, setOpenGeneralFilters] = useState(false)

  const [selectedNumerator, setSelectedNumerator] = useState("event_count")
  const [selectedDenominator, setSelectedDenominator] = useState("user_count")
  const [selectedMetric2, setSelectedMetric2] = useState("")
  const [selectedParams2, setSelectedParams2] = useState("")

  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters

  useEffect(() => {
    const f = ticketDetail.filters || {}
    const groupBy = (f.group_by || "").split(",").filter(Boolean)
    setSelectedGroupBy(groupBy)
    setPivotOptions(groupBy.length ? groupBy.map(item => ({ label: item, value: item })) : [noPivotOption])

    if (f.calculation == "ecn_ecd") {
      setSelectedNumerator("event_count")
      setSelectedDenominator("event_count")
      setSelectedCalculation("ratio")
    } else if (f.calculation == "ucn_ecd") {
      setSelectedNumerator("user_count")
      setSelectedDenominator("event_count")
      setSelectedCalculation("ratio")
    } else if (f.calculation == "ecn_ucd") {
      setSelectedNumerator("event_count")
      setSelectedDenominator("user_count")
      setSelectedCalculation("ratio")
    } else if (f.calculation == "ucn_ecd") {
      setSelectedNumerator("user_count")
      setSelectedDenominator("event_count")
      setSelectedCalculation("ratio")
    } else {
      setSelectedCalculation(f.calculation || "")
    }
    // setSelectedPivot(f.pivot || "NO_PIVOT")
    setSelectedMetric(f.event || "")
    setSelectedParams(f.param || "")
    setSelectedMetric2(f.event2 || "")
    setSelectedParams2(f.param2 || "")
    setGeneralFilters(f.general_filter || "")
  }, [ticketDetail])

  const eventOptions = useMemo(() => {
    const customMetric = (filters.custom_metric || []).map(item => ({ label: item.metric_name, value: item.metric_id }))
    const defaultMetric = (filters.event_metric || []).map(item => ({ label: item.event_name, value: item.event_id }))
    return [...defaultMetric, ...customMetric]
  }, [filters])

  const groupByOptions2 = useMemo(() => {
    const seenKeys = new Set()
    const uniqueEventParams = (filters.event_params || []).filter(item => {
      if (seenKeys.has(item.event_params_key)) return false
      seenKeys.add(item.event_params_key)
      return true
    })
    const epOptions = uniqueEventParams.map(item => ({ label: `ep_${item.event_params_key}`, value: `ep_${item.event_params_key}`, group: "Event param" }))
    const upOptions = (filters.user_props || []).map(item => ({ label: `up_${item}`, value: `ep_${item}`, group: "User property" }))
    const additional = additionalGroupByOptions.map(item => ({ label: item, value: item, group: item.startsWith("ep_") ? "Event param" : item.startsWith("up_") ? "User property" : "" }))
    return [...groupByOptions, ...epOptions, ...upOptions, ...additional]
  }, [filters, additionalGroupByOptions])

  const onGroupByChange = useCallback(e => {
    if (e.length > 3) return
    setSelectedGroupBy(e)
    const addToOptions = [...additionalGroupByOptions]
    e.forEach(key => {
      if (!groupByOptions2.some(item => item.value === key) && !addToOptions.includes(key)) {
        addToOptions.push(key)
      }
    })
    if (addToOptions.length !== additionalGroupByOptions.length) setAdditionalGroupByOptions(addToOptions)
    setPivotOptions(e.length ? e.map(item => ({ label: item, value: item })) : [noPivotOption])
    setSelectedPivot("NO_PIVOT")
  }, [additionalGroupByOptions, groupByOptions2])

  const paramSelectorCallback = useCallback((data) => {
    if (openParamSelector === "numerator") {
      setSelectedMetric(data.event)
      setSelectedParams(data.event_param)
    } else if (openParamSelector === "denominator") {
      setSelectedMetric2(data.event)
      setSelectedParams2(data.event_param)
    }
    setOpenParamSelector(null)
  }, [openParamSelector])

  const refresh = () => {
    let finalCalculation = ""
    if (isRatioCalculation) {
      if (selectedNumerator == "event_count" && selectedDenominator == "event_count") {
        finalCalculation = "ecn_ecd"
      } else if (selectedNumerator == "user_count" && selectedDenominator == "user_count") {
        finalCalculation = "ucn_ecd"
      } else if (selectedNumerator == "event_count" && selectedDenominator == "user_count") {
        finalCalculation = "ecn_ucd"
      } else if (selectedNumerator == "user_count" && selectedDenominator == "event_count") {
        finalCalculation = "ucn_ecd"
      }
    } else {
      finalCalculation = selectedCalculation
    }
    onRefresh({
      general_filter: generalFilters,
      event: selectedMetric,
      param: selectedParams,
      event2: selectedMetric2,
      param2: selectedParams2,
      group_by: selectedGroupBy.join(","),
      calculation: finalCalculation,
    })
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
    }
  }, [generalFilters])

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
    }
  }, [])
  
  return (
    <div className="w-full mx-auto">
      <Card className="shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <i className="pi pi-filter-fill text-blue-500"></i>
            Filter Panel
          </h2>
        </div>


        <div className="rounded-lg w-[500px]">
          {/* Calculation Section */}
          <div className="space-y-2 flex items-center">
            <label className="flex text-sm font-medium text-gray-700 items-center gap-1">
              <i className="pi pi-calculator text-blue-500"></i>
              Calculation Method
            </label>
            <Dropdown
              options={calculationOptions}
              onChange={e => setSelectedCalculation(e.value)}
              value={selectedCalculation}
              placeholder="Select calculation..."
              className="w-full"
              valueTemplate={(option, props) => option ? (
                <div className="flex align-items-center">
                  <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    {option.label}
                  </div>
                </div>
              ) : <span>{props.placeholder}</span>}
            />
          </div>

          <div className="flex items-center my-8">
            <div className="space-y-2 w-[45%]">
              {isRatioCalculation ?
                <div className="relative">
                  <div className={`${!isRatioCalculation ? "absolute z-2 rounded inset-0 bg-gray-300/50" : ""}`}>
                  </div>
                  <MyMultipleSelector
                    options={numeratorOptions}
                    value={selectedNumerator}
                    onChange={e => { setSelectedNumerator(e) }}
                    showSearch={false}
                  />
                </div>
                : <div className="flex justify-center h-[45px] items-center">
                  {selectedCalculation == "cvr" ?
                    "Number of user triggered event" :
                    "Number of event triggered"}
                </div>
              }
              {isRatioCalculation ? <>
                <div className="border-t border-gray-800">
                </div>
                <div className="relative">
                  <div className={`${!isRatioCalculation ? "absolute z-2 rounded inset-0 bg-gray-300/50" : ""}`}>
                  </div>
                  <MyMultipleSelector
                    options={numeratorOptions}
                    value={selectedDenominator}
                    onChange={e => { setSelectedDenominator(e) }}
                    showSearch={false}
                  />
                </div>
              </> : <>
                <div className="border-t border-gray-800">
                </div>
                <div className="flex justify-center p-2">
                  Total users
                </div>
              </>}
            </div>
            <div className="text-xl mr-4 ml-4">
              =
            </div>

            {/* Metric & Params Section */}
            <div className="space-y-2 w-[45%]">
              <div
                className="overflow-hidden flex w-full bg-white border border-gray-300 rounded-lg shadow-sm flex items-center justify-between p-2 cursor-pointer min-h-[42px]"
                style={{ padding: "8px" }}
                onClick={() => setOpenParamSelector("numerator")}
              >
                {selectedMetric ?
                  <div className="whitespace-nowrap bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    {(() => {
                      const metricLabel = eventOptions.find(x => x.value === selectedMetric)?.label || ""
                      const paramCount = selectedParams.split(';').filter(Boolean).length
                      return `${metricLabel} ${paramCount > 0 ? `+ ${paramCount} params` : ""}`

                    })()}
                    <button
                      type="button"
                      onClick={e => { e.stopPropagation(); setSelectedMetric(""); setSelectedParams(""); setOpenParamSelector(null) }}
                      className="text-blue-300 hover:text-blue-700 text-[9px] leading-none p-0 h-3 w-3 flex items-center justify-center"
                      style={{ minWidth: 'unset', minHeight: 'unset' }}
                    >
                      ╳
                    </button>
                  </div>
                  : <div>Select...</div>
                }
              </div>
              {isRatioCalculation ? <>
                <div className="border-t border-gray-800">
                </div>
                <div className="relative">
                  <div className={`${!isRatioCalculation ? "absolute z-2 rounded inset-0 bg-gray-300/50" : ""}`}>
                  </div>
                  <div
                    className="overflow-hidden flex w-full bg-white border border-gray-300 rounded-lg shadow-sm flex items-center justify-between p-2 cursor-pointer min-h-[42px]"
                    style={{ padding: "8px" }}
                    onClick={() => setOpenParamSelector("denominator")}
                  >
                    {selectedMetric2 ?
                      <div className="whitespace-nowrap bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        {(() => {
                          const metricLabel = eventOptions.find(x => x.value === selectedMetric2)?.label || ""
                          const paramCount = selectedParams2.split(';').filter(Boolean).length
                          return `${metricLabel} ${paramCount > 0 ? `+ ${paramCount} params` : ""}`

                        })()}
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); setSelectedMetric2(""); setSelectedParams2(""); setOpenParamSelector(null) }}
                          className="text-blue-300 hover:text-blue-700 text-[9px] leading-none p-0 h-3 w-3 flex items-center justify-center"
                          style={{ minWidth: 'unset', minHeight: 'unset' }}
                        >
                          ╳
                        </button>
                      </div>
                      : <div>Select...</div>
                    }
                  </div>
                </div>
              </> : <>
                <div className="border-t border-gray-800">
                </div><div className="flex justify-center p-2">
                  Total users
                </div>
              </>
              }
            </div>
          </div>

        </div>

        {/* Group By Section */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
            <i className="pi pi-table text-blue-500"></i>
            Breakdown by<span className="text-red-500"></span> <span className="text-xs text-gray-500">(max 3)</span>
          </label>
          <MyMultipleSelector
            options={groupByOptions2}
            value={selectedGroupBy}
            onChange={onGroupByChange}
            isMultiple={true}
            groupBy="group"
            showMaxLabels={1}
            addEpAndUp={true}
            className="w-full"
          />
        </div>

        <div className="pt-4 border-t border-gray-100 mt-4">
        </div>

        <div className="flex gap-6 justify-end">
          <Button
            icon="pi pi-filter"
            label="More Filters"
            outlined
            className="hover:bg-gray-50"
            onClick={() => setOpenGeneralFilters(true)}
          />
          <Button
            label="Refresh"
            icon="pi pi-refresh"
            className="p-button-primary"
            onClick={refresh}
          />
        </div>

      </Card>

      {/* Dialogs */}
      <Dialog
        visible={openParamSelector}
        onHide={() => setOpenParamSelector(null)}
        dismissableMask
        header={
          <div className="flex items-center gap-2">
            <i className="pi pi-chart-line text-blue-500"></i>
            Configure Metrics & Parameters
          </div>
        }
      >
        <DTParamSelector
          selectedMetric={openParamSelector === "numerator" ? selectedMetric : selectedMetric2}
          selectedParams={openParamSelector === "numerator" ? selectedParams : selectedParams2}
          projectId={ticketDetail?.project?.id}
          callbackUpdate={paramSelectorCallback}
        />
      </Dialog>

      {openGeneralFilters && (
        <MyFilterBoard
          filters={filters}
          fetchingFilters={fetchingFilters}
          savedFilterValues_={savedFilterValues}
          onClose={onFilterBoardClose}
        />
      )}
    </div>
  )
}

export default DynamicTableFilterPanel