import { getAuthHeaders, getBaseUrl } from "../../../services/api";

export const createFunnel = (experimentId, payload) =>
  fetch(`${getBaseUrl()}/api/ab-test/experiments/${experimentId}/funnels/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });

export const updateFunnel = (funnelId, payload) =>
  fetch(`${getBaseUrl()}/api/ab-test/funnels/${funnelId}/`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });

export const getFunnelsByExperiment = (experimentId) =>
  fetch(`${getBaseUrl()}/api/ab-test/experiments/${experimentId}/funnels/`, {
    method: "GET",
    headers: getAuthHeaders(),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });

export const getExperimentFunnelChart = (experimentId, filterData, funnelId = null) => {
  let url = `${getBaseUrl()}/api/ab-test/experiments/${experimentId}/funnel-chart/`;
  if (funnelId) {
    url += `?funnel_id=${funnelId}`;
  }
  
  return fetch(url, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(filterData),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });
};
