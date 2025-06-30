import React from 'react';
import { Card } from 'primereact/card';
import PropTypes from 'prop-types';

const InfoCard = ({
  title,
  subtitle,
  icon,
  children,
  className = '',
  footer,
  variant = 'default', // 'default', 'success', 'warning', 'error', 'info'
  size = 'small', // 'small', 'medium', 'large'
  hoverable = false,
  loading = false,
  collapsible = false,
  collapsed = false,
  onToggleCollapse,
  actions,
  badge,
  headerClassName = '',
  contentClassName = '',
  footerClassName = '',
}) => {  const getVariantStyles = () => {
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

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          padding: 'p-2 sm:p-3',
          headerPadding: 'p-2 sm:p-3',
          footerPadding: 'p-2 sm:p-3',
          iconSize: 'p-1 text-base',
          titleSize: 'text-sm sm:text-base',
          subtitleSize: 'text-xs',
        };
      case 'large':
        return {
          padding: 'p-4 sm:p-5',
          headerPadding: 'p-4 sm:p-5',
          footerPadding: 'p-4 sm:p-5',
          iconSize: 'p-3 text-xl',
          titleSize: 'text-lg sm:text-xl',
          subtitleSize: 'text-sm',
        };
      default: // medium
        return {
          padding: 'p-3 sm:p-4',
          headerPadding: 'p-3 sm:p-4',
          footerPadding: 'p-3 sm:p-4',
          iconSize: 'p-2 text-lg',
          titleSize: 'text-base sm:text-lg',
          subtitleSize: 'text-xs',
        };
    }
  };

  const sizeStyles = getSizeStyles();

  const getBadgeStyles = () => {
    switch (variant) {
      case 'success':
        return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100';
      case 'error':
        return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100';
      case 'info':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
    }
  };  const header = (
    <div className={`flex items-center gap-3 ${sizeStyles.headerPadding} border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 ${headerClassName}`}>
      {icon && (
        <div className={`${sizeStyles.iconSize} rounded-xl shadow-sm ${getVariantStyles()}`}>
          <i className={`${icon} ${sizeStyles.iconSize.includes('text-lg') ? 'text-lg' : sizeStyles.iconSize.includes('text-2xl') ? 'text-2xl' : 'text-xl'} ${getIconColor()}`}></i>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className={`font-semibold text-gray-900 dark:text-gray-100 truncate ${sizeStyles.titleSize}`}>
            {title}
          </h3>
          {badge && (
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getBadgeStyles()}`}>
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className={`mt-1 text-gray-600 dark:text-gray-400 line-clamp-2 ${sizeStyles.subtitleSize}`}>
            {subtitle}
          </p>
        )}
      </div>
      
      {/* Actions Section */}
      <div className="flex items-center gap-2">
        {actions && (
          <div className="flex items-center gap-1">
            {actions}
          </div>
        )}
        
        {collapsible && (
          <button
            onClick={onToggleCollapse}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label={collapsed ? "Expand" : "Collapse"}
          >
            <i className={`pi ${collapsed ? 'pi-chevron-down' : 'pi-chevron-up'} text-sm transition-transform duration-200`}></i>
          </button>
        )}
      </div>
    </div>
  );

  const cardFooter = footer && (
    <div className={`${sizeStyles.footerPadding} border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 ${footerClassName}`}>
      {footer}
    </div>
  );

  // Loading skeleton
  const LoadingSkeleton = () => (
    <div className="animate-pulse space-y-4">
      <div className="flex items-center gap-3">
        {icon && <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded-xl"></div>}
        <div className="flex-1">
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4 mb-2"></div>
          {subtitle && <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>}
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded"></div>
        <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-5/6"></div>
        <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-4/6"></div>
      </div>
    </div>
  );  return (
    <Card
      header={!collapsed ? header : null}
      footer={!collapsed && cardFooter}
      className={`
        overflow-hidden
        rounded-xl lg:rounded-2xl
        border
        transition-all
        duration-300
        ease-out
        shadow-lg
        dark:shadow-gray-900/30
        ${hoverable ? 'hover:shadow-xl hover:-translate-y-1 cursor-pointer' : ''}
        ${getVariantStyles()}
        ${className}
      `}
      pt={{
        root: { className: "p-0" },
        header: { className: "p-0" },
        content: { className: collapsed ? "hidden" : "p-0" },
        footer: { className: "p-0" },
      }}
    >
      {/* Collapsed Header */}
      {collapsed && (
        <div className={`flex items-center justify-between ${sizeStyles.headerPadding} bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-900`}>
          <div className="flex items-center gap-3">
            {icon && (
              <div className={`${sizeStyles.iconSize} rounded-xl shadow-sm ${getVariantStyles()}`}>
                <i className={`${icon} ${sizeStyles.iconSize.includes('text-lg') ? 'text-lg' : sizeStyles.iconSize.includes('text-2xl') ? 'text-2xl' : 'text-xl'} ${getIconColor()}`}></i>
              </div>
            )}
            <h3 className={`font-semibold text-gray-900 dark:text-gray-100 ${sizeStyles.titleSize}`}>
              {title}
            </h3>
            {badge && (
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getBadgeStyles()}`}>
                {badge}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {actions && (
              <div className="flex items-center gap-1">
                {actions}
              </div>
            )}
            
            {collapsible && (
              <button
                onClick={onToggleCollapse}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="Expand"
              >
                <i className="pi pi-chevron-down text-sm transition-transform duration-200"></i>
              </button>
            )}
          </div>
        </div>
      )}
      
      {/* Content */}
      {!collapsed && (
        <div className={`${sizeStyles.padding} text-gray-700 dark:text-gray-300 leading-relaxed ${contentClassName}`}>
          {loading ? <LoadingSkeleton /> : children}
        </div>
      )}
    </Card>
  );
};

// PropTypes for better development experience
InfoCard.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  icon: PropTypes.string,
  children: PropTypes.node,
  className: PropTypes.string,
  footer: PropTypes.node,
  variant: PropTypes.oneOf(['default', 'success', 'warning', 'error', 'info']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  hoverable: PropTypes.bool,
  loading: PropTypes.bool,
  collapsible: PropTypes.bool,
  collapsed: PropTypes.bool,
  onToggleCollapse: PropTypes.func,
  actions: PropTypes.node,
  badge: PropTypes.string,
  headerClassName: PropTypes.string,
  contentClassName: PropTypes.string,
  footerClassName: PropTypes.string,
};

export default InfoCard;