/**
 * SQL Templates for Custom Event Analytics
 * Generates BigQuery SQL queries for custom event metrics
 */

/**
 * Generates a complete SQL query for custom event analytics
 * @param {Object} params - Query parameters
 * @param {string} params.aggregationMethod - 'user_count' or 'event_count'
 * @param {string} params.eventName - The event name to filter by
 * @param {string} params.startDateString - Date string in YYYY-MM-DD format
 * @param {string} params.srcTableId - Full BigQuery table ID
 * @param {Array} params.eventParams - Array of event parameters with keys and values
 * @returns {string} Complete SQL query
 */
export const generateCustomEventSQL = ({
  aggregationMethod,
  eventName,
  startDateString,
  srcTableId,
  eventParams = []
}) => {
  // Determine the aggregation function based on method
  const aggregationFunc = aggregationMethod === "user_count" 
    ? "COUNT(DISTINCT user_pseudo_id)" 
    : "COUNT(*)";

  // Filter out parameters without values
  const validParams = eventParams.filter(param => 
    param.event_params_value && 
    Array.isArray(param.event_params_value) && 
    param.event_params_value.length > 0
  );

  if (validParams.length > 0) {
    return generateComplexSQL({
      aggregationFunc,
      eventName,
      startDateString,
      srcTableId,
      eventParams: validParams
    });
  } else {
    return generateSimpleSQL({
      aggregationFunc,
      eventName,
      startDateString,
      srcTableId
    });
  }
};

/**
 * Generates SQL query for events with parameter filtering
 * @param {Object} params - Query parameters
 * @returns {string} Complex SQL query with parameter extraction and filtering
 */
const generateComplexSQL = ({
  aggregationFunc,
  eventName,
  startDateString,
  srcTableId,
  eventParams
}) => {
  let sql = `WITH raw AS (\n`;
  sql += `  SELECT\n`;
  sql += `    r.*,\n`;
  sql += `    (\n`;
  sql += `      SELECT AS STRUCT\n`;
  
  // Build the event parameters extraction
  eventParams.forEach((param, index) => {
    const comma = index < eventParams.length - 1 ? "," : "";
    sql += `        MAX(IF(ep.key = '${param.event_params_key}', ep.value, NULL)) AS ${param.event_params_key}${comma}\n`;
  });
  
  sql += `      FROM UNNEST(r.event_params) AS ep\n`;
  sql += `    ) AS ep_map\n`;
  sql += `  FROM \`${srcTableId}\` r\n`;
  sql += `  WHERE\n`;
  sql += `    r.event_date = '${startDateString}'\n`;
  sql += `    AND r.event_name = '${eventName}'\n`;
  sql += `)\n`;
  sql += `SELECT ${aggregationFunc} FROM raw\n`;
  sql += `WHERE\n`;
  sql += `  1=1\n`;
  
  // Add parameter filters
  eventParams.forEach((param) => {
    if (param.event_params_value && param.event_params_value.length > 0) {
      const valuesStr = param.event_params_value.map(v => `'${v}'`).join(", ");
      sql += `  AND ep_map.${param.event_params_key} IN (${valuesStr})\n`;
    }
  });
  
  sql += `GROUP BY ALL`;
  return sql;
};

/**
 * Generates simple SQL query for events without parameter filtering
 * @param {Object} params - Query parameters
 * @returns {string} Simple SQL query
 */
const generateSimpleSQL = ({
  aggregationFunc,
  eventName,
  startDateString,
  srcTableId
}) => {
  return `SELECT ${aggregationFunc}\nFROM \`${srcTableId}\`\nWHERE\n  event_date = '${startDateString}'\n  AND event_name = '${eventName}'`;
};

/**
 * Validates SQL template parameters
 * @param {Object} params - Parameters to validate
 * @returns {Object} Validation result with isValid boolean and errors array
 */
export const validateSQLParams = (params) => {
  const errors = [];
  
  if (!params.aggregationMethod) {
    errors.push("Aggregation method is required");
  }
  
  if (!params.eventName) {
    errors.push("Event name is required");
  }
  
  if (!params.startDateString) {
    errors.push("Start date is required");
  }
  
  if (!params.srcTableId) {
    errors.push("Source table ID is required");
  }
  
  // Validate event parameters if provided
  if (params.eventParams && Array.isArray(params.eventParams)) {
    params.eventParams.forEach((param, index) => {
      if (!param.event_params_key) {
        errors.push(`Event parameter ${index + 1} is missing key`);
      }
      if (!param.event_params_value || !Array.isArray(param.event_params_value) || param.event_params_value.length === 0) {
        errors.push(`Event parameter "${param.event_params_key}" must have at least one value`);
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Helper function to format project ID for table naming
 * @param {string} projectId - Original project ID
 * @returns {string} Formatted project ID with underscores
 */
export const formatProjectIdForTable = (projectId) => {
  return projectId.replace(/-/g, "_");
};

/**
 * Helper function to build table ID
 * @param {string} projectId - App project ID
 * @returns {string} Complete BigQuery table ID
 */
export const buildTableId = (projectId) => {
  const formattedProjectId = formatProjectIdForTable(projectId);
  const environment = window.env?.ENVIRONMENT;
  const dataWarehouseProject = environment === 'DEV' ? 'iw-datawarehouse-dev' : 'iw-datawarehouse';
  return `${dataWarehouseProject}.int_ingame.int_events_${formattedProjectId}_unified`;
};
