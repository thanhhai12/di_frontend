// Shared date utilities for Overview components
// Provides consistent defaults and API payload formatting

const pad = (n) => String(n).padStart(2, '0');

export const formatDate = (d) => {
  if (!d) return '';
  const dt = d instanceof Date ? d : new Date(d);
  const y = dt.getFullYear();
  const m = pad(dt.getMonth() + 1);
  const day = pad(dt.getDate());
  return `${y}-${m}-${day}`;
};

export const parseDate = (s) => {
  if (!s) return null;
  const dt = new Date(s);
  return Number.isNaN(dt.getTime()) ? null : dt;
};

// Returns last N days range excluding today. For example N=7 => [today-7, today-1]
export const getDefaultRangeLastNDaysExclToday = (n = 7) => {
  const today = new Date();
  const end = new Date(today);
  end.setDate(today.getDate() - 1);
  const start = new Date(today);
  start.setDate(today.getDate() - n);
  return { start, end };
};

export const toAPIDateRange = ({ start, end }) => ({
  start_date: formatDate(start),
  end_date: formatDate(end),
});

export const clampRange = ({ start, end }) => {
  if (!start || !end) return { start, end };
  const s = start instanceof Date ? start : new Date(start);
  const e = end instanceof Date ? end : new Date(end);
  if (s > e) return { start: e, end: s };
  return { start: s, end: e };
};

export const mergeDateRange = (base, override) => {
  return clampRange({
    start: override?.start ?? base?.start ?? null,
    end: override?.end ?? base?.end ?? null,
  });
};

export default {
  formatDate,
  parseDate,
  getDefaultRangeLastNDaysExclToday,
  toAPIDateRange,
  clampRange,
  mergeDateRange,
};
