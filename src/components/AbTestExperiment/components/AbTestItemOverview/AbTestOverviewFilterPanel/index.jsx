import MyDateRangePicker from "../../../../AbTestTicket/AbTestNewTicket/MyDateRangePicker";
import { useState, useEffect } from "react";
import { Button } from "primereact/button";
import { useNavigate } from "react-router-dom";

/**
 * @typedef {Object} LocalKey
 * @property {string} filterValue - Key for filter values in localStorage
 * @property {string} filterId - Key for filter ID in localStorage
 */

/**
 * @typedef {Object} AbTestOverviewFilterPanelProps
 * @property {Function} onClose - Function called when panel is closed
 * @property {boolean} filtersLoaded - Whether filters have been loaded
 * @property {LocalKey} localKey - Keys for localStorage
 * @property {number} appliedAdvancedFilterCount - Number of applied advanced filters
 */

// Default: 7 ngày gần nhất, không tính hôm nay
function getDefaultDateRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(end.getDate() - 1); // hôm qua
  const start = new Date(end);
  start.setDate(start.getDate() - 6); // 7 ngày trước (bao gồm end)
  return { start, end };
}

// Helper function to safely parse date from localStorage
function parseDateFromStorage(dateValue) {
  if (!dateValue) return null;

  try {
    // If it's already a Date object, return it
    if (dateValue instanceof Date) {
      return dateValue;
    }

    // If it's a string, try to parse it
    if (typeof dateValue === "string") {
      const parsed = new Date(dateValue);
      // Check if the date is valid
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }

    // If it's an object with date properties, try to reconstruct
    if (typeof dateValue === "object" && dateValue !== null) {
      if (dateValue.$date) {
        return new Date(dateValue.$date);
      }
      // Try to create date from common date properties
      const date = new Date(dateValue);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }

    return null;
  } catch (error) {
    console.error("Error parsing date from storage:", error);
    return null;
  }
}

// Helper function to safely store date in localStorage
function serializeDateForStorage(date) {
  if (!date) return null;

  try {
    // Store as ISO string for reliable serialization
    return date.toISOString();
  } catch (error) {
    console.error("Error serializing date for storage:", error);
    return null;
  }
}

/**
 * AbTestOverviewFilterPanel component for filtering A/B test overview data
 * @param {AbTestOverviewFilterPanelProps} props - Component props
 * @returns {JSX.Element} AbTestOverviewFilterPanel component
 */
function AbTestOverviewFilterPanel({ onClose, filtersLoaded, localKey, appliedAdvancedFilterCount }) {
  const navigate = useNavigate();
  const savedFilterValues = JSON.parse(localStorage.getItem(localKey.filterValue) || "{}");

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  useEffect(() => {
    const defaultRange = getDefaultDateRange();

    // Safely parse dates from localStorage
    const savedStartDate = parseDateFromStorage(savedFilterValues?.startDate);
    const savedEndDate = parseDateFromStorage(savedFilterValues?.endDate);

    console.log("FilterPanel [DATE] debugging:", {
      savedFilterValues,
      savedStartDate,
      savedEndDate,
      defaultRange,
      startDate: savedStartDate || defaultRange.start,
      endDate: savedEndDate || defaultRange.end,
    });

    setStartDate(savedStartDate || defaultRange.start);
    setEndDate(savedEndDate || defaultRange.end);
  }, [filtersLoaded]);

  const filterData = () => {
    const ticket = {
      ...savedFilterValues,
      startDate: serializeDateForStorage(startDate),
      endDate: serializeDateForStorage(endDate),
    };

    let change = false;
    Object.entries(ticket).forEach(([key, value]) => {
      if (savedFilterValues && JSON.stringify(savedFilterValues[key]) != JSON.stringify(value)) {
        change = true;
      }
    });

    if (!change && savedFilterValues) {
      return {
        ticket: ticket,
        validate: true,
        message: "CANCEL",
      };
    }
    return {
      ticket: ticket,
      validate: true,
      message: "OK",
    };
  };

  const onRefresh = (e) => {
    const data = filterData();
    if (!data.validate) {
      return;
    }
    
    console.log("AbTestOverviewFilterPanel - onRefresh called");
    console.log("Filter data to save:", data.ticket);
    console.log("Current savedFilterValues:", savedFilterValues);
    
    // Always update localStorage and trigger refresh, even if no changes
    localStorage.setItem(localKey.filterValue, JSON.stringify(data.ticket));
    const timestamp = JSON.stringify(Date.now());
    localStorage.setItem(localKey.filterId, timestamp);
    
    console.log("Updated localStorage with:", {
      filterValue: data.ticket,
      filterId: timestamp
    });
    
    // Only update the filter values in URL, not the filterId
    // filterId is only for localStorage state management, not needed in URL
    const params = new URLSearchParams(window.location.search);
    params.set(localKey.filterValue, JSON.stringify(data.ticket));
    // Remove filterId from URL since it's not needed for API calls
    params.delete(localKey.filterId);
    
    console.log("Updated URL parameters:", {
      newUrl: `${window.location.pathname}?${params.toString()}`,
      filterValueInUrl: params.get(localKey.filterValue),
      filterIdInUrl: params.get(localKey.filterId)
    });
    
    navigate(`${window.location.pathname}?${params.toString()}`);
    onClose({ status: "PANEL_REFRESH" });
  };

  return (
    <div className="col-span-12 xl:col-span-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-indigo-100 dark:border-gray-700 p-4 h-full">
        <div className="mb-3">
          <h4 className="text-sm font-bold text-gray-700 dark:text-gray-200">Filter Panel</h4>
        </div>

        {/* Row 1: Date Range */}
        <div className="grid grid-cols-1 gap-3 mb-3">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2 gap-3">
            {/* Date Range */}
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="min-w-0 flex-1">
                <div className="text-xs text-gray-500 dark:text-gray-400 font-semibold mb-1">Date Range</div>
                <div className="min-w-0">
                  <MyDateRangePicker
                    startDate={startDate}
                    endDate={endDate}
                    onStartDateChange={setStartDate}
                    onEndDateChange={setEndDate}
                    className="text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: More Filters */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Button
              icon="pi pi-filter"
              label="More filters"
              outlined
              className="flex items-center"
              onClick={() => onClose({ status: "MORE_FILTERS" })}
            />
            {appliedAdvancedFilterCount > 0 && (
              <span className="text-gray-600 dark:text-gray-400 whitespace-nowrap">
                {appliedAdvancedFilterCount} filters applied
              </span>
            )}
          </div>
          <Button icon="pi pi-refresh" label="Apply Filters" className="flex items-center" onClick={onRefresh} />
        </div>
      </div>
    </div>
  );
}

export default AbTestOverviewFilterPanel;
