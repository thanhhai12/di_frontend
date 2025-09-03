import { getAuthHeaders, getBaseUrl } from "@/services/core";

/**
 * Create a new funnel for an experiment
 * @param {string} experimentId - The ID of the experiment
 * @param {Object} payload - The payload for the request
 * @returns {Promise<Object>} The response from the API
 */
export const createFunnel = (experimentId, payload) =>
  fetch(`${getBaseUrl()}/api/ab-test/experiments/${experimentId}/funnels/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });

/**
 * Update an existing funnel
 * @param {string} funnelId - The ID of the funnel
 * @param {Object} payload - The payload for the request
 * @returns {Promise<Object>} The response from the API
 */
export const updateFunnel = (funnelId, payload) =>
  fetch(`${getBaseUrl()}/api/ab-test/funnels/${funnelId}/`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });

/**
 * Bulk update funnels for an experiment (create, update, delete)
 * @param {string} experimentId - The ID of the experiment
 * @param {Array} funnels - Array of funnel objects to save
 * @returns {Promise<Object>} The response from the API
 */
export const bulkUpdateFunnels = (experimentId, funnels) =>
  fetch(`${getBaseUrl()}/api/ab-test/experiments/${experimentId}/funnels/bulk-update/`, {
    method: "PUT",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ 
      funnels 
    }),
  }).then(async (res) => {
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText);
    }
    return res.json();
  });

/**
 * Delete a funnel
 * @param {string} funnelId - The ID of the funnel
 * @returns {Promise<Object>} The response from the API
 */
export const deleteFunnel = (funnelId) =>
  fetch(`${getBaseUrl()}/api/ab-test/funnels/${funnelId}/`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    // For DELETE requests that return 204 No Content, don't try to parse JSON
    if (res.status === 204) {
      return { success: true };
    }
    return res.json();
  });

/**
 * Get all funnels for an experiment
 * @param {string} experimentId - The ID of the experiment
 * @returns {Promise<Object>} The response from the API
 */
export const getFunnelsByExperiment = (experimentId) =>
  fetch(`${getBaseUrl()}/api/ab-test/experiments/${experimentId}/funnels/`, {
    method: "GET",
    headers: getAuthHeaders(),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });

/**
 * Get the chart data for a funnel
 * @param {string} experimentId - The ID of the experiment
 * @param {Object} filterData - The filter data for the request
 * @param {string} funnelId - The ID of the funnel (optional)
 * @param {boolean} refresh - Force refresh from BigQuery (optional)
 * @returns {Promise<Object>} The response from the API
 */
export const getExperimentFunnelChart = (
  experimentId,
  filterData,
  funnelId = null,
  refresh = false,
  opts = {}
) => {
  const isViewer = !!opts.isViewer;
  const urlBase = `${getBaseUrl()}/api/ab-test/experiments/${experimentId}/funnel-chart`;
  const params = new URLSearchParams();

  if (funnelId) params.append('funnel_id', funnelId);
  if (refresh) params.append('refresh', 'true');
  // Always pass filter_id if available to alias cache for viewers
  const filterId = opts.filterId || (typeof window !== 'undefined' ? (localStorage.getItem('abOverview__FilterId') || '').replaceAll('"','') : '');
  if (filterId) params.append('filter_id', filterId);

  const url = `${urlBase}${isViewer ? '/view' : '/'}${params.toString() ? `?${params.toString()}` : ''}`;

  return fetch(url, {
    method: isViewer ? 'GET' : 'POST',
    headers: getAuthHeaders(),
    body: isViewer ? undefined : JSON.stringify(filterData),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });
};

/**
 * Clear BigQuery cache
 * @param {string} experimentId - The ID of the experiment (optional)
 * @param {string} userId - The ID of the user (optional)
 * @param {string} cacheType - Type of cache to clear: 'funnel', 'overview', or 'all' (optional)
 * @returns {Promise<Object>} The response from the API
 */
export const clearBigQueryCache = (experimentId = null, userId = null, cacheType = 'all') => {
  const params = new URLSearchParams();
  
  if (experimentId) {
    params.append('experiment_id', experimentId);
  }
  
  if (userId) {
    params.append('user_id', userId);
  }
  
  if (cacheType) {
    params.append('cache_type', cacheType);
  }
  
  let url = `${getBaseUrl()}/api/ab-test/clear-bigquery-cache/`;
  if (params.toString()) {
    url += `?${params.toString()}`;
  }
  
  return fetch(url, {
    method: "POST",
    headers: getAuthHeaders(),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });
};

/**
 * Clear funnel chart cache (legacy function for backward compatibility)
 * @param {string} experimentId - The ID of the experiment (optional)
 * @param {string} userId - The ID of the user (optional)
 * @returns {Promise<Object>} The response from the API
 */
export const clearFunnelChartCache = (experimentId = null, userId = null) => {
  return clearBigQueryCache(experimentId, userId, 'funnel');
};
