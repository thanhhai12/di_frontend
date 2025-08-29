import { useState } from 'react';
import PropTypes from 'prop-types';
import SqlCodeBlock from '@/components/Common/CodeBlocks/SqlCodeBlock';
import JsonBlock from '@/components/Common/CodeBlocks/JsonBlock';

const IntegrationStatusCard = ({ 
  title, 
  description, 
  status, 
  checkType,
  isActive,
  lookBackDays,
  priority,
  executedQuery,
  details,
  isHighlighted = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const isSuccess = status === 'Success' || status === true;
  return (
    <div className={`transition-all duration-500 rounded-lg p-4 hover:shadow-md ${
      isHighlighted 
        ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-400 dark:border-blue-500 shadow-lg scale-[1.01]' 
        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
    }`}>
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

            {/* Quick failure reason badge */}
            {!isSuccess && details?.evaluation_method === 'EXISTS_IN_LIST' && !details?.found_in_results && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
                ID Mismatch
              </span>
            )}

            {!isSuccess && details?.evaluation_method === 'COUNT_GT_ZERO' && details?.count_value === 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
                Zero Count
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
          <div className="space-y-4">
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

            {/* Enhanced Failure Analysis for EXISTS_IN_LIST checks */}
            {!isSuccess && details?.evaluation_method === 'EXISTS_IN_LIST' && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-red-800 dark:text-red-200 mb-2">
                      Platform Identifier Mismatch Detected
                    </h4>
                    
                    {/* Platform Identifiers */}
                    <div className="mb-3">
                      <p className="text-xs font-medium text-red-700 dark:text-red-300 mb-2">
                        Expected Platform Identifiers:
                      </p>
                      <div className="space-y-1">
                        {details.platform_identifiers && Object.entries(details.platform_identifiers).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between text-xs bg-white dark:bg-red-900/30 rounded px-2 py-1">
                            <span className="font-mono text-red-600 dark:text-red-400">{key}:</span>
                            <span className="font-mono text-red-800 dark:text-red-200 truncate max-w-48" title={value}>
                              {value || 'null'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sample Results */}
                    {details.sample_results && details.sample_results.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-red-700 dark:text-red-300 mb-2">
                          Found in Database ({details.total_results_count} total records):
                        </p>
                        <div className="space-y-1">
                          {details.sample_results.slice(0, 3).map((result, index) => (
                            <div key={index} className="text-xs bg-white dark:bg-red-900/30 rounded px-2 py-1">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-red-600 dark:text-red-400">
                                  {Object.keys(result).filter(k => k !== 'value')[0]}:
                                </span>
                                <span className="font-mono text-red-800 dark:text-red-200 truncate max-w-48" 
                                      title={Object.values(result).filter((v, i) => Object.keys(result)[i] !== 'value')[0]}>
                                  {Object.values(result).filter((v, i) => Object.keys(result)[i] !== 'value')[0]}
                                </span>
                              </div>
                              <div className="text-right text-gray-600 dark:text-gray-400">
                                Count: {result.value}
                              </div>
                            </div>
                          ))}
                          {details.total_results_count > 3 && (
                            <div className="text-xs text-red-600 dark:text-red-400 text-center py-1">
                              ... and {details.total_results_count - 3} more records
                            </div>
                          )}
                        </div>
                      </div>
                    )}                    {/* Recommendation */}
                    <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
                      <p className="text-xs font-medium text-yellow-800 dark:text-yellow-200">
                        💡 <span className="font-semibold">Fix Recommendation:</span>
                      </p>
                      <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                        Update the platform configuration to use one of the Firebase App IDs found in the database, 
                        or verify that the correct data is being populated in the source table.
                      </p>
                      
                      {/* Quick Fix Actions */}
                      {details.sample_results && details.sample_results.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-yellow-200 dark:border-yellow-700">
                          <p className="text-xs font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                            Quick Fix Options:
                          </p>
                          <div className="space-y-1">
                            {details.sample_results.slice(0, 2).map((result, index) => {
                              const appId = Object.values(result).filter((v, i) => Object.keys(result)[i] !== 'value')[0];
                              return (
                                <button
                                  key={index}
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(appId);
                                    // You could also emit an event or call a parent function to update the platform config
                                  }}
                                  className="flex items-center justify-between w-full px-2 py-1 text-xs bg-yellow-100 dark:bg-yellow-900/30 hover:bg-yellow-200 dark:hover:bg-yellow-900/50 border border-yellow-300 dark:border-yellow-700 rounded transition-colors duration-200"
                                  title="Click to copy this Firebase App ID"
                                >
                                  <span className="font-mono truncate text-yellow-800 dark:text-yellow-200">
                                    {appId}
                                  </span>
                                  <div className="flex items-center space-x-1 ml-2">
                                    <span className="text-yellow-600 dark:text-yellow-400">
                                      ({result.value} records)
                                    </span>
                                    <svg className="w-3 h-3 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Enhanced Success Analysis for EXISTS_IN_LIST checks */}
            {isSuccess && details?.evaluation_method === 'EXISTS_IN_LIST' && details?.matching_column && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-green-800 dark:text-green-200 mb-1">
                      Platform Successfully Matched
                    </h4>
                    <div className="text-xs text-green-700 dark:text-green-300">
                      <span className="font-medium">Matched by:</span> {details.matching_column} = {details.platform_value}
                    </div>
                    {details.total_results_count && (
                      <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                        Found in {details.total_results_count} total database records
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}            {/* Check Results Details */}
            {details && (
              <div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  Check Details
                </h4>
                
                {/* Evaluation Method Badge */}
                {details.evaluation_method && (
                  <div className="mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                      Method: {details.evaluation_method}
                    </span>
                    {details.total_results_count !== undefined && (
                      <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                        ({details.total_results_count} records found)
                      </span>
                    )}
                  </div>
                )}

                {/* COUNT_GT_ZERO specific details */}
                {details.evaluation_method === 'COUNT_GT_ZERO' && (
                  <div className={`p-3 rounded-lg border ${
                    isSuccess 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                      : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Count Value:</span>
                      <span className={`text-lg font-bold ${
                        isSuccess ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
                      }`}>
                        {details.count_value !== undefined ? details.count_value : 'N/A'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {details.count_value > 0 ? '✓ Count is greater than zero' : '✗ Count must be greater than zero'}
                    </div>
                  </div>
                )}

                {/* VALUE_GT_THRESHOLD specific details */}
                {details.evaluation_method === 'VALUE_GT_THRESHOLD' && (
                  <div className={`p-3 rounded-lg border ${
                    isSuccess 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                      : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                  }`}>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Platform Value:</span>
                        <span className={`font-bold ${
                          details.platform_value > (details.threshold || 0) 
                            ? 'text-green-700 dark:text-green-300' 
                            : 'text-red-700 dark:text-red-300'
                        }`}>
                          {details.platform_value !== undefined ? details.platform_value : 'Not Found'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Threshold:</span>
                        <span className="text-gray-600 dark:text-gray-400">
                          {details.threshold !== undefined ? details.threshold : 0}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        {details.found_in_results ? '✓ Platform found in results' : '✗ Platform not found in results'}
                        {details.found_in_results && details.value_above_threshold !== undefined && (
                          <span className="ml-2">
                            {details.value_above_threshold ? '✓ Value above threshold' : '✗ Value below threshold'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}                {/* Raw Details (collapsed by default) */}
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-200">
                    View Technical Details
                  </summary>
                  <div className="mt-2">
                    <JsonBlock
                      value={JSON.stringify({
                        evaluation_method: details.evaluation_method,
                        total_results_count: details.total_results_count,
                        ...(details.count_value !== undefined && { count_value: details.count_value }),
                        ...(details.platform_value !== undefined && { platform_value: details.platform_value }),
                        ...(details.threshold !== undefined && { threshold: details.threshold }),
                        ...(details.found_in_results !== undefined && { found_in_results: details.found_in_results })
                      }, null, 2)}
                      onChange={() => {}} // Read-only
                      readOnly={true}
                      rows={6}
                      className="text-xs"
                      showLineNumbers={false}
                    />
                  </div>
                </details>
              </div>
            )}            
            {/* Executed Query */}
            {executedQuery && (
              <div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Executed Query
                </h4>
                <SqlCodeBlock 
                  sql={executedQuery}
                  showCopyButton={true}
                  showLineNumbers={true}
                  maxHeight={300}
                  className="text-xs"
                />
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
  isHighlighted: PropTypes.bool,
};

export default IntegrationStatusCard;