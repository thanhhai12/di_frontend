import { useState, useEffect, useMemo, useLayoutEffect, useRef } from "react";
import { Button } from "primereact/button";
import MyFilterBoard from "@/components/MyFilterBoard";
import { formatLocalDate } from "@/utils/datetime";

/** Hiển thị children (chip) tối đa 2 dòng, phần dư -> +N */
function ClampTwoRows({ items, className = "" }) {
  const boxRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) {
      setVisibleCount(items.length);
      return;
    }
    const children = Array.from(box.children);
    if (children.length === 0) {
      setVisibleCount(0);
      return;
    }

    const rowTops = [];
    let count = 0;

    for (const el of children) {
      const top = el.offsetTop;
      if (rowTops.length === 0 || Math.abs(top - rowTops[rowTops.length - 1]) > 2) {
        rowTops.push(top);
      }
      if (rowTops.length <= 2) count++;
      else break;
    }
    setVisibleCount(count);
  }, [items.length]);

  const total = items.length;
  const shown = visibleCount ?? total;
  const hidden = Math.max(0, total - shown);

  return (
    <div
      ref={boxRef}
      className={`flex flex-wrap gap-2 min-h-[87px] max-h-[87px] overflow-hidden rounded-lg ${className}`}
    >
      {items.slice(0, shown)}
      {hidden > 0 && (
        <div className="inline-flex h-7 items-center px-2 rounded-full border border-gray-200 bg-blue-50 text-[12px] text-blue-700">
          +{hidden}
        </div>
      )}
    </div>
  );
}

