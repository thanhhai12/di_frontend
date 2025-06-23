import React from 'react';
import PropTypes from 'prop-types';

/**
 * SectionHeader - A reusable component for section headers with icons
 * @param {Object} props - Component props
 * @param {string} props.title - The section title
 * @param {string} [props.icon] - PrimeIcons class for the icon
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} [props.children] - Additional content (like badges, buttons)
 * @param {string} [props.variant] - Visual variant ('default', 'primary', 'secondary')
 */
const SectionHeader = ({
  title,
  icon,
  className = '',
  children,
  variant = 'default'
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'text-blue-900 dark:text-blue-100';
      case 'secondary':
        return 'text-gray-700 dark:text-gray-300';
      default:
        return 'text-gray-900 dark:text-gray-100';
    }
  };

  const getIconColor = () => {
    switch (variant) {
      case 'primary':
        return 'text-blue-600 dark:text-blue-400';
      case 'secondary':
        return 'text-gray-600 dark:text-gray-400';
      default:
        return 'text-indigo-600 dark:text-indigo-400';
    }
  };

  return (
    <div className={`mb-4 ${className}`}>
      <h3 className={`text-lg font-semibold flex items-center ${getVariantStyles()}`}>
        {icon && (
          <i className={`${icon} mr-2 ${getIconColor()}`} />
        )}
        <span className="flex-1">{title}</span>
        {children && (
          <div className="ml-auto">
            {children}
          </div>
        )}
      </h3>
    </div>
  );
};

SectionHeader.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.string,
  className: PropTypes.string,
  children: PropTypes.node,
  variant: PropTypes.oneOf(['default', 'primary', 'secondary']),
};

export default SectionHeader;
