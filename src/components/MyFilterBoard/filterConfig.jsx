import React from "react";
import {
  FaSortNumericUp,
  FaClock,
  FaPlay,
  FaCode,
  FaHashtag,
  FaGlobe,
  FaBullhorn,
  FaChartLine,
  FaImages,
  FaImage,
  FaBraille,
  FaCalendarAlt,
  FaUserMinus,
  FaCalculator,
  FaBalanceScale,
  FaRuler,
} from "react-icons/fa";

// Filter key to label and icon mapping config
const FILTER_CONFIG_DATA = {
  dateDiff: {
    label: "Date Diff",
    iconComponent: FaSortNumericUp,
    iconClass: "text-blue-400",
  },
  session: {
    label: "Session",
    iconComponent: FaClock,
    iconClass: "text-green-400",
  },
  experiment: {
    label: "Exp.",
    iconComponent: FaPlay,
    iconClass: "text-orange-400",
    type: "single",
  },
  variant: {
    label: "Variant",
    iconComponent: FaCode,
    iconClass: "text-purple-400",
  },
  version: {
    label: "Version",
    iconComponent: FaHashtag,
    iconClass: "text-indigo-400",
  },
  country: {
    label: "Country",
    iconComponent: FaGlobe,
    iconClass: "text-yellow-400",
  },
  channel: {
    label: "Channel",
    iconComponent: FaBullhorn,
    iconClass: "text-pink-400",
  },
  campaign: {
    label: "Campaign",
    iconComponent: FaChartLine,
    iconClass: "text-indigo-400",
  },
  adgroup: {
    label: "Adgroup",
    iconComponent: FaImages,
    iconClass: "text-teal-400",
  },
  creative: {
    label: "Creative",
    iconComponent: FaImage,
    iconClass: "text-orange-400",
  },
  includeSegment: {
    label: "Include event",
    iconComponent: FaBraille,
    iconClass: "text-blue-400",
  },
  excludeSegment: {
    label: "Exclude event",
    iconComponent: FaBraille,
    iconClass: "text-red-400",
  },
  segmentDateDiff: {
    label: "Segment Date Diff",
    iconComponent: FaCalendarAlt,
    iconClass: "text-gray-400",
    type: "number",
  },
  excludeInvalidUsers: {
    label: "Exclude invalid users",
    iconComponent: FaUserMinus,
    iconClass: "text-blue-400",
  },
  optDateFilters: {
    label: "Optional Date Range",
    iconComponent: FaCalendarAlt,
    iconClass: "text-purple-400",
    type: "dateRange",
  },
  metricClass: {
    label: "Metric class",
    iconComponent: FaCalculator,
    iconClass: "text-blue-400",
    type: "single",
  },
  baseline: {
    label: "Baseline",
    iconComponent: FaBalanceScale,
    iconClass: "text-red-400",
    type: "single",
  },
  significantInterval: {
    label: "Significant interval",
    iconComponent: FaRuler,
    iconClass: "text-gray-400",
    type: "number",
  },
};

/**
 * Get filter configuration with React icons (HMR-compatible)
 * @returns {Object<string, FilterGroup>} Filter configuration object
 */
export function getFilterConfig() {
  const config = {};
  Object.entries(FILTER_CONFIG_DATA).forEach(([key, value]) => {
    const { iconComponent: IconComponent, iconClass, ...rest } = value;
    config[key] = {
      ...rest,
      icon: <IconComponent className={iconClass} />,
    };
  });
  return config;
}
