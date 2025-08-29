// Shared tooltip utilities for consistent styling across chart types

// Calculation method display names mapping
export const getCalculationDisplayName = (calculationKey) => {
  const displayNames = {
    'cvr': 'Conversion',
    'avg_rate': 'Mean',
    'ecn_ecd': 'Events / Events ',
    'ecn_ucd': 'Events / Users',
    'event_count_denominator': 'Events ',
    'event_count_numerator': 'Events ',
    'total_users': 'Total Users',
    'ucn_ecd': 'Users / Events ',
    'ucn_ucd': 'Users / Users',
    'user_count_denominator': 'Users',
    'user_count_numerator': 'Users'
  };
  
  return displayNames[calculationKey] || calculationKey;
};

export const getCalculationRelations = (calculationMethod) => {
  const baseRelations = {
    'cvr': ['user_count_numerator', 'total_users'],
    'avg_rate': ['event_count_numerator', 'total_users'], 
    'ecn_ecd': ['event_count_numerator', 'event_count_denominator'],
    'ecn_ucd': ['event_count_numerator', 'user_count_denominator'],
    'ucn_ecd': ['user_count_numerator', 'event_count_denominator'],
    'ucn_ucd': ['user_count_numerator', 'user_count_denominator'],
    'event_count_numerator': [],  // No additional fields when this is the primary metric
    'user_count_numerator': []    // No additional fields when this is the primary metric
  };

  if (calculationMethod === 'conversion' || calculationMethod === 'mean') {
    return {
      ...baseRelations,
      'avg_rate': ['event_count_numerator', 'total_users'],
      'ecn_ecd': ['event_count_numerator', 'total_users'],
      'ucn_ecd': ['user_count_numerator', 'total_users'],
      'event_count_numerator': ['total_users']
    };
  }
  
  return baseRelations;
};

export const standardTooltipStyle = {
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  borderColor: '#e5e7eb',
  borderWidth: 1,
  textStyle: { 
    color: '#374151', 
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif', 
    fontSize: 14 
  },
  padding: [12, 16],
  extraCssText: 'box-shadow: 0 10px 25px rgba(0,0,0,0.1); border-radius: 8px; backdrop-filter: blur(10px);'
};

export const generateAdditionalValues = (rowData, cellColumn) => {
  const calculationRelations = getCalculationRelations(rowData.calculation_method);
  const relatedFields = calculationRelations[cellColumn] || [];
  
  if (relatedFields.length === 0) return '';
  
  let additionalValues = `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(0,0,0,0.08);">`;
  relatedFields.forEach(field => {
    if (rowData[field] !== undefined && rowData[field] !== null) {
      const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const value = typeof rowData[field] === 'number' ? rowData[field].toLocaleString() : rowData[field];
      additionalValues += `
        <div style="padding: 3px 0; color: #6b7280; font-size: 13px; display: flex; justify-content: space-between;">
          <span style="opacity: 0.8;">• ${formattedField}:</span>
          <span style="font-weight: 500; color: #374151;">${value}</span>
        </div>`;
    }
  });
  additionalValues += `</div>`;
  
  return additionalValues;
};

export const formatTooltipValue = (value) => {
  return value != null ? Number(value).toLocaleString() : '0';
};

export const createStandardTooltipContent = (title, mainValue, cellColumn, additionalContent = '') => {
  const displayName = getCalculationDisplayName(cellColumn);
  return `<div style="min-width:200px;max-width:320px;line-height:1.4;font-size:14px;">
    <div style="color:#6b7280;margin-bottom:6px;font-size:13px;opacity:0.8;">${title}</div>
    <div style="color:#1f2937;font-weight:600;margin-bottom:4px;font-size:15px;">${displayName}: ${formatTooltipValue(mainValue)}</div>
    ${additionalContent}
  </div>`;
};

// For table tooltip content with enhanced styling matching Sunburst chart
export const createTableTooltipContent = (rowData, column) => {
  const calculationRelations = getCalculationRelations(rowData.calculation_method);
  const relatedFields = calculationRelations[column] || [];
  const displayName = getCalculationDisplayName(column);
  
  // Generate plain text content that will be styled by PrimeReact
  let tooltip = `${displayName}: ${formatTooltipValue(rowData[column])}`;
  
  if (relatedFields.length > 0) {
    tooltip += '\n\n'; // Add spacing
    relatedFields.forEach(field => {
      if (rowData[field] !== undefined && rowData[field] !== null) {
        const formattedField = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const value = typeof rowData[field] === 'number' ? rowData[field].toLocaleString() : rowData[field];
        tooltip += `• ${formattedField}: ${value}\n`;
      }
    });
  }
  
  return tooltip.trim();
};
