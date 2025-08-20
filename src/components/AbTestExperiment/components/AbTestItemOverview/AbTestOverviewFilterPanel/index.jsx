import SingleFilterSelector from "../../../../Common/ComparativeFilterSelector/SingleFilterSelector";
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
 * @property {Object} filters - Available filters data
 * @property {boolean} fetchingFilters - Whether filters are being fetched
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

/**
 * AbTestOverviewFilterPanel component for filtering A/B Test Experiment data
 * @param {AbTestOverviewFilterPanelProps} props - Component props
 * @returns {JSX.Element} AbTestOverviewFilterPanel component
 */
function AbTestOverviewFilterPanel({ onClose, filtersLoaded, localKey, filters, fetchingFilters }) {
  const navigate = useNavigate();
  const [filterPanelLoadCount, setFilterPanelLoadCount] = useState(0);

  // Create mock ticket data structure for SingleFilterSelector
  const createTicketData = () => {
    const savedFilterValues = JSON.parse(localStorage.getItem(localKey.filterValue) || "{}");
    const defaultRange = getDefaultDateRange();

    // Helper function to safely convert values to comma-separated strings
    const safeJoin = (value, defaultValue = "") => {
      if (Array.isArray(value)) {
        return value.join(",");
      }
      if (typeof value === "string") {
        return value;
      }
      return defaultValue;
    };

    return {
      [localKey.filterValue]: JSON.stringify({
        start_date: savedFilterValues?.startDate || savedFilterValues?.start_date || defaultRange.start.toISOString(),
        end_date: savedFilterValues?.endDate || savedFilterValues?.end_date || defaultRange.end.toISOString(),
        date_diff: safeJoin(savedFilterValues?.dateDiff || savedFilterValues?.date_diff),
        session: safeJoin(savedFilterValues?.session),
        ab_test: savedFilterValues?.experiment || null,
        variant: safeJoin(savedFilterValues?.variant),
        version: safeJoin(savedFilterValues?.version),
        country: safeJoin(savedFilterValues?.country),
        channel: safeJoin(savedFilterValues?.channel),
        campaign: safeJoin(savedFilterValues?.campaign),
        adgroup: safeJoin(savedFilterValues?.adgroup),
        creative: safeJoin(savedFilterValues?.creative),
        include_segment: safeJoin(savedFilterValues?.includeSegment || savedFilterValues?.include_segment),
        exclude_segment: safeJoin(savedFilterValues?.excludeSegment || savedFilterValues?.exclude_segment),
        segment_date_diff: savedFilterValues?.segmentDateDiff || savedFilterValues?.segment_date_diff,
        exclude_invalid_users: safeJoin(savedFilterValues?.excludeInvalidUsers || savedFilterValues?.exclude_invalid_users),
      }),
    };
  };

  const [ticketDetail] = useState(createTicketData());
  const [ticketNewData, setTicketNewData] = useState(createTicketData());

  // Update ticket data when localStorage changes
  useEffect(() => {
    setTicketNewData(createTicketData());
  }, [filterPanelLoadCount]);

  const handleFilterUpdate = (updatedData) => {
    setTicketNewData((prev) => ({ ...prev, ...updatedData }));
  };

  const handleSaveFilterKey = () => {
    // Save to localStorage
    const filterKey = localKey.filterValue;
    const filterData = ticketNewData[filterKey];

    if (filterData) {
      localStorage.setItem(filterKey, filterData);

      // Update URL parameters
      const params = new URLSearchParams(window.location.search);
      params.set(filterKey, filterData);

      // Remove filterId from URL since it's not needed for API calls
      params.delete(localKey.filterId);

      navigate(`${window.location.pathname}?${params.toString()}`);

      // Trigger refresh
      onClose({ status: "PANEL_REFRESH" });
    }
  };

  return (
    <div className="col-span-12 xl:col-span-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-indigo-100 dark:border-gray-700 p-4 h-full">
        {/* SingleFilterSelector */}
        <div className="mb-2">
          <SingleFilterSelector
            ticketDetail={ticketDetail}
            ticketNewData={ticketNewData}
            filterkey={localKey.filterValue}
            isSecondary={false}
            callbackUpdate={handleFilterUpdate}
            saveFilterKey={handleSaveFilterKey}
            filters={filters}
            fetchingFilters={fetchingFilters}
            filterPanelLoadCount={filterPanelLoadCount}
            keyDateFilterType="install"
            tabs_={{
              "User segment": ["includeSegment", "excludeSegment", "segmentDateDiff", "excludeInvalidUsers"]
            }}
          />
        </div>

        {/* Apply Filters Button */}
        <div className="flex justify-end">
          <Button
            icon="pi pi-refresh"
            label="Apply Filters"
            className="flex items-center"
            onClick={handleSaveFilterKey}
          />
        </div>
      </div>
    </div>
  );
}

export default AbTestOverviewFilterPanel;
