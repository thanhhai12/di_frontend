/**
 * Data transformation utilities for funnel configuration
 * Converts between SteppedEventParamSelector format and database format
 */

/**
 * Transform SteppedEventParamSelector format to database format
 * @param {Array} steps - Steps from SteppedEventParamSelector
 * @returns {Array} Steps in database format
 */
export const transformStepsToDB = (steps) => {
  if (!Array.isArray(steps)) return [];
  
  return steps.map((step, index) => ({
    event_name: step.eventName || "",
    step_index: index,
    event_params: (step.params || []).map(param => ({
      param: param.paramName || "",
      operator: param.condition || "em",
      value: Array.isArray(param.value) ? param.value : [param.value || ""]
    }))
  }));
};

/**
 * Transform database format to SteppedEventParamSelector format
 * @param {Array} steps - Steps from database
 * @returns {Array} Steps in SteppedEventParamSelector format
 */
export const transformStepsFromDB = (steps) => {
  if (!Array.isArray(steps)) return [];
  
  return steps.map(step => ({
    eventName: step.event_name || "",
    params: (step.event_params || []).map(param => ({
      paramName: param.param || "",
      condition: param.operator || "em",
      value: Array.isArray(param.value) ? param.value[0] || "" : param.value || ""
    }))
  }));
};

/**
 * Validate funnel data before saving
 * @param {Object} funnel - Funnel object to validate
 * @returns {Array} Array of error messages
 */
export const validateFunnelForSave = (funnel) => {
  const errors = [];
  
  if (!funnel.name?.trim()) {
    errors.push("Funnel name is required");
  }
  
  if (!funnel.steps?.length) {
    errors.push("At least one step is required");
  }
  
  // Validate each step
  (funnel.steps || []).forEach((step, index) => {
    if (!step.event_name) {
      errors.push(`Step ${index + 1}: Event name is required`);
    }
    
    // Validate parameters if they exist
    (step.event_params || []).forEach((param, paramIndex) => {
      if (param.param && !param.operator) {
        errors.push(`Step ${index + 1}, Parameter ${paramIndex + 1}: Operator is required`);
      }
      if (param.operator && !param.param) {
        errors.push(`Step ${index + 1}, Parameter ${paramIndex + 1}: Parameter name is required`);
      }
    });
  });
  
  return errors;
};

/**
 * Create a default funnel with proper structure
 * @param {number} index - Funnel index
 * @returns {Object} Default funnel object
 */
export const createDefaultFunnel = (index = 0) => ({
  name: `Funnel ${index + 1}`,
  index: index,
  funnel_type: "direct",
  steps: []
});

/**
 * Create a default step with proper structure
 * @returns {Object} Default step object
 */
export const createDefaultStep = () => ({
  event_name: "",
  step_index: 0,
  event_params: []
}); 