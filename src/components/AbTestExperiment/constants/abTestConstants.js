// Source data options
export const sourceDataOptions = [
  { label: 'MMP', value: 'mmp' },
  { label: 'Ingame', value: 'ingame' },
];

// Activity metric options
export const activityMetricOptions = [
  { name: "Ads impression", value: "ads_impression" },
  { name: "Revenue", value: "revenue" },
  { name: "Retention", value: "retention" },
  { name: "IAP", value: "iap" },
];

// Metric options mapping
export const metricOptions = {
  ads_impression: [
    { name: "banner_imp", value: "banner_imp" },
    { name: "inter_imp", value: "inter_imp" },
    { name: "appopen_imp", value: "appopen_imp" },
    { name: "reward_imp", value: "reward_imp" },
  ],
  retention: [{ name: "retention", value: "retention" }],
  iap: [{ name: "iap_rate", value: "iap_count" }],
  revenue: [
    { name: "iap_rev", value: "iap_rev" },
    { name: "reward_rev", value: "reward_rev" },
    { name: "inter_rev", value: "inter_rev" },
    { name: "banner_rev", value: "banner_rev" },
    { name: "appopen_rev", value: "appopen_rev" },
  ],
};

// Local storage keys for AB Test Overview
export const abTestOverviewStorageKeys = {
  filterValue: "abOverview__FilterValues",
  filterId: "abOverview__FilterId"
};

// Tab filter groups configuration
export const tabFilterGroups = [
  [
    { key: "dateDiff", label: "Date diff", icon: "FaCalendarAlt" },
    { key: "session", label: "Session", icon: "FaCalendarAlt" },
    { key: "variant", label: "Variant", icon: "FaFilter" },
    { key: "version", label: "Version", icon: "FaFilter" },
    { key: "country", label: "Country", icon: "FaFilter" }
  ],
  [
    { key: "channel", label: "Channel", icon: "FaFilter" },
    { key: "campaign", label: "Campaign", icon: "FaFilter" },
    { key: "adgroup", label: "Adgroup", icon: "FaFilter" },
    { key: "creative", label: "Creative", icon: "FaFilter" }
  ],
  [
    { key: "includeSegment", label: "Include event", icon: "MdOutlineSegment" },
    { key: "excludeSegment", label: "Exclude event", icon: "MdOutlineSegment" },
    { key: "segmentDateDiff", label: "Segment date diff", icon: "FaCalendarAlt" }
  ]
];

// Chart layout configuration
export const defaultChartLayout = {
  yaxis: {
    gridcolor: "#e5e7eb",
  },
  legend: {
    x: 0.5,
    xanchor: "center",
    y: -0.1,
    orientation: "h",
    font: { size: 14 },
  },
  margin: { l: 40, r: 20, t: 10, b: 1 },
  plot_bgcolor: "#f9fafb",
  paper_bgcolor: "#f9fafb",
  hovermode: "x unified",
};

// Advanced filter keys for counting applied filters
export const advancedFilterKeys = [
  'dateDiff', 'session', 'variant', 'version', 'country',
  'channel', 'campaign', 'adgroup', 'creative',
  'includeSegment', 'excludeSegment', 'segmentDateDiff'
];
