/**
 * PlatformBadge Component
 * Displays platform information with icons and consistent styling
 */

import React from 'react';
import PropTypes from 'prop-types';
import { getPlatformColor, getPlatformIcon, getPlatformDisplayName } from '../../utils';

const PlatformBadge = ({ platform, size = 'medium', showIcon = true, className = '' }) => {
  const sizeClasses = {
    small: 'px-2 py-0.5 text-xs',
    medium: 'px-2.5 py-0.5 text-xs',
    large: 'px-3 py-1 text-sm'
  };

  const iconSizeClasses = {
    small: 'w-3 h-3 mr-1',
    medium: 'w-4 h-4 mr-1',
    large: 'w-5 h-5 mr-1.5'
  };

  if (!platform) {
    return (
      <span className={`inline-flex items-center rounded-full font-medium bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 ${sizeClasses[size]} ${className}`}>
        Unknown
      </span>
    );
  }

  const icon = showIcon ? getPlatformIcon(platform) : null;
  const modifiedIcon = icon && React.cloneElement(icon, {
    className: iconSizeClasses[size]
  });

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${getPlatformColor(platform)} ${sizeClasses[size]} ${className}`}
      title={`${getPlatformDisplayName(platform)} Platform`}
    >
      {modifiedIcon}
      {getPlatformDisplayName(platform)}
    </span>
  );
};

PlatformBadge.propTypes = {
  platform: PropTypes.string,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  showIcon: PropTypes.bool,
  className: PropTypes.string
};

export default PlatformBadge;
