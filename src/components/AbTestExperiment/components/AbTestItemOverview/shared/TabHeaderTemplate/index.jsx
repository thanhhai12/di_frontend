import React from "react";

/**
 * @typedef {Object} TabHeaderTemplateProps
 * @property {string} title - The main title text
 * @property {Array} badges - Array of badge objects with text, color, and aria-label
 */

/**
 * Reusable tab header template component
 * @param {TabHeaderTemplateProps} props - Component props
 * @returns {JSX.Element} Tab header template
 */
const TabHeaderTemplate = ({ title, badges = [] }) => (
  <div className="flex items-center gap-2 rounded-lg hover:text-blue-400 hover:bg-gray-100 dark:bg-gray-800 dark:hover:text-red-200">
    <span className="font-medium">{title}</span>
    {badges.map((badge, index) => (
      <span
        key={index}
        className={`${badge.color} rounded-full text-xs`}
        aria-label={badge.ariaLabel}
      >
        {badge.text}
      </span>
    ))}
  </div>
);

export default TabHeaderTemplate;