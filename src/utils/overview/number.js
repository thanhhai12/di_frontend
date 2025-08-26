// Shared number and currency formatting utilities for Overview components

export const safeNumber = (v, fallback = 0) => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export const formatUSD = (v, { maximumFractionDigits = 2, minimumFractionDigits = 0 } = {}) => {
  const n = safeNumber(v, 0);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits,
      minimumFractionDigits,
    }).format(n);
  } catch {
    return `$${n.toFixed(Math.min(2, maximumFractionDigits))}`;
  }
};

export const formatPercent = (v, { maximumFractionDigits = 2 } = {}) => {
  const n = safeNumber(v, 0);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'percent',
      maximumFractionDigits,
    }).format(n);
  } catch {
    return `${(n * 100).toFixed(Math.min(2, maximumFractionDigits))}%`;
  }
};

export const formatNumberCompact = (v, { maximumFractionDigits = 1 } = {}) => {
  const n = safeNumber(v, 0);
  try {
    return new Intl.NumberFormat(undefined, {
      notation: 'compact',
      maximumFractionDigits,
    }).format(n);
  } catch {
    // Basic fallback
    if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(maximumFractionDigits)}B`;
    if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(maximumFractionDigits)}M`;
    if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(maximumFractionDigits)}K`;
    return String(n);
  }
};

export default {
  safeNumber,
  formatUSD,
  formatPercent,
  formatNumberCompact,
};
