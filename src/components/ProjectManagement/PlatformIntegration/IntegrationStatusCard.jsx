import React, { useState } from 'react';
import PropTypes from 'prop-types';

const IntegrationStatusCard = ({ 
  title, 
  description, 
  status, 
  checkType,
  isActive,
  lookBackDays,
  priority,
  executedQuery,
  details 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const isSuccess = status === 'Success' || status === true;

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <div className={`flex-shrink-0 w-3 h-3 rounded-full ${
              isSuccess ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
              {title}
            </h3>
          </div>
          
          {description && (
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
              {description}
            </p>
          )}
          
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              isSuccess 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
            }`}>
              {isSuccess ? 'Passed' : 'Failed'}
            </span>
            
            {checkType && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                {checkType}
              </span>
            )}
          </div>
        </div>
        
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex-shrink-0 ml-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
          aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
        >
          <svg 
            className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
      
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 animate-fadeIn">
          <div className="space-y-3">
            {/* Check Definition Details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="font-medium text-gray-500 dark:text-gray-400">Type:</span>
                <span className="ml-2 text-gray-900 dark:text-gray-100">{checkType || 'N/A'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-500 dark:text-gray-400">Active:</span>
                <span className="ml-2 text-gray-900 dark:text-gray-100">
                  {isActive !== undefined ? (isActive ? 'Yes' : 'No') : 'N/A'}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-500 dark:text-gray-400">Look Back:</span>
                <span className="ml-2 text-gray-900 dark:text-gray-100">
                  {lookBackDays !== undefined ? `${lookBackDays} days` : 'N/A'}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-500 dark:text-gray-400">Priority:</span>
                <span className="ml-2 text-gray-900 dark:text-gray-100">{priority || 'N/A'}</span>
              </div>
            </div>

            {/* Check Results Details */}
            {details && (
              <div>
                <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Results:</h4>
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded p-2">
                  <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {JSON.stringify(details, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* Executed Query */}
            {executedQuery && (
              <div>
                <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Query:</h4>
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded p-2 max-h-32 overflow-y-auto">
                  <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {executedQuery}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

IntegrationStatusCard.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  status: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]).isRequired,
  checkType: PropTypes.string,
  isActive: PropTypes.bool,
  lookBackDays: PropTypes.number,
  priority: PropTypes.number,
  executedQuery: PropTypes.string,
  details: PropTypes.object,
};

export default IntegrationStatusCard;