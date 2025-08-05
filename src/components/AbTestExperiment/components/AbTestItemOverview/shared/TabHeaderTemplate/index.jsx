import React from "react";
import { Button } from "primereact/button";

/**
 * @typedef {Object} TabHeaderTemplateProps
 * @property {string} title - The main title text
 * @property {Array} badges - Array of badge objects with text, color, and aria-label
 * @property {Function} [onEdit] - Edit button click handler
 * @property {Function} [onDelete] - Delete button click handler
 * @property {boolean} [showActions=true] - Whether to show action buttons
 * @property {boolean} [loading=false] - Loading state for buttons
 * @property {string} [icon] - Icon to display before the title (e.g., "pi pi-plus" for Add Funnels)
 * @property {string} [iconPosition="left"] - Position of the icon ("left" or "right")
 * @property {string} [className] - Additional CSS classes
 */

/**
 * Standardized tab header template component with consistent height and styling
 * @param {TabHeaderTemplateProps} props - Component props
 * @returns {JSX.Element} Tab header template
 */
const TabHeaderTemplate = ({
  title,
  badges = [],
  onEdit,
  onDelete,
  showActions = true,
  loading = false,
  icon,
  iconPosition = "left",
  className = "",
}) => {
  return (
    <div className={`flex items-center justify-between w-full h-4 px-2 hover:text-blue-400 dark:hover:text-blue-600 ${className}`}>
      {/* Left side: Icon and title */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {icon && iconPosition === "left" && <i className={`${icon} text-sm`}></i>}
        <span className="font-medium truncate text-sm">{title}</span>
        {badges.map((badge, index) => (
          <span
            key={index}
            className={`${badge.color} rounded-full text-xs px-2 py-0.5 whitespace-nowrap`}
            aria-label={badge.ariaLabel}
          >
            {badge.text}
          </span>
        ))}
      </div>
      
      {/* Right side: Action buttons or right icon */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {showActions && onEdit && (
          <Button
            icon="pi pi-pencil"
            className="p-button-text p-button-sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            disabled={loading}
            tooltip="Edit Funnel"
            tooltipOptions={{ position: "top" }}
            aria-label="Edit funnel"
          />
        )}
        {showActions && onDelete && (
          <Button
            icon="pi pi-times"
            className="p-button-text p-button-sm p-button-danger"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            disabled={loading}
            tooltip="Delete Funnel"
            tooltipOptions={{ position: "top" }}
            aria-label="Delete funnel"
          />
        )}
        {icon && iconPosition === "right" && <i className={`${icon} text-sm`}></i>}
      </div>
    </div>
  );
};

export default TabHeaderTemplate;
