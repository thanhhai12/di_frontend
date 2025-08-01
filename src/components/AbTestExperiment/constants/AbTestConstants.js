/**
 * Constants for AbTestExperiment
 */

export const conditionOptions = [
  { label: 'exacly matches', value: 'em' },
  { label: 'begins with', value: 'bw' },
  { label: 'ends with', value: 'ew' },
  { label: 'contains', value: 'c' },
  { label: 'does not exacly match', value: 'nem' },
  { label: 'does not begin with', value: 'nbw' },
  { label: 'does not ends with', value: 'new' },
  { label: 'does not contain', value: 'nc' },
  { label: '=', value: '=' },
  { label: '<', value: '<' },
  { label: '>', value: '>' },
  { label: '>=', value: '>=' },
  { label: '<=', value: '<=' },
  { label: 'is one of', value: 'ioo' },
];

// Status values and their configurations
export const EXPERIMENT_STATUS = {
  DRAFT: 'draft',
  RUNNING: 'running',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  ARCHIVED: 'archived'
};

// Status options for dropdowns
export const STATUS_OPTIONS = [
  { label: "Draft", value: EXPERIMENT_STATUS.DRAFT },
  { label: "Running", value: EXPERIMENT_STATUS.RUNNING },
  { label: "Paused", value: EXPERIMENT_STATUS.PAUSED },
  { label: "Completed", value: EXPERIMENT_STATUS.COMPLETED },
  { label: "Archived", value: EXPERIMENT_STATUS.ARCHIVED }
];

// Status configurations for display (badges, icons, etc.)
export const STATUS_CONFIG = {
  [EXPERIMENT_STATUS.DRAFT]: {
    bg: "bg-gray-100 dark:bg-gray-800",
    text: "text-gray-700 dark:text-gray-300",
    dot: "bg-gray-400",
    label: "Draft",
    icon: "pi-file text-gray-600"
  },
  [EXPERIMENT_STATUS.RUNNING]: {
    bg: "bg-green-100 dark:bg-green-900",
    text: "text-green-800 dark:text-green-300",
    dot: "bg-green-500",
    label: "Running",
    icon: "pi-play text-green-600"
  },
  [EXPERIMENT_STATUS.PAUSED]: {
    bg: "bg-orange-100 dark:bg-orange-900",
    text: "text-orange-800 dark:text-orange-300",
    dot: "bg-orange-500",
    label: "Paused",
    icon: "pi-pause text-orange-600"
  },
  [EXPERIMENT_STATUS.COMPLETED]: {
    bg: "bg-blue-100 dark:bg-blue-900",
    text: "text-blue-800 dark:text-blue-300",
    dot: "bg-blue-500",
    label: "Completed",
    icon: "pi-check text-blue-600"
  },
  [EXPERIMENT_STATUS.ARCHIVED]: {
    bg: "bg-red-100 dark:bg-red-900",
    text: "text-red-800 dark:text-red-300",
    dot: "bg-red-500",
    label: "Archived",
    icon: "pi-server text-red-600"
  }
};

/**
 * Experiment Type Constants and Configurations
 */

// Type values and their configurations
export const EXPERIMENT_TYPE = {
  REMOTE_CONFIG: 'remote_config',
  NOTIFICATIONS: 'notifications',
  IN_APP_MESSAGING: 'in_app_messaging'
};

// Type options for dropdowns
export const TYPE_OPTIONS = [
  { label: "Remote Config", value: EXPERIMENT_TYPE.REMOTE_CONFIG },
  { label: "Push Notifications", value: EXPERIMENT_TYPE.NOTIFICATIONS },
  { label: "In-App Messaging", value: EXPERIMENT_TYPE.IN_APP_MESSAGING }
];

