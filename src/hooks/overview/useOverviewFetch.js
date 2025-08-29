import { useCallback, useMemo, useRef, useState } from 'react';

// Build full URL from base + endpoint (endpoint may start with or without '/')
const buildUrl = (endpoint) => {
  // If endpoint is already absolute, return as-is
  if (/^https?:\/\//i.test(endpoint)) return endpoint;

  const base = window.env?.API_URL;
  if (!base) throw new Error('API base URL is not configured (window.env.API_URL)');

  const baseNoSlash = base.endsWith('/') ? base.slice(0, -1) : base;
  const pathWithSlash = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseNoSlash}${pathWithSlash}`;
};

const buildAuthHeaders = () => {
  const token = window.localStorage.getItem('userToken');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Token ${token}`;
  return headers;
};

const withQuery = (url, params) => {
  if (!params || Object.keys(params).length === 0) return url;
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) v.forEach((item) => usp.append(k, String(item)));
    else usp.append(k, String(v));
  });
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}${usp.toString()}`;
};

export default function useOverviewFetch() {
  const abortRef = useRef();
  const [state, setState] = useState({ loading: false, error: null, data: null, status: null });

  const request = useCallback(async (endpoint, { method = 'GET', params, body, headers, signal } = {}) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const url = withQuery(buildUrl(endpoint), params);
    const config = {
      method,
      headers: { ...buildAuthHeaders(), ...(headers || {}) },
      signal: signal || controller.signal,
    };
    if (body !== undefined && body !== null) {
      config.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await fetch(url, config);
      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const payload = isJson ? await res.json().catch(() => null) : await res.text();

      if (!res.ok) {
        const message = payload?.detail || payload?.message || payload?.error || `HTTP ${res.status}`;
        const err = new Error(message);
        err.status = res.status;
        err.payload = payload;
        throw err;
      }

      setState({ loading: false, error: null, data: payload, status: res.status });
      return payload;
    } catch (err) {
      if (err.name === 'AbortError') return; // silent on abort
      setState({ loading: false, error: err, data: null, status: err.status || null });
      throw err;
    }
  }, []);

  const api = useMemo(() => ({
    get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
    post: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'POST', body }),
    put: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PUT', body }),
    patch: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PATCH', body }),
    del: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' }),
    request,
    cancel: () => abortRef.current?.abort(),
  }), [request]);

  return { ...state, ...api };
}