function SingleFilterSelector({
  ticketDetail,
  ticketNewData,
  filterkey,
  isSecondary,
  callbackUpdate,
  filters,
  fetchingFilters,
  keyDateFilterType = "activity",
  showUserValidations = false,
}) {
  const [openFilterBoard, setOpenFilterBoard] = useState(false);

  const savedFilterValues = useMemo(() => {
    const current = JSON.parse(
      ticketNewData[filterkey] || ticketDetail[filterkey] || "{}"
    );
    const dataFormatted = {
      // Key Date Range filters
      startDate: current?.start_date ? new Date(current.start_date) : null,
      endDate: current?.end_date ? new Date(current.end_date) : null,

      dateDiff: (current?.date_diff || "").split(",").filter((x) => x != ""),
      session: (current?.session || "").split(",").filter((x) => x != ""),

      experiment: current?.ab_test || null,
      variant: (current?.variant || "").split(",").filter((x) => x != ""),
      version: (current?.version || "").split(",").filter((x) => x != ""),
      country: (current?.country || "").split(",").filter((x) => x != ""),

      channel: (current?.channel || "").split(",").filter((x) => x != ""),
      campaign: (current?.campaign || "").split(",").filter((x) => x != ""),
      adgroup: (current?.adgroup || "").split(",").filter((x) => x != ""),
      creative: (current?.creative || "").split(",").filter((x) => x != ""),

      includeSegment: (current?.include_segment || "")
        .split(",")
        .filter((x) => x != ""),
      excludeSegment: (current?.exclude_segment || "")
        .split(",")
        .filter((x) => x != ""),
      segmentDateDiff: current?.segment_date_diff,

      optStartDate: current?.opt_start_date
        ? new Date(current.opt_start_date)
        : null,
      optEndDate: current?.opt_end_date ? new Date(current.opt_end_date) : null,

      // Add user validation filters
      excludeInvalidUsers: (current?.valid_users || "")
        .split(",")
        .filter((x) => x != ""),
    };
    return dataFormatted;
  }, [ticketDetail, ticketNewData]);

  const onFilterBoardClose = (data) => {
    setOpenFilterBoard(false);
    if (data.status == "OK") {
      const saved = data.data;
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

        // optional date range
        opt_start_date: saved?.optStartDate
          ? formatLocalDate(saved.optStartDate)
          : null,
        opt_end_date: saved?.optEndDate
          ? formatLocalDate(saved.optEndDate)
          : null,

        // user validations
        valid_users: (saved?.excludeInvalidUsers || []).join(","),
      };
      callbackUpdate({ [filterkey]: JSON.stringify(dataFormatted) });
    }
  };

  const getOptionsLabelValue = (key) => {
    let options = [];
    if (["includeSegment", "excludeSegment", "event"].includes(key)) {
      const events = (filters.event_metric || []).map((item) => ({
        value: item.event_id,
        label: item.event_name,
      }));
      const custom_events = (filters.custom_metric || []).map((item) => ({
        value: item.metric_id,
        label: item.metric_name,
      }));
      options = events.concat(custom_events);
    } else if (key == "customEvent") {
      options = (filters.custom_metric || []).map((item) => ({
        value: item.metric_id,
        label: item.metric_name,
      }));
    } else if (["dateDiff", "session"].includes(key)) {
      options = [...Array(30)].map((item, idx) => ({
        value: String(idx),
        label: String(idx),
      }));
    } else if (key == "segmentDateDiff") options = [];
    else if (key === "excludeInvalidUsers") {
      options = [
        { value: "user_contain_first_open", label: "Users without first_open event" },
        { value: "user_multi_ab_experiment", label: "Multiple AB Experiments" },
        { value: "user_multi_variant", label: "Multiple Variants" },
        { value: "user_success_config", label: "Users without Successful Config Load" },
        { value: "non_multi_user_id", label: "Multi User ID" },
        { value: "valid_country_user", label: "Invalid Country Users" },
      ];
    } else {
      options = (filters[key] || []).map((item) => ({
        value: item,
        label: item,
      }));
    }
    return options;
  };

  return (
    <div
      className={`h-full flex items-start ${
        openFilterBoard ? "absolute w-[47%] z-23" : "z-22"
      } `}
    >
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
                <i className="pi pi-filter text-blue-500"></i>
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
            />
          </div>
        </div>

        {openFilterBoard ? (
          <>
            <div
              className="fixed inset-0"
              onClick={() => setOpenFilterBoard(false)}
            ></div>
            <MyFilterBoard
              filters={filters}
              fetchingFilters={fetchingFilters}
              fullscreen={false}
              showDatePicker={"vertical"}
              savedFilterValues_={savedFilterValues}
              onClose={onFilterBoardClose}
              keyDateFilterType={keyDateFilterType}
              showUserValidations={showUserValidations}
            />
          </>
        ) : (
          (() => {
            // --- Build toàn bộ chip vào mảng items ---
            const items = [];

            const hasKeyDateRange =
              savedFilterValues.startDate && savedFilterValues.endDate;

            const hasOptionalDateRange =
              savedFilterValues.optStartDate &&
              savedFilterValues.optEndDate &&
              savedFilterValues.optStartDate.getTime() > 0 &&
              savedFilterValues.optEndDate.getTime() > 0;

            const shouldShowOptionalDateRange = hasOptionalDateRange;

            if (hasKeyDateRange) {
              items.push(
                <div
                  key="key_date_range"
                  className="group inline-flex h-7 items-center gap-1.5
                             bg-gradient-to-r from-blue-50 to-blue-100
                             px-2 rounded-full border border-blue-200 shadow-sm"
                >
                  <i className="pi pi-calendar text-blue-500 text-xs"></i>
                  <span className="font-semibold text-blue-700 dark:text-blue-200 text-[12px]">
                    {keyDateFilterType === "install" ? "Install Date" : "Activity Date"}
                  </span>
                  <span className="text-gray-700 dark:text-gray-200 font-medium text-[12px]">
                    {formatLocalDate(savedFilterValues.startDate)}
                    <span className="mx-1 text-gray-400">→</span>
                    {formatLocalDate(savedFilterValues.endDate)}
                  </span>
                </div>
              );
            }

            if (shouldShowOptionalDateRange) {
              items.push(
                <div
                  key="opt_date_range"
                  className="group inline-flex h-7 items-center gap-1.5
                             bg-gradient-to-r from-purple-50 to-purple-100
                             px-2 rounded-full border border-purple-200 shadow-sm"
                >
                  <i className="pi pi-calendar text-purple-500 text-xs"></i>
                  <span className="font-semibold text-purple-700 dark:text-purple-200 text-[12px]">
                    {keyDateFilterType === "activity" ? "Install Date" : "Activity Date"}
                  </span>
                  <span className="text-gray-700 dark:text-gray-200 font-medium text-[12px]">
                    {formatLocalDate(savedFilterValues.optStartDate)}
                    <span className="mx-1 text-gray-400">→</span>
                    {formatLocalDate(savedFilterValues.optEndDate)}
                  </span>
                </div>
              );
            }

            const entries = Object.entries(savedFilterValues).filter(
              ([key, value]) => {
                if (key === "endDate") return false; // handled with startDate
                if (Array.isArray(value)) return value.length > 0;
                return value !== undefined && value !== null && value !== "";
              }
            );

            entries.forEach(([key, value]) => {
              if (["startDate", "endDate", "optStartDate", "optEndDate"].includes(key))
                return;

              const iconMap = {
                country: "pi pi-globe",
                platform: "pi pi-desktop",
                os: "pi pi-tablet",
                version: "pi pi-cog",
                gender: "pi pi-user",
                age: "pi pi-calendar",
                excludeInvalidUsers: "pi pi-user-check",
                experiment: "pi pi-play",
                variant: "pi pi-code",
              };
              const icon = iconMap[key] || "pi pi-filter";

              let displayVal = value;
              if (Array.isArray(value)) {
                displayVal = getOptionsLabelValue(key)
                  .filter((x) => value.includes(x.value))
                  .map((item) => item.label);
              }

              items.push(
                <div
                  key={key}
                  className="group inline-flex h-7 items-center gap-1.5
                             bg-white dark:bg-gray-800
                             px-2 rounded-full border border-gray-200 dark:border-gray-700
                             shadow-sm cursor-pointer"
                  tabIndex={0}
                  title={`${key.replace(/_/g, " ")}: ${
                    Array.isArray(displayVal) ? displayVal.join(", ") : displayVal
                  }`}
                >
                  <i className={`${icon} text-gray-400 group-hover:text-blue-500 text-xs`}></i>
                  <span className="capitalize text-gray-600 dark:text-gray-300 font-medium text-[12px]">
                    {key.replace(/_/g, " ")}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100 truncate max-w-[120px] group-hover:text-blue-700 text-[12px]">
                    {Array.isArray(displayVal)
                      ? displayVal.length > 2
                        ? displayVal.slice(0, 2).join(", ") + ` +${displayVal.length - 2}`
                        : displayVal.join(", ")
                      : displayVal}
                  </span>
                </div>
              );
            });

            // Không có chip nào -> vẫn giữ chiều cao cố định, hiển thị placeholder
            if (
              items.length === 0 &&
              !hasKeyDateRange &&
              !shouldShowOptionalDateRange
            ) {
              return (
                <div className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-xs min-h-[87px] max-h-[87px] flex items-center">
                  <span className="text-gray-400 italic">No filters applied</span>
                </div>
              );
            }

            // Có chip -> clamp 2 dòng, phần dư +N
            return (
              <ClampTwoRows
                items={items}
                className="p-2 bg-gray-50 dark:bg-gray-700/50 text-xs"
              />
            );
          })()
        )}
      </div>
    </div>
  );
}
export default SingleFilterSelector;
