import React, { useState } from "react";
import PropTypes from "prop-types";
import { Panel } from "primereact/panel";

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

CollapsiblePanel.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  initiallyCollapsed: PropTypes.bool,
  className: PropTypes.string,
  onToggle: PropTypes.func,
};

CollapsiblePanel.defaultProps = {
  initiallyCollapsed: false,
  className: "shadow-sm",
};

export default CollapsiblePanel;
