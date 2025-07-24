import { useState, useEffect, useMemo } from 'react';
import { Button } from 'primereact/button';
import MyFilterBoard from "../../../MyFilterBoard";
import { getDefaultDateRange, formatLocalDate } from '../../../../utils/datetime'


function FunnelTopFilterBoard({ ticketDetail, ticketNewData, filterkey, isSecondary, callbackUpdate, saveFilterKey, filters, fetchingFilters, filterPanelLoadCount }) {
  const [openFilterBoard, setOpenFilterBoard] = useState(false)
  const savedFilterValues = useMemo(() => {
    const current = JSON.parse(ticketNewData[filterkey] || ticketDetail[filterkey] || "{}")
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
  }, [ticketDetail, ticketNewData])

  const onFilterBoardClose = (data) => {
    setOpenFilterBoard(false)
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
      callbackUpdate({ [filterkey]: JSON.stringify(dataFormatted) })
    }
  }


  const getOptionsLabelValue = (key) => {
    let options = []
    if (["includeSegment", "excludeSegment", "event"].includes(key)) {
      const events = (filters?.event_metric || [])
        .map(item => ({ value: item.event_id, label: item.event_name }));
      const custom_events = (filters?.custom_metric || [])
        .map(item => ({ value: item.metric_id, label: item.metric_name }));
      options = custom_events.concat(events)
    } else if (key == "customEvent") {
      options = (filters?.custom_metric || [])
        .map(item => ({ value: item.metric_id, label: item.metric_name }));
    } else if (["dateDiff", "session"].includes(key)) {
      options = [...Array(30)]
        .map((item, idx) => ({ value: String(idx), label: String(idx) }))
    } else if (key == "segmentDateDiff") options = [];
    else {
      options = (filters[key] || [])
        .map((item) => ({ value: item, label: item }));
    }
    return options
  }

  return (
    <div className={`h-full flex items-start ${openFilterBoard ? "absolute w-[47%] z-23" : "z-22"} `}>
      <div
        className="bg-white hover:bg-gray-50 transition-colors duration-200
        shadow-sm hover:shadow-md rounded-xl p-4
        border border-gray-200 dark:border-gray-700 dark:bg-gray-800
        flex flex-col gap-2 w-full min-h-[120px]"
        style={{ minWidth: 0, position: "relative", overflow: "visible" }}
      >
        <div className="flex items-center justify-between h-[40px]">
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200">
            {isSecondary ? (
              <span className="flex items-center gap-2">
                <i className="pi pi-chart-line text-purple-500"></i>
                Comparative's filters
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <i className="pi pi-chart-bar text-blue-500"></i>
                Primary's filters
              </span>
            )}
          </h3>
          <div className="flex items-center gap-2">
            <Button
              icon="pi pi-pencil"
              className="p-button-rounded p-button-text p-2"
              tooltip="Edit Filters"
              tooltipOptions={{ position: "left" }}
              onClick={() => setOpenFilterBoard(true)}
              aria-label="Edit Filters"
            />
            {/* Close button removed as per instructions */}
          </div>
        </div>

        {openFilterBoard ? (
          <>
            <div className='fixed inset-0'
              onClick={() => setOpenFilterBoard(false)}
            ></div>
            <MyFilterBoard
              filters={filters}
              fetchingFilters={fetchingFilters}
              fullscreen={false}
              showDatePicker={"vertical"}

              savedFilterValues_={savedFilterValues}
              onClose={onFilterBoardClose}
            />
          </>
        ) : (
          <div className="flex flex-wrap gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-xs min-h-[44px]">
            {(() => {
              if (!savedFilterValues) {
                return (
                  <span className="text-gray-400 italic">No filters applied</span>
                );
              }

              // Prepare entries, group start_date and end_date
              const entries = Object.entries(savedFilterValues)
                .filter(([key, value]) => {
                  if (key === "end_date") return false; // handled with start_date
                  if (Array.isArray(value)) return value.length > 0;
                  return value !== undefined && value !== null && value !== "";
                });

              // If both start_date and end_date exist, group them
              const hasDateRange = savedFilterValues.startDate && savedFilterValues.endDate;
              return (
                <>
                  {hasDateRange && (
                    <div
                      key="date_range"
                      className="group flex items-center gap-2 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-700 shadow-sm hover:shadow-md transition-all"
                    >
                      <i className="pi pi-calendar text-blue-500"></i>
                      <span className="font-semibold text-blue-700 dark:text-blue-200">Date</span>
                      <span className="text-gray-700 dark:text-gray-200 font-medium">
                        {formatLocalDate(savedFilterValues.startDate)}
                        <span className="mx-1 text-gray-400">→</span>
                        {formatLocalDate(savedFilterValues.endDate)}
                      </span>
                    </div>
                  )}
                  {entries.map(([key, value]) => {
                    if (key == "startDate" || key == "endDate") return null;
                    // Icon mapping for some common filters
                    const iconMap = {
                      country: "pi pi-globe",
                      platform: "pi pi-desktop",
                      os: "pi pi-tablet",
                      version: "pi pi-cog",
                      gender: "pi pi-user",
                      age: "pi pi-calendar",
                    };
                    const icon = iconMap[key] || "pi pi-filter";

                    // display label instead of value
                    if (Array.isArray(value)) {
                      value = getOptionsLabelValue(key).filter(x => value.includes(x.value))
                        .map(item => item.label);
                    }

                    return (
                      <div
                        key={key}
                        className="group flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-1 rounded-full border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all cursor-pointer"
                        tabIndex={0}
                        title={`${key.replace(/_/g, " ")}: ${Array.isArray(value) ? value.join(", ") : value}`}
                      >
                        <i className={`${icon} text-gray-400 group-hover:text-blue-500`}></i>
                        <span className="capitalize text-gray-600 dark:text-gray-300 font-medium">
                          {key.replace(/_/g, " ")}
                        </span>
                        <span className="font-semibold text-gray-900 dark:text-gray-100 truncate max-w-[120px] group-hover:text-blue-700">
                          {Array.isArray(value)
                            ? value.length > 2
                              ? value.slice(0, 2).join(", ") + ` +${value.length - 2}`
                              : value.join(", ")
                            : value}
                        </span>
                      </div>
                    );
                  })}
                  {entries.length === 0 && !hasDateRange && (
                    <span className="text-gray-400 italic">No filters applied</span>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
export default FunnelTopFilterBoard