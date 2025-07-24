import { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import MyFilterBoard from "../../MyFilterBoard";

const formatLocalDate = (date) => {
  const d = new Date(date);
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
};

function UserPathSelector({ isSecondary, saveFilterKey, filters, fetchingFilters, filterPanelLoadCount }) {
  const [openFilterBoard, setOpenFilterBoard] = useState(false)
  const savedFilterValues = JSON.parse(localStorage.getItem(saveFilterKey.filterValue))
  useEffect(() => {
    if (!savedFilterValues) {
      const getDefaultDates = () => {
        const end = new Date();
        end.setDate(end.getDate() - 1); // yesterday
        const start = new Date(end);
        start.setDate(start.getDate() - 6); // 7 days before yesterday
        return { startDate: start, endDate: end };
      };
      const init = getDefaultDates();
      localStorage.setItem(saveFilterKey.filterValue, JSON.stringify(init))
    }
    setOpenFilterBoard(false)
  }, [filterPanelLoadCount]);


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
    <div className={`h-full flex items-start ${openFilterBoard ? "absolute w-[45%] z-23" : "z-22"} `}>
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
              onClose={() => setOpenFilterBoard(false)}
              localKey={saveFilterKey}
              filters={filters}
              fetchingFilters={fetchingFilters}
              fullscreen={false}
              showDatePicker={"vertical"}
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
export default UserPathSelector