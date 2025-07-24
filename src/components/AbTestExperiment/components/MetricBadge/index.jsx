import React from 'react';

const MetricBadge = ({ 
  label, 
  value, 
  isBuiltIn, 
  onRemove, 
  disabled = false,
  removable = true 
}) => {
  const baseClasses = "inline-flex items-center gap-1 px-1 py-1 rounded-full text-xs font-medium";
  const colorClasses = isBuiltIn 
    ? 'bg-blue-100 text-blue-800 border border-blue-200' 
    : 'bg-purple-100 text-purple-800 border border-purple-200';
  
  const buttonColorClasses = isBuiltIn 
    ? 'hover:bg-blue-200 text-blue-600' 
    : 'hover:bg-purple-200 text-purple-600';

  return (
    <div className={`${baseClasses} ${colorClasses}`}>
      <span>{label || value}</span>
      {removable && onRemove && (
        <button
          type="button"
          onClick={() => onRemove(value)}
          className={`ml-1 mt-0.5 rounded-full transition-colors ${buttonColorClasses}`}
          disabled={disabled}
          title="Remove metric"
        >
          <i className="pi pi-times text-xs"></i>
        </button>
      )}
    </div>
  );
};

export default MetricBadge;
