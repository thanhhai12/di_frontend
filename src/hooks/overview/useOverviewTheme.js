import { useEffect, useMemo, useState } from 'react';

const VARS = {
  primary: ['--ov-primary', '--overview-primary', '#3b82f6'],
  indigo: ['--ov-indigo', '--overview-indigo', '#6366f1'],
  success: ['--ov-success', '--overview-success', '#059669'],
  danger: ['--ov-danger', '--overview-danger', '#dc2626'],
  text: ['--ov-text', '--overview-text', '--text-color', '#1f2937'],
  textPrimary: ['--ov-text-primary', '--overview-text-primary', '#1f2937'],
  textSecondary: ['--ov-text-secondary', '--overview-text-secondary', '#6b7280'],
  axis: ['--ov-axis', '--overview-axis', '#d1d5db'],
  grid: ['--ov-gridline', '--overview-grid', '#f3f4f6'],
  surface: ['--ov-surface', '--overview-surface', 'rgba(255,255,255,0.95)'],
  surfaceBorder: ['--ov-surface-border', '--overview-surface-border', '#e5e7eb'],
};

function readCssVar(root, name) {
  try {
    const styles = window.getComputedStyle(root);
    const v = styles.getPropertyValue(name);
    return v?.trim() || undefined;
  } catch {
    return undefined;
  }
}

function get(root, names, fallback) {
  for (const n of names) {
    const v = readCssVar(root, n);
    if (v) return v;
  }
  return fallback;
};

export default function useOverviewTheme(containerSelector = '.overview-dashboard') {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    // Listen to theme changes if app dispatches custom event; otherwise caller can force re-read
    const handler = () => setTick((t) => t + 1);
    window.addEventListener('overview-theme-change', handler);
    return () => window.removeEventListener('overview-theme-change', handler);
  }, []);

  return useMemo(() => {
    const root = document.querySelector(containerSelector) || document.documentElement;
    const theme = {};
    Object.entries(VARS).forEach(([k, [cssVar, cssVarFallback, fallback]]) => {
      theme[k] = get(root, [cssVar, cssVarFallback], fallback);
    });
    return theme;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerSelector, tick]);
}
