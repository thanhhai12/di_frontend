/**
 * Utility functions for Custom Event components
 */

/**
 * Format parameter names for display (convert snake_case to Title Case)
 * @param {string} paramName - Parameter name to format
 * @returns {string} Formatted parameter name
 */
export const formatParamName = (paramName) => {
  if (!paramName || typeof paramName !== 'string') return paramName;
  
  return paramName
    .trim()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase());
};

/**
 * Process event data for display (normalize created_by field)
 * @param {Array} events - Raw events data from API
 * @returns {Array} Processed events data
 */
export const processEventsData = (events) => {
  if (!Array.isArray(events)) return [];
  
  return events.map(event => ({
    ...event,
    created_by_display: event.created_by && typeof event.created_by === "object" 
      ? (event.created_by.email || event.created_by.username || event.created_by.id || "-")
      : (event.created_by || "-")
  }));
};

/**
 * Filter events by current user
 * @param {Array} events - Events to filter
 * @param {boolean} showMyEvents - Whether to filter by current user
 * @param {Object} userProfile - Current user profile
 * @param {Object} currentUser - Current user from auth
 * @returns {Array} Filtered events
 */
export const filterEventsByUser = (events, showMyEvents, userProfile, currentUser) => {
  if (!showMyEvents || (!userProfile && !currentUser)) {
    return events;
  }

  const currentUserIdentifier = userProfile?.email || userProfile?.username || currentUser?.email || currentUser?.id;
  
  return events.filter(event => {
    const eventCreator = event.created_by && typeof event.created_by === "object" 
      ? (event.created_by.email || event.created_by.username || event.created_by.id)
      : event.created_by;
    return eventCreator === currentUserIdentifier;
  });
};

/**
 * Generate unique options from parameter values, handling custom values
 * @param {Array} availableValues - Available parameter values
 * @param {string} filterValue - Current filter value
 * @returns {Array} Options for dropdown/multiselect
 */
export const generateParameterOptions = (availableValues = [], filterValue = "") => {
  let options = [...availableValues];
  
  // Add custom value option if filter value doesn't match any existing option
  if (filterValue && filterValue.trim() && 
      !availableValues.some(option => 
        option.label.toLowerCase() === filterValue.toLowerCase()
      )) {
    options.unshift({
      label: filterValue.trim(),
      value: filterValue.trim(),
      isCustom: true
    });
  }
  
  return options;
};

/**
 * Validate form data for custom event creation
 * @param {Object} formData - Form data to validate
 * @param {Object} selectedApp - Selected app data
 * @returns {Object} Validation errors object
 */
export const validateCustomEventForm = (formData, selectedApp) => {
  const errors = {};

  if (!formData.metricName?.trim()) {
    errors.metricName = "Event name is required";
  }

  if (!formData.startDate) {
    errors.startDate = "Start date is required";
  } else if (new Date(formData.startDate) > new Date()) {
    errors.startDate = "Start date cannot be in the future";
  }

  if (!formData.aggregationMethod) {
    errors.aggregationMethod = "Aggregation method is required";
  }

  if (!formData.eventName) {
    errors.eventName = "Event name is required";
  }

  // Event parameters are now required
  if (!formData.eventParameters || !Array.isArray(formData.eventParameters) || formData.eventParameters.length === 0) {
    errors.eventParameters = "At least one event parameter is required";
  }

  if (!selectedApp?.firebase_app_id) {
    errors.app = "Firebase App ID is required";
  }

  if (!selectedApp?.id) {
    errors.app = "App ID is required";
  }

  // Validate that each selected parameter has at least one value
  if (formData.eventParameters && formData.eventParameters.length > 0) {
    formData.eventParameters.forEach(param => {
      const values = formData.eventParamValues?.[param];
      if (!values || !Array.isArray(values) || values.length === 0) {
        errors[`param_${param}`] = `At least one value is required for ${formatParamName(param)}`;
      }
    });
  }

  return errors;
};

/**
 * Get missing required fields for form validation
 * @param {Object} formData - Form data to validate
 * @param {Object} selectedApp - Selected app data
 * @returns {string|null} Missing field message or null if all fields are valid
 */
export const getMissingRequiredFields = (formData, selectedApp) => {
  const missingFields = [];

  if (!formData.metricName?.trim()) {
    missingFields.push("Custom Event Name");
  }

  if (!formData.startDate) {
    missingFields.push("Start date");
  }

  if (!formData.aggregationMethod) {
    missingFields.push("Aggregation method");
  }

  if (!formData.eventName) {
    missingFields.push("Base Event");
  }

  if (!selectedApp?.firebase_app_id || !selectedApp?.id) {
    missingFields.push("App Selection");
  }

  if (!formData.eventParameters || !Array.isArray(formData.eventParameters) || formData.eventParameters.length === 0) {
    missingFields.push("Event Parameters");
  }

  // Check if event parameters have values
  if (formData.eventParameters && formData.eventParameters.length > 0) {
    const paramsWithoutValues = formData.eventParameters.filter(param => {
      const values = formData.eventParamValues?.[param];
      return !values || !Array.isArray(values) || values.length === 0;
    });

    if (paramsWithoutValues.length > 0) {
      missingFields.push(`Parameter values for ${paramsWithoutValues.map(p => formatParamName(p)).join(', ')}`);
    }
  }

  if (missingFields.length === 0) {
    return null;
  }

  if (missingFields.length === 1) {
    return `${missingFields[0]} is required`;
  }

  return `${missingFields.slice(0, -1).join(', ')} and ${missingFields[missingFields.length - 1]} are required`;
};

/**
 * Create aggregation options for dropdown
 * @returns {Array} Aggregation method options
 */
export const getAggregationOptions = () => [
  { label: "Event Count", value: "event_count" },
  { label: "User Count", value: "user_count" },
];

/**
 * Get severity for status tags
 * @param {boolean} isActive - Whether the item is active
 * @returns {string} PrimeReact severity value
 */
export const getStatusSeverity = (isActive) => isActive ? "success" : "danger";

/**
 * Get severity for report status tags
 * @param {boolean} isNewMetric - Whether it's a new metric
 * @returns {string} PrimeReact severity value
 */
export const getReportStatusSeverity = (isNewMetric) => isNewMetric ? "warning" : "success";

/**
 * Get aggregation method display text
 * @param {string} agg - Aggregation method value
 * @returns {string} Display text
 */
export const getAggregationMethodText = (agg) => {
  switch (agg) {
    case "user_count":
      return "User Count";
    case "event_count":
      return "Event Count";
    default:
      return agg || "-";
  }
};

/**
 * Get aggregation method severity for tags
 * @param {string} agg - Aggregation method value
 * @returns {string} PrimeReact severity value
 */
export const getAggregationMethodSeverity = (agg) => {
  return agg === "user_count" ? "info" : "primary";
};
