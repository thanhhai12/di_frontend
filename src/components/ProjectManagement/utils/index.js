/**
 * Project Management Utilities
 * Shared utility functions for all Project Management components
 */

import { 
  PLATFORM_VALIDATION_RULES, 
  PROJECT_VALIDATION_RULES,
  PLATFORM_TYPES, 
  PLATFORM_COLORS,
  INTEGRATION_STATUS_COLORS
} from '../constants';

// Platform Utilities
export const validatePlatformForm = (formData) => {
  const errors = {};

  // Check required fields
  PLATFORM_VALIDATION_RULES.REQUIRED_FIELDS.forEach(field => {
    if (!formData[field]?.trim()) {
      errors[field] = `${field.replace(/_/g, ' ')} is required`;
    }
  });

  // Check minimum lengths
  Object.entries(PLATFORM_VALIDATION_RULES.MIN_LENGTH).forEach(([field, minLength]) => {
    if (formData[field] && formData[field].trim().length < minLength) {
      errors[field] = `${field.replace(/_/g, ' ')} must be at least ${minLength} characters`;
    }
  });

  // Check patterns
  Object.entries(PLATFORM_VALIDATION_RULES.PATTERNS).forEach(([field, pattern]) => {
    if (formData[field] && !pattern.test(formData[field])) {
      errors[field] = `${field.replace(/_/g, ' ')} contains invalid characters`;
    }
  });

  return errors;
};

export const getPlatformColor = (platform) => {
  return PLATFORM_COLORS[platform] || PLATFORM_COLORS.DEFAULT;
};

export const getPlatformIcon = (platform) => {
  switch (platform) {
    case 'android':
    case 'ANDROID':
      return 'pi pi-android';
    case 'ios':
    case 'IOS':
      return 'pi pi-apple';
    case 'web':
    case 'WEB':
      return 'pi pi-globe';
    default:
      return 'pi pi-box'; // Default icon
  }
};

export const getPlatformDisplayName = (platform) => {
  switch (platform) {
    case PLATFORM_TYPES.ANDROID:
      return 'Android';
    case PLATFORM_TYPES.IOS:
      return 'iOS';
    default:
      return platform || 'Unknown';
  }
};

export const preparePlatformData = (formData, projectId) => {
  return {
    ...formData,
    project: Number(projectId),
    app_network_ids: formData.app_network_ids || {}
  };
};

export const isValidPlatform = (platform) => {
  return platform && platform.platform && platform.id;
};

export const filterValidPlatforms = (platforms) => {
  if (!Array.isArray(platforms)) return [];
  return platforms.filter(isValidPlatform);
};

export const createFormDataFromPlatform = (platform) => {
  return {
    project: platform.project?.id || platform.project,
    platform: platform.platform,
    app_name: platform.app_name || '',
    app_id: platform.app_id || '',
    app_bundle_id: platform.app_bundle_id || '',
    app_bundle_id_v2: platform.app_bundle_id_v2 || '',
    firebase_app_id: platform.firebase_app_id || '',
    app_network_ids: platform.app_network_ids || {}
  };
};

// Project Utilities
export const validateProjectForm = (formData) => {
  const errors = {};

  // Check required fields
  PROJECT_VALIDATION_RULES.REQUIRED_FIELDS.forEach(field => {
    if (!formData[field]?.trim()) {
      errors[field] = `${field.replace(/_/g, ' ')} is required`;
    }
  });

  // Check minimum lengths
  Object.entries(PROJECT_VALIDATION_RULES.MIN_LENGTH).forEach(([field, minLength]) => {
    if (formData[field] && formData[field].trim().length < minLength) {
      errors[field] = `${field.replace(/_/g, ' ')} must be at least ${minLength} characters`;
    }
  });

  // Check patterns
  Object.entries(PROJECT_VALIDATION_RULES.PATTERNS).forEach(([field, pattern]) => {
    if (formData[field] && !pattern.test(formData[field])) {
      errors[field] = `${field.replace(/_/g, ' ')} contains invalid characters`;
    }
  });

  return errors;
};

export const prepareProjectData = (formData) => {
  return {
    ...formData,
    app_project_description: formData.app_project_description || ''
  };
};

export const createFormDataFromProject = (project) => {
  return {
    app_project_id: project.app_project_id || '',
    app_project_name: project.app_project_name || '',
    app_project_description: project.app_project_description || '',
    icon_url: project.icon_url || ''
  };
};

// Integration Utilities
export const getIntegrationStatusColor = (status) => {
  return INTEGRATION_STATUS_COLORS[status] || INTEGRATION_STATUS_COLORS.UNKNOWN;
};

export const getIntegrationStatusDisplayName = (status) => {
  switch (status) {
    case 'connected':
      return 'Connected';
    case 'disconnected':
      return 'Disconnected';
    case 'error':
      return 'Error';
    case 'pending':
      return 'Pending';
    default:
      return 'Unknown';
  }
};

// General Utilities
export const formatFieldName = (fieldName) => {
  return fieldName
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleDateString();
  } catch {
    return 'Invalid Date';
  }
};

export const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleString();
  } catch {
    return 'Invalid Date';
  }
};

export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return error.response.data?.message || error.response.statusText || 'Server error';
  } else if (error.request) {
    // Network error
    return 'Network error. Please check your connection.';
  } else {
    // Other error
    return error.message || 'An unexpected error occurred';
  }
};

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
    return false;
  }
};
