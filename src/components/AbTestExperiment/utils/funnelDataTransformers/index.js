/**
 * Data transformation utilities for funnel configuration
 * Uses API format as the standard frontend format for consistency
 */

// Helper functions for common transformations
const normalizeValue = (value) => Array.isArray(value) ? value : [value].filter(Boolean);
const normalizeArray = (arr) => Array.isArray(arr) ? arr : [];

/**
 * Transform between API format and SteppedEventParamSelector format
 * @param {Object} step - Step data
 * @param {string} fromFormat - Source format ('api' or 'selector')
 * @param {string} toFormat - Target format ('api' or 'selector')
 * @returns {Object} Transformed step data
 */
const transformStep = (step, fromFormat, toFormat) => {
  if (!step) return {};

  const formatMappings = {
    // API format: { event_name, step_index, event_params: [{ key, value, operator }] }
    // Selector format: { eventName, params: [{ paramName, condition, value }] }
    
    'api-to-selector': {
      eventName: step.event_name || "",
      params: normalizeArray(step.event_params).map(param => ({
        paramName: param.key || "",
        condition: param.operator || "em",
        value: Array.isArray(param.value) ? param.value.join(",") : param.value || "",
      })),
    },
    
    'selector-to-api': {
      event_name: step.eventName || "",
      step_index: step.step_index || 0,
      event_params: normalizeArray(step.params).map(param => ({
        key: param.paramName || "",
        value: param.value ? param.value.split(",").filter(v => v.trim()) : [],
        operator: param.condition || "em",
      })),
    },
  };

  const key = `${fromFormat}-to-${toFormat}`;
  return formatMappings[key] || step;
};

/**
 * Transform funnel data between different formats
 * @param {Array} funnels - Array of funnels
 * @param {string} fromFormat - Source format ('api' or 'selector')
 * @param {string} toFormat - Target format ('api' or 'selector')
 * @param {Object} options - Additional options
 * @returns {Array} Transformed funnels
 */
const transformFunnels = (funnels, fromFormat, toFormat, options = {}) => {
  if (!Array.isArray(funnels)) return [];

  return funnels.map((funnel, index) => {
    const existingFunnel = options.existingFunnels?.find((ef, efIndex) => 
      ef.id && (ef.name === funnel.name || efIndex === index)
    );

    const baseFunnel = {
      id: existingFunnel?.id,
      name: funnel.name || `Funnel ${index + 1}`,
      funnel_type: funnel.funnel_type || "S",
      index: existingFunnel?.index ?? index,
    };

    if (toFormat === 'api') {
      // Clean empty parameters for API format
      const cleanedSteps = normalizeArray(funnel.steps).map(step => ({
        ...step,
        event_params: normalizeArray(step.event_params).filter(param =>
          param.key?.trim() && param.operator?.trim()
        ),
      }));

      return {
        ...baseFunnel,
        experiment: options.experimentId,
        steps: cleanedSteps.map((step, stepIndex) => ({
          ...transformStep(step, fromFormat, 'api'),
          step_index: stepIndex,
        })),
      };
    }

    return {
      ...baseFunnel,
      steps: normalizeArray(funnel.steps).map(step => 
        transformStep(step, fromFormat, toFormat)
      ),
    };
  });
};

// Main export functions - simplified interface using API format as standard
export const transformFormDataToAPI = (funnelFormData, existingFunnels = []) => {
  if (!funnelFormData?.funnels) return [];
  // Form data is already in API format, just need to preserve IDs
  return transformFunnels(funnelFormData.funnels, 'api', 'api', { existingFunnels });
};

export const transformAPIResponseToFrontend = (apiFunnels) => {
  // API format is now the frontend format, so just return as-is
  return apiFunnels || [];
};

export const transformFrontendToAPIPayload = (frontendFunnels, experimentId) => {
  // Frontend format is now API format, just add experiment ID
  return transformFunnels(frontendFunnels, 'api', 'api', { experimentId });
};

export const transformExperimentDataToForm = (experimentFunnels) => {
  // API format is now the form format, so just return as-is
  return experimentFunnels || [];
};

// SteppedEventParamSelector conversions (only needed for UI component)
export const convertStepToSelectorFormat = (step) => 
  transformStep(step, 'api', 'selector');

export const convertSelectorToStepFormat = (selectorData) => 
  transformStep(selectorData, 'selector', 'api');

// Legacy functions for backward compatibility
export const transformStepsToDB = (steps) => {
  if (!Array.isArray(steps)) return [];
  return steps.map((step, index) => ({
    ...transformStep(step, 'selector', 'api'),
    step_index: index,
  }));
};

export const transformStepsFromDB = (steps) => {
  if (!Array.isArray(steps)) return [];
  return steps.map(step => transformStep(step, 'api', 'selector'));
};

// Validation and utility functions
export const validateFunnelForSave = (funnel) => {
  const errors = [];

  if (!funnel.name?.trim()) {
    errors.push("Funnel name is required");
  }

  if (!funnel.steps?.length) {
    errors.push("At least one step is required");
  }

  normalizeArray(funnel.steps).forEach((step, index) => {
    if (!step.event_name) {
      errors.push(`Step ${index + 1}: Event name is required`);
    }

    normalizeArray(step.event_params).forEach((param, paramIndex) => {
      if (param.key && !param.operator) {
        errors.push(`Step ${index + 1}, Parameter ${paramIndex + 1}: Operator is required`);
      }
      if (param.operator && !param.key) {
        errors.push(`Step ${index + 1}, Parameter ${paramIndex + 1}: Parameter name is required`);
      }
    });
  });

  return errors;
};

export const createDefaultFunnel = (index = 0) => ({
  name: `Funnel ${index + 1}`,
  index: index,
  funnel_type: "S",
  steps: [],
});

export const createDefaultStep = () => ({
  event_name: "",
  step_index: 0,
  event_params: [],
});
