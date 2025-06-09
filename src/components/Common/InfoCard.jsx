import React from 'react';
import { Card } from 'primereact/card';

const InfoCard = ({
  title,
  subtitle,
  icon,
  children,
  className = '',
  footer,
  variant = 'default', // 'default', 'success', 'warning', 'error', 'info'
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return 'border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800';
      case 'error':
        return 'border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800';
      case 'info':
        return 'border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800';
      default:
        return 'border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700';
    }
  };

  const getIconColor = () => {
    switch (variant) {
      case 'success':
        return 'text-green-600 dark:text-green-400';
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'error':
        return 'text-red-600 dark:text-red-400';
      case 'info':
        return 'text-blue-600 dark:text-blue-400';
      default:
        return 'text-indigo-600 dark:text-indigo-400';
    }
  };

  const header = (
    <div className="flex items-center gap-2 p-4 border-b border-gray-200 dark:border-gray-700">
      {icon && (
        <div className={`p-2 rounded-lg ${getVariantStyles()}`}>
          <i className={`${icon} text-2xl ${getIconColor()}`}></i>
        </div>
      )}
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );

  const cardFooter = footer && (
    <div className="p-2 border-t border-gray-200 dark:border-gray-700">
      {footer}
    </div>
  );

  return (
    <Card
      header={header}
      footer={cardFooter}
      className={`
        overflow-hidden
        transition-all
        duration-200
        ease-in-out
        hover:shadow-lg
        dark:shadow-gray-900/50
        ${getVariantStyles()}
        ${className}
      `}
    >
      <div className="text-gray-600 dark:text-gray-300">
        {children}
      </div>
    </Card>
  );
};

export default InfoCard;