import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Form from '../../Common/Form';
import FormField from '../../Common/FormField';
import JsonBlock from '../../Common/JsonBlock';

const IntegrationConfig = ({ isOpen, onClose, onApply, checks = [] }) => {
  const [localChecks, setLocalChecks] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [selectedCheck, setSelectedCheck] = useState(null);
  const [showSqlEditor, setShowSqlEditor] = useState(false);

  useEffect(() => {
    if (checks.length > 0) {
      setLocalChecks(checks.map(check => ({
        ...check,
        originalLookBackDays: check.look_back_days,
        customLookBackDays: check.look_back_days || 1,
        originalSqlQuery: check.sql_query || '',
        customSqlQuery: check.sql_query || ''
      })));
    }
  }, [checks]);
  const handleLookBackDaysChange = (checkName, value) => {
    const newValue = Math.max(1, Math.min(7, parseInt(value) || 1));

    setLocalChecks(prev => prev.map(check =>
      check.name === checkName
        ? { ...check, customLookBackDays: newValue }
        : check
    ));

    setHasChanges(true);
  };

  const handleSqlChange = (checkName, value) => {
    setLocalChecks(prev => prev.map(check =>
      check.name === checkName
        ? { ...check, customSqlQuery: value }
        : check
    ));

    setHasChanges(true);
  };

  const handleEditSql = (check) => {
    setSelectedCheck(check);
    setShowSqlEditor(true);
  };

  const handleCloseSqlEditor = () => {
    setShowSqlEditor(false);
    setSelectedCheck(null);
  };
  const handleReset = () => {
    setLocalChecks(prev => prev.map(check => ({
      ...check,
      customLookBackDays: check.originalLookBackDays || 1,
      customSqlQuery: check.originalSqlQuery || ''
    })));
    setHasChanges(false);
  };
  const handleApply = (e) => {
    e.preventDefault();
    // Create configuration object for checks that have custom windows or SQL
    const customConfig = {};
    localChecks.forEach(check => {
      const hasLookBackChanges = check.customLookBackDays !== check.originalLookBackDays;
      const hasSqlChanges = check.customSqlQuery !== check.originalSqlQuery;

      if (hasLookBackChanges || hasSqlChanges) {
        customConfig[check.name] = {
          ...(hasLookBackChanges && { lookBackDays: check.customLookBackDays }),
          ...(hasSqlChanges && { sqlQuery: check.customSqlQuery })
        };
      }
    });

    onApply(customConfig);
    setHasChanges(false);
  };

  const getCheckTypeColor = (checkType) => {
    switch (checkType) {
      case 'CONFIG':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'BIGQUERY':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'API':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  }; const customFooter = (
    <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between space-x-3">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {hasChanges ? (
            <span className="flex items-center">
              <div className="h-2 w-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></div>
              You have unsaved changes
            </span>
          ) : (
            <span className="flex items-center">
              <div className="h-2 w-2 bg-gray-400 rounded-full mr-2"></div>
              No changes
            </span>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={!hasChanges}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600 shadow-sm"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600 shadow-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!hasChanges}
            className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-indigo-700 border border-transparent rounded-lg hover:from-indigo-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
  if (!isOpen) return null;

  return (
    <>      <Form
      title="Integration Check Configuration"
      onSubmit={handleApply}
      onClose={onClose}
      isModal={true}
      size="xl"
      showSubmit={false}
      footer={customFooter}
      className="max-h-[85vh]"
    >
      <div className="space-y-1 mb-6">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Configure lookback days and SQL queries for each integration check
        </p>
        <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <div className="h-2 w-2 bg-blue-500 rounded-full mr-1"></div>
            CONFIG
          </div>
          <div className="flex items-center">
            <div className="h-2 w-2 bg-green-500 rounded-full mr-1"></div>
            BIGQUERY
          </div>
          <div className="flex items-center">
            <div className="h-2 w-2 bg-yellow-500 rounded-full mr-1"></div>
            API
          </div>
        </div>
      </div>

      <div className="flex h-[calc(85vh-280px)] gap-6">
        {/* Left Panel - Checks List */}          <div className="flex-1 min-w-0">
          <div className="h-full overflow-y-auto pr-2">
            {localChecks.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No checks available</h3>
                <p className="text-gray-500 dark:text-gray-400">Configure your platform integrations to see available checks.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {localChecks.map((check, index) => (
                  <div
                    key={check.name}
                    className={`group relative bg-white dark:bg-gray-800 rounded-xl p-4 border transition-all duration-200 hover:shadow-md ${selectedCheck?.name === check.name
                        ? 'border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/20 shadow-lg'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate">
                            {check.name}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCheckTypeColor(check.check_type)}`}>
                            {check.check_type}
                          </span>
                          {check.priority && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300">
                              P{check.priority}
                            </span>
                          )}
                          {(check.customLookBackDays !== check.originalLookBackDays || check.customSqlQuery !== check.originalSqlQuery) && (
                            <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" title="Modified"></div>
                          )}
                        </div>

                        {check.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                            {check.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            {/* Lookback Days Input */}
                            <div className="flex items-center space-x-2">
                              <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                Days:
                              </label>
                              <input
                                type="number"
                                min="1"
                                max="7"
                                value={check.customLookBackDays}
                                onChange={(e) => handleLookBackDaysChange(check.name, e.target.value)}
                                className="w-16 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-gray-200 transition-colors duration-200"
                                disabled={check.check_type === 'CONFIG'}
                              />
                            </div>

                            {/* SQL Edit Button */}
                            {check.check_type === 'BIGQUERY' && (
                              <button
                                type="button"
                                onClick={() => handleEditSql(check)}
                                className="inline-flex items-center px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
                              >
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                </svg>
                                Edit SQL
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>          
        {/* Right Panel - SQL Editor */}
        <div className="w-96 border-l border-gray-200 dark:border-gray-700 pl-6">
          <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">SQL Editor</h3>
              {selectedCheck && (
                <span className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-32" title={selectedCheck.name}>
                  {selectedCheck.name}
                </span>
              )}
            </div>

            {selectedCheck ? (
              <div className="flex-1 min-h-0 flex flex-col">
                <div className="mb-2 flex-shrink-0">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                    SQL Query
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Edit the SQL query for this BigQuery check
                  </p>
                </div>

                <div className="flex-1 min-h-0 relative">
                  <textarea
                    value={selectedCheck.customSqlQuery}
                    onChange={(e) => handleSqlChange(selectedCheck.name, e.target.value)}
                    className="w-full h-full font-mono text-sm p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-gray-200 resize-none"
                    placeholder="SELECT * FROM your_table WHERE..."
                    style={{
                      tabSize: 2,
                      lineHeight: '1.4'
                    }}
                    spellCheck={false}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                  />

                  {/* Character count */}
                  <div className="absolute bottom-2 right-2 bg-white dark:bg-gray-800 px-2 py-1 rounded text-xs text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600">
                    {selectedCheck.customSqlQuery.length} chars
                  </div>
                </div>

                {/* SQL Editor Actions */}
                <div className="mt-3 flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          // Simple SQL formatting - add line breaks after common keywords
                          const formatted = selectedCheck.customSqlQuery
                            .replace(/\bSELECT\b/gi, '\nSELECT')
                            .replace(/\bFROM\b/gi, '\nFROM')
                            .replace(/\bWHERE\b/gi, '\nWHERE')
                            .replace(/\bGROUP BY\b/gi, '\nGROUP BY')
                            .replace(/\bORDER BY\b/gi, '\nORDER BY')
                            .replace(/\bHAVING\b/gi, '\nHAVING')
                            .replace(/\bJOIN\b/gi, '\nJOIN')
                            .replace(/\bUNION\b/gi, '\nUNION')
                            .trim();
                          handleSqlChange(selectedCheck.name, formatted);
                        } catch (e) {
                          console.error('Error formatting SQL:', e);
                        }
                      }}
                      className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                      Format
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedCheck.customSqlQuery);
                      }}
                      className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </button>
                  </div>

                  {selectedCheck.customSqlQuery !== selectedCheck.originalSqlQuery && (
                    <div className="flex items-center text-xs text-orange-600 dark:text-orange-400">
                      <div className="h-2 w-2 bg-orange-500 rounded-full mr-1 animate-pulse"></div>
                      Modified
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center">
                <div>
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Select a BigQuery Check</h3>
                  <p className="text-gray-500 dark:text-gray-400">Click "Edit SQL" on a BigQuery check to view and modify its SQL query.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Form>
    </>
  );
};

IntegrationConfig.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onApply: PropTypes.func.isRequired,
  checks: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    check_type: PropTypes.string.isRequired,
    look_back_days: PropTypes.number,
    sql_query: PropTypes.string,
    priority: PropTypes.number,
    is_active: PropTypes.bool,
  })),
};

export default IntegrationConfig;
