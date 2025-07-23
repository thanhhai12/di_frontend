/**
 * API functions for AB Test Overview
 */

/**
 * Fetch AB test overview chart data
 * @param {Object} filterValues - Filter values to apply
 * @param {boolean} refresh - Whether to force refresh the data
 * @returns {Promise<Object>} Chart data
 */
export const fetchAbTestOverviewChartData = async (filterValues, refresh = false) => {
  const base_url = window.env.API_URL;
  let url_builder = `${base_url}/api/ab-test/overview-charts?`;
  
  const filterId = localStorage.getItem("overviewFilterValuesID");
  if (filterId) {
    url_builder += `filter_id=${filterId}`;
  }
  
  if (refresh) {
    url_builder += "&refresh=true";
  }
  
  const token = localStorage.getItem("userToken");
  const response = await fetch(url_builder, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify(filterValues),
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch chart data');
  }
  
  return data;
};

/**
 * Fetch filter values for AB test overview
 * @param {string} gameId - Game/project ID
 * @returns {Promise<Object>} Filter values
 */
export const fetchAbTestFilterValues = async (gameId) => {
  const base_url = window.env.API_URL;
  let url_builder = `${base_url}/api/filters/general-filter-with-custom-events`;
  url_builder += `?project_id=${gameId}`;
  
  const response = await fetch(url_builder);
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch filter values');
  }
  
  const data = await response.json();
  return data;
};
