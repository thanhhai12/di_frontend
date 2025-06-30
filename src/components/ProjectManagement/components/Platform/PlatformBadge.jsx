/**
 * PlatformBadge Component
 * Displays platform information with icons and consistent styling
 */

import React from 'react';
import PropTypes from 'prop-types';
import { getPlatformColor, getPlatformDisplayName } from '../../utils';

const PlatformBadge = ({ platform, size = 'medium', showIcon = true, className = '' }) => {
  const sizeClasses = {
    small: 'px-2 py-0.5 text-xs',
    medium: 'px-2.5 py-0.5 text-xs',
    large: 'px-3 py-1 text-sm'
  };

  const iconSizeClasses = {
    small: 'text-xs mr-1',
    medium: 'text-sm mr-1',
    large: 'text-base mr-1.5'
  };

  // Get PrimeIcon class based on platform
  const getPlatformIcon = (platformName) => {
    if (!platformName) return null;
    
    const normalizedPlatform = platformName.toLowerCase();
    
    switch (normalizedPlatform) {
      case 'android':
        return 'pi pi-android';
      case 'ios':
      case 'apple':
        return 'pi pi-apple';
      default:
        return 'pi pi-desktop'; // fallback for web/desktop platforms
    }
  };

  if (!platform) {
    return (
      <span className={`inline-flex items-center rounded-full font-medium bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 ${sizeClasses[size]} ${className}`}>
        Unknown
      </span>
    );
  }

  const iconClass = showIcon ? getPlatformIcon(platform) : null;

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${getPlatformColor(platform)} ${sizeClasses[size]} ${className}`}
      title={`${getPlatformDisplayName(platform)} Platform`}
    >
      {iconClass && (
        <i className={`${iconClass} ${iconSizeClasses[size]}`} />
      )}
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
