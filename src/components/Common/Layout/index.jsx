import React from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';

/**
 * Standardized page header component
 */
export const PageHeader = ({ 
  title, 
  subtitle, 
  icon, 
  actions = [], 
  breadcrumbs = [],
  className = ""
}) => {
  return (
    <div className={`mb-6 ${className}`}>
      {breadcrumbs.length > 0 && (
        <nav className="mb-2">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            {breadcrumbs.map((crumb, index) => (
              <li key={index} className="flex items-center">
                {index > 0 && <i className="pi pi-angle-right mx-2" />}
                {crumb.href ? (
                  <a href={crumb.href} className="hover:text-blue-600">
                    {crumb.label}
                  </a>
                ) : (
                  <span className={index === breadcrumbs.length - 1 ? 'text-gray-900 font-medium' : ''}>
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {icon && (
            <div className="bg-blue-500 p-3 rounded-lg">
              <i className={`${icon} text-white text-xl`} />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
          </div>
        </div>
        
        {actions.length > 0 && (
          <div className="flex items-center space-x-2">
            {actions.map((action, index) => (
              <Button
                key={index}
                {...action}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Standardized page container with consistent spacing
 */
export const PageContainer = ({ 
  children, 
  className = "",
  fluid = false 
}) => {
  return (
    <div className={`${fluid ? 'w-full' : 'container mx-auto'} px-4 py-6 ${className}`}>
      {children}
    </div>
  );
};

/**
 * Standardized content card
 */
export const ContentCard = ({ 
  title, 
  subtitle,
  children, 
  actions = [],
  loading = false,
  className = "",
  ...cardProps 
}) => {
  const header = (title || subtitle || actions.length > 0) ? (
    <div className="flex items-center justify-between mb-4">
      <div>
        {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
        {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
      </div>
      {actions.length > 0 && (
        <div className="flex items-center space-x-2">
          {actions.map((action, index) => (
            <Button
              key={index}
              size="small"
              {...action}
            />
          ))}
        </div>
      )}
    </div>
  ) : null;

  return (
    <Card 
      className={`shadow-sm ${className}`}
      {...cardProps}
    >
      {header}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <i className="pi pi-spin pi-spinner text-2xl text-blue-500" />
        </div>
      ) : (
        children
      )}
    </Card>
  );
};

/**
 * Standardized section divider
 */
export const SectionDivider = ({ 
  title, 
  className = "" 
}) => {
  return (
    <Divider align="left" className={className}>
      {title && <span className="text-gray-600 font-medium">{title}</span>}
    </Divider>
  );
};

/**
 * Standardized empty state component
 */
export const EmptyState = ({ 
  icon = "pi pi-inbox",
  title = "No data available",
  message = "There's nothing to show here yet.",
  action,
  className = ""
}) => {
  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="mb-4">
        <i className={`${icon} text-4xl text-gray-400`} />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-6">{message}</p>
      {action && action}
    </div>
  );
};

/**
 * Standardized error state component
 */
export const ErrorState = ({ 
  title = "Something went wrong",
  message = "We encountered an error while loading this content.",
  onRetry,
  className = ""
}) => {
  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="mb-4">
        <i className="pi pi-exclamation-triangle text-4xl text-red-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-6">{message}</p>
      {onRetry && (
        <Button
          label="Try Again"
          icon="pi pi-refresh"
          onClick={onRetry}
          className="p-button-outlined"
        />
      )}
    </div>
  );
};
