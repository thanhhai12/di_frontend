import React, { useState } from "react";
import { Panel } from "primereact/panel";

/**
 * @typedef {Object} CollapsiblePanelProps
 * @property {string} title - Panel title
 * @property {React.ReactNode} children - Panel content
 * @property {boolean} [initiallyCollapsed=false] - Whether panel is initially collapsed
 * @property {string} [className="shadow-sm"] - Additional CSS classes
 * @property {Function} [onToggle] - Callback when panel is toggled
 */

// Panel Header Template
const panelHeaderTemplate = (title) => (options) =>
  (
    <div
      className={`flex items-center gap-2 w-full cursor-pointer select-none bg-indigo-500 dark:bg-gray-800 p-2 ${
        options.collapsed ? "rounded-md" : "rounded-t-md"
      }`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (options.onTogglerClick) {
          // Create a proper event object that PrimeReact expects
          const event = {
            originalEvent: e,
            preventDefault: () => e.preventDefault(),
            stopPropagation: () => e.stopPropagation(),
            target: e.target,
            currentTarget: e.currentTarget,
          };
          options.onTogglerClick(event);
        }
      }}
    >
      <i
        className={`pi ${
          options.collapsed ? "pi-chevron-right" : "pi-chevron-down"
        } text-white transition-transform duration-100`}
      ></i>
      <span className="text-lg font-semibold text-white">{title}</span>
    </div>
  );

/**
 * CollapsiblePanel component for collapsible content panels
 * @param {CollapsiblePanelProps} props - Component props
 * @returns {JSX.Element} CollapsiblePanel component
 */
const CollapsiblePanel = ({
  title,
  children,
  initiallyCollapsed = false,
  className = "shadow-sm",
  onToggle,
  ...panelProps
}) => {
  const [isCollapsed, setIsCollapsed] = useState(initiallyCollapsed);

  const handleToggle = (e) => {
    setIsCollapsed(e.value);
    if (onToggle) {
      onToggle(e);
    }
  };

  return (
    <Panel
      headerTemplate={panelHeaderTemplate(title)}
      collapsed={isCollapsed}
      toggleable
      onToggle={handleToggle}
      className={className}
      {...panelProps}
    >
      {children}
    </Panel>
  );
};

export default CollapsiblePanel;
