import { getAuthHeaders, getBaseUrl } from "../../../services/api";

const BASE_URL = getBaseUrl();

export const createFunnel = (experimentId, payload) =>
  fetch(`${BASE_URL}/api/ab-test/experiments/${experimentId}/funnels/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });

export const updateFunnel = (funnelId, payload) =>
  fetch(`${BASE_URL}/api/ab-test/funnels/${funnelId}/`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });

export const getFunnelsByExperiment = (experimentId) =>
  fetch(`${BASE_URL}/api/ab-test/experiments/${experimentId}/funnels/`, {
    method: "GET",
    headers: getAuthHeaders(),
  }).then(async (res) => {
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  });
