import { useState, useEffect, useMemo, useCallback } from "react";
import { abTestOverviewStorageKeys, advancedFilterKeys } from "../constants";

/**
 * Hook for managing AB test overview filter values
 * @param {string} testId - AB test ID
 * @param {string} gameId - Game/project ID
 * @returns {Object} Filter management state and functions
 */
export const useAbTestOverviewFilters = (testId, gameId) => {
  const [filtersLoaded, setFiltersLoaded] = useState(false);

  // Get saved filter values from localStorage
  const savedValues = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(abTestOverviewStorageKeys.filterValue)) || {};
    } catch {
      return {};
    }
  }, []);

  // Initialize filters from URL or localStorage
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const settingKeys = [abTestOverviewStorageKeys.filterValue, abTestOverviewStorageKeys.filterId];

    let settingsFromUrl = false;
    for (const settingKey of settingKeys) {
      const settingVal = params.get(settingKey);
      if (settingVal) {
        settingsFromUrl = true;
        break;
      }
    }

    if (settingsFromUrl) {
      for (const settingKey of settingKeys) {
        const settingVal = params.get(settingKey);
        if (settingVal) {
          localStorage.setItem(settingKey, settingVal);
        }
      }
    } else {
      const params = new URLSearchParams(window.location.search);
      for (const settingKey of settingKeys) {
        const storedValue = localStorage.getItem(settingKey);
        if (storedValue) {
          params.set(settingKey, storedValue);
        }
      }
      window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
    }
    setFiltersLoaded(true);
  }, []);

  // Helper function to format local date
  const formatLocalDate = useCallback((date) => {
    const d = new Date(date);
    return (
      d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
    );
  }, []);

  // Get filter values for API calls
  const getFilterValues = useCallback(() => {
    const values = {
      source_data: savedValues?.sourceData || "mmp",
      ab_test: testId,
      project: gameId,

      start_date: formatLocalDate(savedValues?.startDate || new Date()),
      end_date: formatLocalDate(savedValues?.endDate || new Date()),

      date_diff: (savedValues?.dateDiff || []).join(","),
      session: (savedValues?.session || []).join(","),

      variant: (savedValues?.variant || []).join(","),
      version: (savedValues?.version || []).join(","),
      country: (savedValues?.country || []).join(","),

      channel: (savedValues?.channel || []).join(","),
      campaign: (savedValues?.campaign || []).join(","),
      adgroup: (savedValues?.adgroup || []).join(","),
      creative: (savedValues?.creative || []).join(","),

      include_segment: (savedValues?.includeSegment || []).join(","),
      exclude_segment: (savedValues?.excludeSegment || []).join(","),
      segment_date_diff: savedValues?.segmentDateDiff,

      selected_activity_metric: savedValues?.selectedActivityMetric || "retention",
      metric_options: (savedValues?.metricOptions || []).join(",") || "retention",
    };
    return values;
  }, [savedValues, testId, gameId, formatLocalDate]);

  // Count applied advanced filters
  const getAppliedAdvancedFilterCount = () => {
    let count = 0;
    advancedFilterKeys.forEach((key) => {
      const val = savedValues[key];
      if (Array.isArray(val) && val.length > 0) count++;
      else if (val && !Array.isArray(val)) count++;
    });
    return count;
  };

  return {
    filtersLoaded,
    savedValues,
    getFilterValues,
    getAppliedAdvancedFilterCount,
    savedKey: abTestOverviewStorageKeys,
  };
};

/**
 * Hook for managing AB test overview chart data
 * @param {Function} getFilterValues - Function to get current filter values
 * @param {string} gameId - Game/project ID
 * @param {boolean} filtersLoaded - Whether filters are loaded
 * @param {number} refreshCount - Refresh counter
 * @returns {Object} Chart data state and functions
 */
export const useAbTestOverviewChartData = (getFilterValues, gameId, filtersLoaded, refreshCount) => {
  const [chartData, setChartData] = useState({});
  const [fetchingChartData, setFetchingChartData] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchChartData = async () => {
      if (!gameId || !filtersLoaded) return;

      try {
        setFetchingChartData(true);
        setError(null);

        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/overview-charts?`;
        const filterId = localStorage.getItem("overviewFilterValuesID");
        if (filterId) {
          url_builder += `filter_id=${filterId}`;
        }
        if (refreshCount !== 0) {
          url_builder += "&refresh=true";
        }

        const payload = getFilterValues();
        const token = localStorage.getItem("userToken");
        const response = await fetch(url_builder, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (response.ok) {
          setChartData(data);
          console.log("AB test overview sql:", data.sql);
        } else {
          setError(data);
        }
      } catch (error) {
        setError(error);
        console.error("Error fetching chart data:", error);
      } finally {
        setFetchingChartData(false);
      }
    };

    fetchChartData();
  }, [refreshCount, gameId, filtersLoaded, getFilterValues]);

  return {
    chartData,
    fetchingChartData,
    error,
    setError,
  };
};
