import { Button } from "primereact/button"
import { Card } from "primereact/card"
import { Dropdown } from "primereact/dropdown"
import { MultiSelect } from "primereact/multiselect"
import MyMultipleSelector from "../../../Common/MyMultipleSelector"
import { useState, useMemo, useEffect } from "react"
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
  { label: "traffic_source_medium", value: "traffic_source_medium", group: "Traffic" },
  { label: "traffic_source_name", value: "traffic_source_name", group: "Traffic" },
  { label: "traffic_source_source", value: "traffic_source_source", group: "Traffic" },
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
  { label: "event_count", value: "event_count" },
  { label: "user_count", value: "user_count" },
  { label: "total_user_count", value: "total_user_count" },
]

const noPivotOption = { label: "No pivot", value: "NO_PIVOT" }

function DynamicTableFilterPanel({ ticketDetail, onRefresh }) {
  const [additionalGroupByOptions, setAdditionalGroupByOptions] = useState([])
  const [selectedGroupBy, setSelectedGroupBy] = useState([])
  const [selectedCalculation, setSelectedCalculation] = useState("")
  const [pivotOptions, setPivotOptions] = useState([noPivotOption])
  const [selectedPivot, setSelectedPivot] = useState("NO_PIVOT")
  const [selectedMetric, setSelectedMetric] = useState("")
  const [selectedParams, setSelectedParams] = useState("")
  const [openParamSelector, setOpenParamSelector] = useState(false)
  const [generalFilters, setGeneralFilters] = useState("")
  const [openGeneralFilters, setOpenGeneralFilters] = useState(false)

  const filters = useSelector((state) => state.filter.filters) || {}
  const fetchingFilters = !filters

  useEffect(() => {
    const filters = ticketDetail.filters || {}
    const groupBy = (filters.group_by || "").split(",").filter(x => x != "")
    setSelectedGroupBy(groupBy)
    setPivotOptions(
      [
        // noPivotOption,
        ...groupBy.map(item => ({ label: item, value: item }))
      ]
    )
    setSelectedCalculation(filters.calculation)
    setSelectedPivot(filters.pivot)
    setSelectedMetric(filters.event)
    setSelectedParams(filters.param)
    setGeneralFilters(filters.general_filter)
  }, [ticketDetail]);

  const eventOptions = useMemo(() => {
    const customMetric = (filters.custom_metric || []).map(item => (
      { label: item.metric_name, value: item.metric_id }
    ))
    const defaultMetric = (filters.event_metric || []).map(item => (
      { label: item.event_name, value: item.event_id }
    ))
    return defaultMetric.concat(customMetric)
  }, [filters]);

  const groupByOptions2 = useMemo(() => {
    const seenKeys = new Set();
    const uniqueEventParams = (filters.event_params || []).filter(item => {
      const isDuplicate = seenKeys.has(item.event_params_key);
      seenKeys.add(item.event_params_key);
      return !isDuplicate;
    });
    const epOptions = uniqueEventParams.map(item => (
      { label: "ep_" + item.event_params_key, value: "ep_" + item.event_params_key, group: "Event param" }
    ))
    const upOptions = (filters.user_props || []).map(item => (
      { label: "up_" + item, value: "ep_" + item, group: "User property" }
    ))
    const additional = additionalGroupByOptions.map(item => (
      { label: item, value: item, group: item.startsWith("ep_") ? "Event param" : item.startsWith("up_") ? "User property" : "" }
    ))
    return groupByOptions.concat(epOptions).concat(upOptions).concat(additional)
  }, [filters, additionalGroupByOptions]);

  const onGroupByChange = e => {
    if (e.length <= 3) {
      setSelectedGroupBy(e)
      const addToOptions = [...additionalGroupByOptions]
      for (const key of e) {
        if (groupByOptions2.filter(item => item.value == key).length == 0) {
          if (!addToOptions.includes(key)) {
            addToOptions.push(key)
          }
        }
      }
      if (addToOptions.length != additionalGroupByOptions.length) {
        setAdditionalGroupByOptions([...addToOptions])
      }
      setPivotOptions(
        [
          // noPivotOption,
          ...e.map(item => ({ label: item, value: item }))
        ]
      )
      setSelectedPivot("NO_PIVOT")
    }
  }

  const paramSelectorCallback = (data) => {
    setSelectedMetric(data.event)
    setSelectedParams(data.event_param)
    setOpenParamSelector(false)
  }

  const refresh = () => {
    onRefresh({
      general_filter: generalFilters,
      event: selectedMetric,
      param: selectedParams,
      group_by: selectedGroupBy.join(","),
      calculation: selectedCalculation,
      pivot: selectedPivot
    })
  }

  const savedFilterValues = useMemo(() => {
    const current = JSON.parse(generalFilters || "{}")
    const dataFormatted = {
      startDate: current?.start_date ? new Date(current.start_date) : null,
      endDate: current?.end_date ? new Date(current.end_date) : null,
      dateDiff: (current?.date_diff || "").split(",").filter(x => x != ""),
      session: (current?.session || "").split(",").filter(x => x != ""),

      experiment: current?.ab_test || null,
      variant: (current?.variant || "").split(",").filter(x => x != ""),
      version: (current?.version || "").split(",").filter(x => x != ""),
      country: (current?.country || "").split(",").filter(x => x != ""),

      channel: (current?.channel || "").split(",").filter(x => x != ""),
      campaign: (current?.campaign || "").split(",").filter(x => x != ""),
      adgroup: (current?.adgroup || "").split(",").filter(x => x != ""),
      creative: (current?.creative || "").split(",").filter(x => x != ""),

      includeSegment: (current?.include_segment || "").split(",").filter(x => x != ""),
      excludeSegment: (current?.exclude_segment || "").split(",").filter(x => x != ""),
      segmentDateDiff: current?.segment_date_diff,
    }
    return dataFormatted
  }, [generalFilters])

  const onFilterBoardClose = (data) => {
    setOpenGeneralFilters(false)
    if (data.status == "OK") {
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
  }


  return (
    <div className="w-full mx-auto">
      <Card className="shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <i className="pi pi-filter-fill text-blue-500"></i>
            Filter Panel
          </h2>
          <div className="flex gap-6">
            <Button
              icon="pi pi-filter"
              label="More Filters"
              outlined
              className="hover:bg-gray-50"
              onClick={() => { setOpenGeneralFilters(true) }}
            />
            <Button
              label="Refresh"
              icon="pi pi-refresh"
              className="p-button-primary"
              onClick={refresh}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
        </div>

        <div className="h-[70px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Metric & Params Section */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
              <i className="pi pi-chart-line text-blue-500"></i>
              Metric <span className="text-red-500">*</span>
            </label>
            <div
              className="p-inputtext flex"
              style={{ padding: "8px" }}
              onClick={() => setOpenParamSelector(true)}
            >
              {selectedMetric ?
                <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  {selectedMetric ? `${(eventOptions.filter(x => x.value == selectedMetric)[0] || {}).label
                    } + ${selectedParams.split(';').filter(x => x).length} params` : "Select Metrics"}
                  <button
                    type="button"
                    onClick={(e) => { setSelectedMetric(""); setSelectedParams(""); setOpenParamSelector(false) }}
                    className="text-blue-300 hover:text-blue-700 text-[9px] leading-none p-0 h-3 w-3 flex items-center justify-center"
                    style={{ minWidth: 'unset', minHeight: 'unset' }}
                  >
                    ╳
                  </button>
                </div>
                : <div>Select...</div>
              }
            </div>
            {/* <Button
              icon="pi pi-sliders-h"
              label={selectedMetric ? `${(eventOptions.filter(x => x.value == selectedMetric)[0] || {}).label
                } + ${selectedParams.split(';').filter(x => x).length} params` : "Select Metrics"}
              outlined
              className="w-full justify-between"
              onClick={() => setOpenParamSelector(true)}
            // severity={selectedMetric ? "info" : "secondary"}
            /> */}
          </div>

          {/* Calculation Section */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
              <i className="pi pi-calculator text-blue-500"></i>
              Calculation Type
            </label>
            <Dropdown
              options={calculationOptions}
              onChange={e => setSelectedCalculation(e.value)}
              value={selectedCalculation}
              placeholder="Select calculation..."
              className="w-full"
              valueTemplate={(option, props) => {
                if (option) {
                  return (
                    <div className="flex align-items-center">
                      <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        {option.label}
                      </div>
                    </div>
                  );
                }
                return <span>{props.placeholder}</span>;
              }}
            />
          </div>
          {/* Group By Section */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
              <i className="pi pi-table text-blue-500"></i>
              Group by <span className="text-red-500">*</span> <span className="text-xs text-gray-500">(max 3)</span>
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



          {/* Pivot Section */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
              <i className="pi pi-sort-alt text-blue-500"></i>
              Pivot View
            </label>
            {
              selectedPivot == "NO_PIVOT" ?
                <Button
                  label="Add pivot"
                  icon="pi pi-plus"
                  outlined
                  onClick={() => setSelectedPivot(pivotOptions[0].value)}
                /> :
                <div className="flex">
                  <Dropdown
                    options={pivotOptions}
                    onChange={e => setSelectedPivot(e.value)}
                    value={selectedPivot}
                    placeholder="Select pivot..."
                    className="w-full"
                    valueTemplate={(option, props) => {
                      if (option) {
                        return (
                          <div className="flex align-items-center">
                            <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                              {option.label}
                            </div>
                          </div>
                        );
                      }
                      return <span>{props.placeholder}</span>;
                    }}
                  />
                  <Button
                    label=""
                    icon="pi pi-trash"
                    className="p-button-text p-button-danger p-button-sm"
                    onClick={() => setSelectedPivot("NO_PIVOT")}
                  />
                </div>
            }
          </div>
        </div>

      </Card>

      {/* Dialogs */}
      <Dialog
        visible={openParamSelector}
        onHide={() => setOpenParamSelector(false)}
        dismissableMask
        header={
          <div className="flex items-center gap-2">
            <i className="pi pi-chart-line text-blue-500"></i>
            Configure Metrics & Parameters
          </div>
        }
      // className="max-w-2xl"
      >
        <DTParamSelector
          selectedMetric={selectedMetric}
          selectedParams={selectedParams}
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