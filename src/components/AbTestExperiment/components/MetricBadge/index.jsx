import React from "react";
import PropTypes from "prop-types";

const MetricBadge = ({
  label,
  value,
  type, // expects 'firebase_metric', 'manual_metric', or 'event_metric'
  onRemove,
  disabled = false,
  removable = true,
}) => {
  const baseClasses = "inline-flex items-center gap-1 px-1 py-1 rounded-full text-xs font-medium";
  let colorClasses = "";
  let iconClass = "";
  let buttonColorClasses = "";

  if (type === "firebase_metric") {
    colorClasses = "bg-orange-100 text-orange-800 border border-orange-200";
    iconClass = "pi pi-chart-line text-orange-600";
    buttonColorClasses = "hover:bg-orange-200 text-orange-600";
  } else if (type === "manual_metric") {
    colorClasses = "bg-green-100 text-green-800 border border-green-200";
    iconClass = "pi pi-cog text-green-600";
    buttonColorClasses = "hover:bg-green-200 text-green-600";
  } else if (type === "event_metric") {
    colorClasses = "bg-purple-100 text-purple-800 border border-purple-200";
    iconClass = "pi pi-mobile text-purple-600";
    buttonColorClasses = "hover:bg-purple-200 text-purple-600";
  } else {
    colorClasses = "bg-gray-100 text-gray-800 border border-gray-200";
    iconClass = "pi pi-question text-gray-600";
    buttonColorClasses = "hover:bg-gray-200 text-gray-600";
  }

  return (
    <div className={`${baseClasses} ${colorClasses}`}>
      <i className={`text-sm ${iconClass}`}></i>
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

MetricBadge.propTypes = {
  label: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  type: PropTypes.oneOf(['firebase_metric', 'manual_metric', 'event_metric']),
  onRemove: PropTypes.func,
  disabled: PropTypes.bool,
  removable: PropTypes.bool,
};

MetricBadge.defaultProps = {
  disabled: false,
  removable: true,
};

export default MetricBadge;
