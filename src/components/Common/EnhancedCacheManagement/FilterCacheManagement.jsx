import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { cacheManager } from '../../../utils/cacheManager';

const FilterCacheManagement = ({ onRefresh }) => {
  const [isClearing, setIsClearing] = useState(false);
  const [filterCacheInfo, setFilterCacheInfo] = useState({
    generalFilters: null,
    generalFiltersWithCustomEvents: null
  });
  const [clearingProgress, setClearingProgress] = useState({
    step: '',
    completed: 0,
    details: []
  });

  const selectedGame = useSelector((state) => state.game.selectedGame);

  const fetchFilterCacheInfo = async () => {
    try {
      // Use the new backend endpoint to get filter cache info
      const result = await cacheManager.serverCache.getFilterCacheInfo(selectedGame?.id);
      
      if (result.success) {
        const cacheData = result.data;
        setFilterCacheInfo({
          generalFilters: {
            exists: cacheData.general_filters?.exists || false,
            cacheKey: cacheData.general_filters?.cache_key || 'general_filters',
            ttlSeconds: cacheData.general_filters?.ttl_seconds || 604800,
            lastFetched: new Date().toISOString()
          },
          generalFiltersWithCustomEvents: cacheData.general_filter_with_custom_events ? {
            exists: cacheData.general_filter_with_custom_events.exists,
            cacheKey: cacheData.general_filter_with_custom_events.cache_key,
            projectId: cacheData.general_filter_with_custom_events.project_id,
            ttlSeconds: cacheData.general_filter_with_custom_events.ttl_seconds,
            lastFetched: new Date().toISOString()
          } : null
        });
      } else {
        console.error('Error fetching filter cache info:', result.error);
        // Fallback to old method if new endpoint fails
        await fetchFilterCacheInfoFallback();
      }
    } catch (error) {
      console.error('Error fetching filter cache info:', error);
      await fetchFilterCacheInfoFallback();
    }
  };

  const fetchFilterCacheInfoFallback = async () => {
    try {
      const API_BASE_URL = window.env?.API_URL || '';
      const getAuthHeaders = () => {
        const token = localStorage.getItem('userToken');
        return {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        };
      };

      // Check if general-filters cache exists
      const generalFiltersResponse = await fetch(`${API_BASE_URL}/api/filters/general-filters`, {
        headers: getAuthHeaders()
      });
      
      let generalFiltersWithCustomEventsResponse = null;
      if (selectedGame?.id) {
        // Check if general-filter-with-custom-events cache exists for current project
        generalFiltersWithCustomEventsResponse = await fetch(
          `${API_BASE_URL}/api/filters/general-filter-with-custom-events?project_id=${selectedGame.id}`, 
          {
            headers: getAuthHeaders()
          }
        );
      }

      setFilterCacheInfo({
        generalFilters: {
          exists: generalFiltersResponse.ok,
          status: generalFiltersResponse.status,
          lastFetched: new Date().toISOString()
        },
        generalFiltersWithCustomEvents: generalFiltersWithCustomEventsResponse ? {
          exists: generalFiltersWithCustomEventsResponse.ok,
          status: generalFiltersWithCustomEventsResponse.status,
          projectId: selectedGame?.id,
          lastFetched: new Date().toISOString()
        } : null
      });
    } catch (error) {
      console.error('Error in fallback filter cache info fetch:', error);
    }
  };

  useEffect(() => {
    fetchFilterCacheInfo();
  }, [selectedGame]);

  const clearFilterCache = async (cacheType) => {
    setIsClearing(true);
    setClearingProgress({
      step: `Clearing ${cacheType} cache...`,
      completed: 20,
      details: []
    });

    try {
      setClearingProgress(prev => ({
        ...prev,
        step: 'Clearing cache from server...',
        completed: 50
      }));

      // Use the new backend endpoint to clear specific filter cache
      const result = await cacheManager.serverCache.clearFilterCache(
        cacheType, 
        selectedGame?.id
      );

      if (result.success) {
        setClearingProgress(prev => ({
          ...prev,
          step: 'Cache cleared successfully!',
          completed: 100,
          details: result.details || ['Cache cleared and will be rebuilt on next request']
        }));

        // Refresh the cache info
        setTimeout(() => {
          fetchFilterCacheInfo();
          if (onRefresh) onRefresh();
        }, 1000);
      } else {
        throw new Error(result.error || 'Failed to clear cache');
      }

    } catch (error) {
      console.error('Error clearing filter cache:', error);
      setClearingProgress(prev => ({
        ...prev,
        step: 'Error: ' + error.message,
        completed: 0
      }));
    } finally {
      setIsClearing(false);
      setTimeout(() => {
        setClearingProgress({
          step: '',
          completed: 0,
          details: []
        });
      }, 3000);
    }
  };

  const formatCacheKey = (cacheType) => {
    if (cacheType === 'general-filters') {
      return 'general_filters';
    } else if (cacheType === 'general-filter-with-custom-events' && selectedGame?.id) {
      return `general_filters_${selectedGame.id}`;
    }
    return 'Unknown';
  };

  const getCacheStatus = (cacheInfo) => {
    if (!cacheInfo) return { status: 'unknown', color: 'gray', text: 'Unknown' };
    if (cacheInfo.exists) return { status: 'cached', color: 'green', text: 'Cached' };
    return { status: 'not-cached', color: 'yellow', text: 'Not Cached' };
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Filter Cache Management
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage cache for general filters and project-specific filter data
          </p>
        </div>
        <button
          onClick={fetchFilterCacheInfo}
          className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors duration-200"
        >
          Refresh Status
        </button>
      </div>

      {/* Current Project Info */}
      {selectedGame && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-4 h-4 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Current Project</p>
              <p className="text-xs text-blue-600 dark:text-blue-300">
                {selectedGame.name} (ID: {selectedGame.id})
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter Cache Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* General Filters Cache */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
              General Filters
            </h4>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full bg-${getCacheStatus(filterCacheInfo.generalFilters).color}-400`}></div>
              <span className={`text-xs font-medium text-${getCacheStatus(filterCacheInfo.generalFilters).color}-600 dark:text-${getCacheStatus(filterCacheInfo.generalFilters).color}-400`}>
                {getCacheStatus(filterCacheInfo.generalFilters).text}
              </span>
            </div>
          </div>
          
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Cache Key:</span>
              <code className="text-xs bg-gray-200 dark:bg-gray-700 px-1 rounded">
                {formatCacheKey('general-filters')}
              </code>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Endpoint:</span>
              <code className="text-xs bg-gray-200 dark:bg-gray-700 px-1 rounded">
                /api/filters/general-filters
              </code>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">TTL:</span>
              <span className="text-gray-900 dark:text-white text-xs">7 days</span>
            </div>
            {filterCacheInfo.generalFilters?.lastFetched && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Last Checked:</span>
                <span className="text-gray-900 dark:text-white text-xs">
                  {new Date(filterCacheInfo.generalFilters.lastFetched).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => clearFilterCache('general-filters')}
            disabled={isClearing}
            className="w-full px-3 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white rounded-md text-xs font-medium transition-colors duration-200"
          >
            Clear & Rebuild Cache
          </button>
        </div>

        {/* General Filters with Custom Events Cache */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
              Project Filters + Events
            </h4>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full bg-${getCacheStatus(filterCacheInfo.generalFiltersWithCustomEvents).color}-400`}></div>
              <span className={`text-xs font-medium text-${getCacheStatus(filterCacheInfo.generalFiltersWithCustomEvents).color}-600 dark:text-${getCacheStatus(filterCacheInfo.generalFiltersWithCustomEvents).color}-400`}>
                {getCacheStatus(filterCacheInfo.generalFiltersWithCustomEvents).text}
              </span>
            </div>
          </div>
          
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Cache Key:</span>
              <code className="text-xs bg-gray-200 dark:bg-gray-700 px-1 rounded">
                {formatCacheKey('general-filter-with-custom-events')}
              </code>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Endpoint:</span>
              <code className="text-xs bg-gray-200 dark:bg-gray-700 px-1 rounded">
                /api/filters/general-filter-with-custom-events
              </code>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">TTL:</span>
              <span className="text-gray-900 dark:text-white text-xs">7 days</span>
            </div>
            {filterCacheInfo.generalFiltersWithCustomEvents?.projectId && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Project ID:</span>
                <span className="text-gray-900 dark:text-white text-xs">
                  {filterCacheInfo.generalFiltersWithCustomEvents.projectId}
                </span>
              </div>
            )}
            {filterCacheInfo.generalFiltersWithCustomEvents?.lastFetched && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Last Checked:</span>
                <span className="text-gray-900 dark:text-white text-xs">
                  {new Date(filterCacheInfo.generalFiltersWithCustomEvents.lastFetched).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => clearFilterCache('general-filter-with-custom-events')}
            disabled={isClearing || !selectedGame?.id}
            className="w-full px-3 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white rounded-md text-xs font-medium transition-colors duration-200"
          >
            {!selectedGame?.id ? 'Select Project First' : 'Clear & Rebuild Cache'}
          </button>
        </div>
      </div>

      {/* Progress */}
      {(isClearing || clearingProgress.step) && (
        <div className="border border-blue-200 dark:border-blue-700 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/50">
          <div className="flex items-center mb-3">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2"></div>
            <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">Filter Cache Operation</h3>
          </div>
          <div className="mb-3">
            <div className="flex justify-between text-xs text-blue-700 dark:text-blue-300 mb-1">
              <span>{clearingProgress.step}</span>
              <span>{clearingProgress.completed}%</span>
            </div>
            <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${clearingProgress.completed}%` }}
              />
            </div>
          </div>
          {clearingProgress.details.length > 0 && (
            <div className="space-y-1">
              {clearingProgress.details.map((detail, index) => (
                <div key={index} className="flex items-center text-xs text-blue-600 dark:text-blue-400">
                  <svg className="w-3 h-3 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {detail}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Information Panel */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
        <div className="flex items-start">
          <svg className="w-4 h-4 text-amber-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-xs font-medium text-amber-800 dark:text-amber-200 mb-1">Filter Cache Information</p>
            <div className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
              <p>• <strong>General Filters:</strong> Contains platform-wide filter options (no project dependency)</p>
              <p>• <strong>Project Filters + Events:</strong> Contains project-specific filters plus custom metrics and activity metrics</p>
              <p>• <strong>TTL:</strong> Both cache types expire after 7 days (604800 seconds)</p>
              <p>• <strong>Refresh:</strong> Use "Clear & Rebuild" to force immediate cache refresh with fresh data</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterCacheManagement;
