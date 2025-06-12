/*
  Badge component to display platform information with icons.
  Supports Android, iOS, and a default unknown platform.
*/
import React from "react";
import PropTypes from 'prop-types';

const PlatformBadge = ({ platform }) => {
  const getPlatformColor = (platformType) => {
    switch (platformType) {
      case 'ANDROID':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'IOS':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  const getPlatformIcon = (platformType) => {
    switch (platformType) {
      case 'ANDROID':
        return (
          <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993.0001.5511-.4482.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4482.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.2439 13.8533 7.5787 12 7.5787s-3.5902.6652-5.1367 1.8294L4.841 5.9055a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.343 14.6589 0 18.761h24c-.343-4.1021-2.689-7.5743-6.1185-9.4396" />
          </svg>
        );
      case 'IOS':
        return (
          <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.41-1.09-.47-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.41C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.78 1.18-.19 2.31-.89 3.51-.84 1.54.07 2.7.61 3.44 1.57-3.14 1.88-2.29 5.13.89 6.41-.65 1.29-1.51 2.58-2.92 4.05zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.32 2.32-1.89 4.27-3.74 4.25z" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPlatformColor(
        platform
      )}`}
    >
      {getPlatformIcon(platform)}
      {platform === 'ANDROID' ? 'Android' : platform === 'IOS' ? 'iOS' : platform}
    </span>
  );
};

PlatformBadge.propTypes = {
  platform: PropTypes.oneOf(['ANDROID', 'IOS']).isRequired,
};

export default PlatformBadge;
