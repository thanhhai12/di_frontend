import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { projectListApi } from '../Shared/api';
import PlatformBadge from '../Platform/PlatformBadge';
import IntegrationStatusCard from './IntegrationStatusCard';

const IntegrationOverview = ({ platform, isOpen, onClose }) => {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningChecks, setRunningChecks] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [window, setWindow] = useState(1);
  const [showConfig, setShowConfig] = useState(false);  const CACHE_TIMEOUT = 5 * 60 * 1000; // 5 minutes in milliseconds

  const getCacheKey = useCallback(() => {
    if (!platform || platform.id === null || platform.id === undefined) {
      return null;
    }
    return `integration_status_${platform.id}_${window}`;
  }, [platform, window]);

  const getCachedData = useCallback(() => {
    const key = getCacheKey();
    if (!key) return null;
    const cachedData = localStorage.getItem(key);
    if (!cachedData) return null;

    try {
      const { data, timestamp } = JSON.parse(cachedData);
      if (Date.now() - timestamp <= CACHE_TIMEOUT) {
        return data;
      }
    } catch (e) {
      console.error('Error parsing cached data:', e);
    }
    return null;
  }, [getCacheKey]);

  const setCachedData = useCallback((data) => {
    const key = getCacheKey();
    if (!key) return;
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          data,
          timestamp: Date.now(),
        })
      );
    } catch (e) {
      console.error('Error caching data:', e);
    }
  }, [getCacheKey]);
  const fetchIntegrationStatus = async (forceFetch = false) => {
    setLoading(true);
    setError(null);

    try {
      if (!forceFetch) {
        const cachedData = getCachedData();
        if (cachedData) {
          setChecks(cachedData);
          setLastUpdated(new Date());
          setLoading(false);
          return;
        }
      }      const response = await projectListApi.platforms.getIntegrationStatus(platform.id, window);
      setChecks(response);
      setLastUpdated(new Date());
      setCachedData(response);
    } catch (err) {
      setError(err.message || 'Failed to fetch integration status');
    } finally {
      setLoading(false);
    }
  };
  const runAllChecks = async () => {
    setRunningChecks(true);
    setError(null);

    try {
      // Clear cache for this platform and window
      const key = getCacheKey();
      if (key) {
        localStorage.removeItem(key);
      }      // Make a fresh API call to run all checks
      const response = await projectListApi.platforms.runIntegrationChecks(platform.id, window);
      
      setChecks(response);
      setLastUpdated(new Date());
      setCachedData(response);
    } catch (err) {
      setError(err.message || 'Failed to run integration checks');
    } finally {
      setRunningChecks(false);
    }
  };
  useEffect(() => {
    if (platform && isOpen) {
      fetchIntegrationStatus();
    }
  }, [platform, window, Boolean(isOpen)]);
  const getCheckDescription = (check) => {
    // Use the description from the backend if available, otherwise fall back to hardcoded descriptions
    if (check.description) {
      return check.description;
    }
    
    const descriptions = {
      'Basic Configuration': 
        'Verifies that all required application identifiers (app_id, app_bundle_id, app_bundle_id_v2, platform, firebase_app_id) are properly configured.',
      'Table: dim_app_info exists data for current app': 
        'Checks if the dimension table for app information contains data for this application.',
      'Table: user_event_timeline exists data for current app': 
        'Verifies that user event timeline data is being collected for this application.',
      'Table: int_ingame exists data for current app': 
        'Checks if in-game event data is being properly tracked and stored.',
      'Table: AB Test exists data for current app': 
        'Verifies that A/B testing data is being collected for this application.'
    };
    return descriptions[check.name] || '';
  };

  if (!isOpen) return null;

  const totalChecks = checks.length;
  const passedChecks = checks.filter(check => check.status).length;
  const progress = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;
  return (
    <div className={`fixed inset-y-0 right-0 z-[100] w-full sm:w-4/5 md:w-96 lg:w-[450px] xl:w-[550px] bg-white dark:bg-gray-900 shadow-2xl transform transition-all duration-500 ease-out ${
      isOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
    }`}>
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky top-0 z-10">
        <div className="animate-slideInLeft">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Integration Status Details</h2>
          {platform && (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              <div className="flex items-center space-x-2">
                <PlatformBadge platform={platform.platform} />
                <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {platform.app_full_name}
                </span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Project: <span className="font-medium">{platform.project.app_project_id}</span>
              </span>
            </div>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:scale-110 transition-all duration-200 animate-slideInRight"
          aria-label="Close integration status details"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-6 overflow-y-auto h-[calc(100%-95px)]">
        {loading ? (
          <div className="h-full w-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : error ? (
          <div className="h-full w-full flex items-center justify-center p-4 animate-fadeIn">
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md text-center">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          </div>
        ) : (          <div className="space-y-6 animate-slideInUp">
            {/* Header row with title and controls */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Integration Status</h2>
                {lastUpdated && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </span>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowConfig(!showConfig)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Config
                </button>
                <button
                  onClick={() => fetchIntegrationStatus(true)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                  disabled={loading}
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {loading ? 'Loading...' : 'Refresh'}
                </button>
                <button
                  onClick={() => runAllChecks()}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  disabled={loading || runningChecks}
                >
                  {runningChecks ? (
                    <>
                      <svg className="animate-spin w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Running...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Run All Checks
                    </>
                  )}
                </button>
              </div>
            </div>

            {showConfig && (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 animate-slideDown">
                <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Configure Check Window</h3>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <label htmlFor="check-window" className="text-sm text-gray-600 dark:text-gray-400">Days to check back</label>
                    <select
                      id="check-window"
                      value={window}
                      onChange={(e) => setWindow(Number(e.target.value))}
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map((days) => (
                        <option key={days} value={days}>
                          {days} {days === 1 ? 'day' : 'days'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Select how many days back to check for data in each table. Default is 1 day.
                </p>
              </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {passedChecks}/{totalChecks} Checks Passed
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                <div
                  className="h-2.5 rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: progress === 100 ? '#059669' : progress > 50 ? '#2563eb' : '#dc2626'
                  }}
                ></div>
              </div>
            </div>

            <div className="space-y-4">
              {checks.map((check, index) => (
                <div 
                  key={index}
                  className="animate-slideInUp"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <IntegrationStatusCard
                    title={check.name}
                    description={getCheckDescription(check)}
                    status={check.status}
                    checkType={check.check_type}
                    isActive={check.is_active}
                    lookBackDays={check.look_back_days}
                    priority={check.priority}
                    executedQuery={check.executed_query}
                    details={check.details}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

IntegrationOverview.propTypes = {
  platform: PropTypes.shape({
    id: PropTypes.number.isRequired,
    platform: PropTypes.string.isRequired,
    app_full_name: PropTypes.string.isRequired,
    project: PropTypes.shape({
      app_project_id: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default IntegrationOverview;