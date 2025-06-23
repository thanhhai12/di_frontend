/**
 * Project Management Constants
 * Shared constants for all Project Management components
 */

// Platform Constants
export const PLATFORM_TYPES = {
  ANDROID: 'ANDROID',
  IOS: 'IOS'
};

export const PLATFORM_OPTIONS = [
  { value: PLATFORM_TYPES.ANDROID, label: 'Android' },
  { value: PLATFORM_TYPES.IOS, label: 'iOS' }
];

export const PLATFORM_COLORS = {
  [PLATFORM_TYPES.ANDROID]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  [PLATFORM_TYPES.IOS]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  DEFAULT: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
};

// Platform icon class names (for use with icon libraries or CSS)
export const PLATFORM_ICON_CLASSES = {
  [PLATFORM_TYPES.ANDROID]: 'platform-icon-android',
  [PLATFORM_TYPES.IOS]: 'platform-icon-ios'
};

// Platform Validation Rules
export const PLATFORM_VALIDATION_RULES = {
  REQUIRED_FIELDS: ['app_name', 'app_id', 'app_bundle_id'],
  OPTIONAL_FIELDS: ['app_bundle_id_v2', 'firebase_app_id', 'app_network_ids'],
  MIN_LENGTH: {
    app_name: 2,
    app_id: 3,
    app_bundle_id: 3
  },
  PATTERNS: {
    app_bundle_id: /^[a-zA-Z0-9._-]+$/,
    app_id: /^[a-zA-Z0-9._-]+$/
  }
};

// Project Constants
export const PROJECT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  ARCHIVED: 'archived'
};

export const PROJECT_VALIDATION_RULES = {
  REQUIRED_FIELDS: ['app_project_id', 'app_project_name'],
  MIN_LENGTH: {
    app_project_id: 3,
    app_project_name: 2
  },
  PATTERNS: {
    app_project_id: /^[a-zA-Z0-9._-]+$/
  }
};

// Integration Status Constants
export const INTEGRATION_STATUS = {
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  ERROR: 'error',
  PENDING: 'pending',
  UNKNOWN: 'unknown'
};

export const INTEGRATION_STATUS_COLORS = {
  [INTEGRATION_STATUS.CONNECTED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  [INTEGRATION_STATUS.DISCONNECTED]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  [INTEGRATION_STATUS.ERROR]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  [INTEGRATION_STATUS.PENDING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  [INTEGRATION_STATUS.UNKNOWN]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
};

// Form Modes
export const FORM_MODES = {
  CREATE: 'create',
  EDIT: 'edit',
  VIEW: 'view'
};

// View Modes
export const VIEW_MODES = {
  TABLE: 'table',
  CARDS: 'cards',
  BADGES: 'badges',
  LIST: 'list'
};

// Default Form Data
export const DEFAULT_PLATFORM_DATA = {
  project: null,
  platform: PLATFORM_TYPES.ANDROID,
  app_name: '',
  app_id: '',
  app_bundle_id: '',
  app_bundle_id_v2: '',
  firebase_app_id: '',
  app_network_ids: {}
};

export const DEFAULT_PROJECT_DATA = {
  app_project_id: '',
  app_project_name: '',
  app_project_description: '',
  icon_url: ''
};

// API Endpoints (relative to API_BASE_URL)
export const API_ENDPOINTS = {
  PROJECTS: '/api/game-list/projects/',
  PLATFORMS: '/api/game-list/project-platforms/',
  DAG_CONFIGS: '/api/dag-configs/',
  INTEGRATION_STATUS: '/api/game-list/integration-status/'
};
