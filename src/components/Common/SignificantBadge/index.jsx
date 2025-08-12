import { Chip } from "primereact/chip";
import { Tooltip } from "primereact/tooltip";
import "./style.css";

/**
 * SignificantBadge component for displaying statistical significance status
 * @param {Object} props - Component props
 * @param {boolean} props.isSignificant - Whether the result is statistically significant
 * @param {number} [props.pValue] - P-value to show in tooltip when showPValue is true
 * @param {boolean} [props.showPValue=false] - Whether to show P-value in tooltip on hover
 * @param {Array<string>} [props.colors=['#52b788', '#e63946']] - Colors for [significant, insignificant] states
 * @param {boolean} [props.iconOnly=false] - Whether to show only the icon without text
 * @param {string} [props.significantText='SIGNIFICANT'] - Text to show for significant results
 * @param {string} [props.insignificantText='INSIGNIFICANT'] - Text to show for insignificant results
 * @param {string} [props.className=''] - Additional CSS classes
 * @param {Object} [props.style={}] - Additional inline styles
 * @param {string} [props.size='normal'] - Size of the badge ('small', 'normal', 'large')
 * @returns {JSX.Element|null} SignificantBadge component or null if isSignificant is null/undefined
 */
const SignificantBadge = ({
  isSignificant,
  pValue,
  showPValue = false,
  colors = ["#52b788", "#e63946"], // [significant, insignificant]
  iconOnly = false,
  significantText = "SIGNIFICANT",
  insignificantText = "INSIGNIFICANT",
  className = "",
  style = {},
  size = "normal",
}) => {
  // Don't render if significance is null or undefined
  if (isSignificant === null || isSignificant === undefined) {
    return null;
  }

  const isSignif = Boolean(isSignificant);
  const color = isSignif ? colors[0] : colors[1];
  const icon = isSignif ? "pi pi-check-circle" : "pi pi-times-circle";
  const text = isSignif ? significantText : insignificantText;

  // Background and text color classes
  const colorClasses = isSignif 
    ? "significant-green" 
    : "significant-red";

  // Size-specific styles
  const sizeStyles = {
    small: {
      fontSize: "0.625rem",
      padding: "0rem 0.5rem",
    },
    normal: {
      fontSize: "1rem",
      padding: "0.25rem 0.75rem",
    },
    large: {
      fontSize: "1.375rem",
      padding: "0.375rem 1rem",
    },
  };

  const chipStyle = {
    fontWeight: "semibold",
    border: "none",
    ...sizeStyles[size],
    ...style,
  };

  const chipClassName = `significant-badge ${colorClasses} ${iconOnly ? 'icon-only' : ''} ${className}`;

  // Generate unique ID for tooltip target
  const tooltipId = `significant-badge-${Math.random().toString(36).substr(2, 9)}`;
  
  // Tooltip content for P-value
  const tooltipContent = showPValue && pValue !== undefined && pValue !== null 
    ? `P-value: ${typeof pValue === 'number' ? pValue.toFixed(4) : pValue}`
    : text;

  if (iconOnly) {
    return (
      <>
        {showPValue && (
          <Tooltip 
            target={`.${tooltipId}`} 
            content={tooltipContent}
            position="top"
          />
        )}
        <i
          className={`${icon} ${chipClassName} ${showPValue ? tooltipId : ''}`}
          style={{
            fontSize: sizeStyles[size].fontSize,
            ...style,
          }}
          title={!showPValue ? text : undefined}
        />
      </>
    );
  }

  return (
    <>
      {showPValue && (
        <Tooltip 
          target={`.${tooltipId}`} 
          content={tooltipContent}
          position="top"
        />
      )}
      <Chip 
        label={text} 
        icon={icon} 
        className={`${chipClassName} ${showPValue ? tooltipId : ''}`} 
        style={chipStyle} 
      />
    </>
  );
};

export default SignificantBadge;