// Type configurations for display (icons, colors, etc.)
export const TYPE_CONFIG = {
  [EXPERIMENT_TYPE.REMOTE_CONFIG]: {
    icon: "pi-cog",
    color: "text-blue-600",
    bg: "bg-blue-50",
    label: "Remote Config"
  },
  [EXPERIMENT_TYPE.NOTIFICATIONS]: {
    icon: "pi-bell",
    color: "text-purple-600",
    bg: "bg-purple-50",
    label: "Push Notifications"
  },
  [EXPERIMENT_TYPE.IN_APP_MESSAGING]: {
    icon: "pi-envelope",
    color: "text-green-600",
    bg: "bg-green-50",
    label: "In-App Messaging"
  }
};

/**
 * Experiment Source Constants and Configurations
 */

// Source values and their configurations
export const EXPERIMENT_SOURCE = {
  DI_CREATED: 'DI_CREATED',
  FIREBASE_CREATED: 'FIREBASE_CREATED'
};

// Source options for dropdowns
export const SOURCE_OPTIONS = [
  { label: "DI Created", value: EXPERIMENT_SOURCE.DI_CREATED },
  { label: "Firebase Created", value: EXPERIMENT_SOURCE.FIREBASE_CREATED }
];

// Source configurations for display (colors, icons, etc.)
export const SOURCE_CONFIG = {
  [EXPERIMENT_SOURCE.DI_CREATED]: {
    color: "bg-blue-600",
    label: "DI Created"
  },
  [EXPERIMENT_SOURCE.FIREBASE_CREATED]: {
    color: "bg-orange-600",
    label: "Firebase Created"
  }
};

export const METRIC_TYPE_STYLES = {
firebase_metric: {
  colorClass: 'bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-700/30',
  iconClass: 'pi pi-chart-line text-orange-600 dark:text-orange-400',
  label: 'Firebase Metric',
},
manual_metric: {
  colorClass: 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-700/30',
  iconClass: 'pi pi-cog text-green-600 dark:text-green-400',
  label: 'Manual Metric',
},
event_metric: {
  colorClass: 'bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-700/30',
  iconClass: 'pi pi-mobile text-purple-600 dark:text-purple-400',
  label: 'In-App Event',
},
default: {
  colorClass: 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
  iconClass: 'pi pi-question text-gray-600 dark:text-gray-400',
  label: 'Unknown',
},
};

export const METRIC_ROLE_STYLES = {
primary: {
  colorClass: 'bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 dark:from-indigo-900/20 dark:to-blue-900/20 dark:border-indigo-700/30',
  textClass: 'text-indigo-700 dark:text-indigo-300',
  iconClass: 'pi pi-star text-indigo-600 dark:text-indigo-400',
  badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  label: 'Primary Metric',
},
secondary: {
  colorClass: 'bg-gradient-to-r from-gray-50 to-slate-50 border border-gray-200 dark:from-gray-800 dark:to-slate-800 dark:border-gray-600',
  textClass: 'text-gray-700 dark:text-gray-300',
  iconClass: 'pi pi-chart-bar text-gray-600 dark:text-gray-400',
  badgeClass: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  label: 'Secondary Metric',
},
};

/**
 * Helper functions
 */

// Get status configuration by status value
export const getStatusConfig = (status) => {
  return STATUS_CONFIG[status] || STATUS_CONFIG[EXPERIMENT_STATUS.DRAFT];
};

// Get type configuration by type value
export const getTypeConfig = (type) => {
  return TYPE_CONFIG[type] || {
    icon: "pi-question-circle",
    color: "text-gray-600",
    bg: "bg-gray-50",
    label: "Unknown"
  };
};

// Get source configuration by source value
export const getSourceConfig = (source) => {
  return SOURCE_CONFIG[source] || {
    color: "bg-gray-600",
    label: "Unknown"
  };
};

// Get status icon class
export const getStatusIcon = (status) => {
  const config = getStatusConfig(status);
  return `pi ${config.icon}`;
};

// Get type icon class
export const getTypeIcon = (type) => {
  const config = getTypeConfig(type);
  return `pi ${config.icon} ${config.color}`;
};

// Get source color class
export const getSourceColor = (source) => {
  const config = getSourceConfig(source);
  return config.color;
};


