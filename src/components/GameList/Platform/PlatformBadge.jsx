/*
  Badge component to display platform information with icons.
  Supports Android, iOS, and a default unknown platform.
*/
import React from "react";

const PlatformBadge = ({ platform, size = "default" }) => {
  const platformStyles = {
    ANDROID: "bg-green-100 text-green-800 border-green-200",
    IOS: "bg-blue-100 text-blue-800 border-blue-200",
    UNKNOWN: "bg-gray-100 text-gray-800 border-gray-200",
  };

  const sizeStyles = {
    small: "text-xs px-2 py-0.5",
    default: "text-sm px-3 py-1",
    large: "text-base px-4 py-1.5",
  };

  const iconSizes = {
    small: "w-3 h-3",
    default: "w-4 h-4",
    large: "w-5 h-5",
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case "ANDROID":
        return (
          <svg className={`${iconSizes[size]} mr-1.5`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
            <path
              fill="#7cb342"
              d="M12 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM40 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM22 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40zM30 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40z"
            ></path>
            <path
              fill="#7cb342"
              d="M14 18v15c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V18H14zM24 8c-6 0-9.7 3.6-10 8h20C33.7 11.6 30 8 24 8zM20 13.6c-.6 0-1-.4-1-1 0-.6.4-1 1-1s1 .4 1 1C21 13.1 20.6 13.6 20 13.6zM28 13.6c-.6 0-1-.4-1-1 0-.6.4-1 1-1s1 .4 1 1C29 13.1 28.6 13.6 28 13.6z"
            ></path>
            <path
              fill="#7cb342"
              d="M28.3 10.5c-.2 0-.4-.1-.6-.2-.5-.3-.6-.9-.3-1.4l1.7-2.5c.3-.5.9-.6 1.4-.3.5.3.6.9.3 1.4l-1.7 2.5C29 10.3 28.7 10.5 28.3 10.5zM19.3 10.1c-.3 0-.7-.2-.8-.5l-1.3-2.1c-.3-.5-.2-1.1.3-1.4.5-.3 1.1-.2 1.4.3l1.3 2.1c.3.5.2 1.1-.3 1.4C19.7 10 19.5 10.1 19.3 10.1z"
            ></path>
          </svg>
        );
      case "IOS":
        return (
          <svg className={`${iconSizes[size]} mr-1.5`} viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.78 1.18-.19 2.31-.89 3.51-.84 1.54.07 2.7.61 3.44 1.57-3.14 1.88-2.29 5.13.89 6.41-.65 1.29-1.52 2.58-2.92 3.05zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
          </svg>
        );
      default:
        return (
          <svg className={`${iconSizes[size]} mr-1.5`} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
          </svg>
        );
    }
  };

  const platformKey = platform ? platform.toUpperCase() : "UNKNOWN";
  const displayText = platform || "Unknown Platform";

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium border ${platformStyles[platformKey]} ${sizeStyles[size]}`}
    >
      {getPlatformIcon(platformKey)}
      {displayText}
    </span>
  );
};

export default PlatformBadge;
