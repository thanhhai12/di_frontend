import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cacheManager } from '../../../utils/cacheManager';
import CacheEntries from './CacheEntries';
import CacheModules from './CacheModules';
import CacheStatistics from './CacheStatistics';
import FilterCacheManagement from './FilterCacheManagement';

const EnhancedCacheManagement = ({ isOpen, onClose }) => {
  const [isClearing, setIsClearing] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCacheKeys, setSelectedCacheKeys] = useState([]);
  const [clearingProgress, setClearingProgress] = useState({
    step: '',
    completed: 0,
    total: 0,
    details: []
  });
  
  const [cacheData, setCacheData] = useState({
    overview: {
      client: {},
      server: {},
      total: 0
    },
    detailed: {
      cache_entries: [],
      modules: {},
      statistics: {}
    },
    statistics: {}
  });

  // Animation control
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => setIsAnimating(true), 10);
      fetchAllCacheData();
    } else {
      setIsAnimating(false);
    }
  }, [isOpen]);

  // ESC key handler
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const fetchAllCacheData = async () => {
    try {
      // Fetch overview data
      const overviewInfo = await cacheManager.getCacheInfo();
      console.log('Overview info:', overviewInfo);
      
      // Fetch detailed cache information using the enhanced API
      const detailedInfo = await cacheManager.serverCache.getDetailedCacheInfo();
      console.log('Detailed info:', detailedInfo);
      
      // If the enhanced API fails, try the fallback
      if (!detailedInfo.success) {
        console.warn('Enhanced API failed, trying fallback:', detailedInfo.error);
        const fallbackInfo = await cacheManager.serverCache.getComprehensiveCacheInfo();
        console.log('Fallback info:', fallbackInfo);
      }
      
      // Fetch statistics
      const statisticsInfo = await cacheManager.serverCache.getCacheStatistics();
      console.log('Statistics info:', statisticsInfo);

      setCacheData({
        overview: overviewInfo,
        detailed: detailedInfo.success ? detailedInfo.data : { cache_entries: [], modules: {}, statistics: {} },
        statistics: statisticsInfo.success ? statisticsInfo.data : {}
      });
    } catch (error) {
      console.error('Error fetching cache data:', error);
    }
  };

  const handleClearCache = async (cacheType) => {
    setIsClearing(true);
    setClearingProgress({
      step: 'Starting cache clear...',
      completed: 0,
      total: 100,
      details: []
    });

    try {
      let result;
      
      switch (cacheType) {
        case 'all':
          setClearingProgress(prev => ({
            ...prev,
            step: 'Clearing all cache...',
            completed: 20
          }));
          result = await cacheManager.clearAllCache();
          break;
          
        case 'client':
          setClearingProgress(prev => ({
            ...prev,
            step: 'Clearing client cache...',
            completed: 30
          }));
          result = await cacheManager.clearClientCache();
          break;
          
        case 'server':
          setClearingProgress(prev => ({
            ...prev,
            step: 'Clearing server cache...',
            completed: 50
          }));
          result = await cacheManager.clearServerCache();
          break;
          
        case 'integration':
          setClearingProgress(prev => ({
            ...prev,
            step: 'Clearing integration cache...',
            completed: 40
          }));
          result = await cacheManager.clearIntegrationCache();
          break;
          
        default:
          throw new Error('Invalid cache type');
      }

      setClearingProgress(prev => ({
        ...prev,
        step: 'Completed!',
        completed: 100,
        details: result.details || []
      }));

      setTimeout(() => {
        fetchAllCacheData();
      }, 1000);

      setTimeout(() => {
        setClearingProgress({
          step: '',
          completed: 0,
          total: 0,
          details: []
        });
      }, 3000);

    } catch (error) {
      console.error('Error clearing cache:', error);
      setClearingProgress(prev => ({
        ...prev,
        step: 'Error: ' + error.message,
        completed: 0
      }));
    } finally {
      setIsClearing(false);
    }
  };

  const handleDeleteSelectedCaches = async () => {
    if (selectedCacheKeys.length === 0) return;

    setIsClearing(true);
    setClearingProgress({
      step: `Deleting ${selectedCacheKeys.length} cache entries...`,
      completed: 0,
      total: 100,
      details: []
    });

    try {
      const result = await cacheManager.serverCache.deleteIndividualCache(selectedCacheKeys);
      
      if (result.success) {
        setClearingProgress(prev => ({
          ...prev,
          step: 'Deletion completed!',
          completed: 100,
          details: [`Deleted ${result.data.total_deleted} cache entries`]
        }));
        
        setSelectedCacheKeys([]);
        setTimeout(() => {
          fetchAllCacheData();
        }, 1000);
      } else {
        throw new Error(result.error);
      }

    } catch (error) {
      console.error('Error deleting cache entries:', error);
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
          total: 0,
          details: []
        });
      }, 3000);
    }
  };

  const handleClearModule = async (moduleName) => {
    setIsClearing(true);
    setClearingProgress({
      step: `Clearing ${moduleName} module cache...`,
      completed: 0,
      total: 100,
      details: []
    });

    try {
      const result = await cacheManager.serverCache.clearModuleCache(moduleName);
      
      if (result.success) {
        setClearingProgress(prev => ({
          ...prev,
          step: 'Module cache cleared!',
          completed: 100,
          details: [`Cleared ${moduleName} module cache`]
        }));
        
        setTimeout(() => {
          fetchAllCacheData();
        }, 1000);
      } else {
        throw new Error(result.error);
      }

    } catch (error) {
      console.error('Error clearing module cache:', error);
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
          total: 0,
          details: []
        });
      }, 3000);
    }
  };

  const handleCacheKeyToggle = (key) => {
    setSelectedCacheKeys(prev => 
      prev.includes(key) 
        ? prev.filter(k => k !== key)
        : [...prev, key]
    );
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const modalStyles = `
    .modal-open {
      overflow: hidden !important;
    }
    .cache-modal-overlay {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      z-index: 999999 !important;
      pointer-events: auto !important;
      backdrop-filter: blur(4px) !important;
      -webkit-backdrop-filter: blur(4px) !important;
    }
    .cache-modal-content {
      position: relative !important;
      z-index: 1000000 !important;
      pointer-events: auto !important;
    }
  `;

  return createPortal(
    <div>
      <style>{modalStyles}</style>
      <div 
        className={`cache-modal-overlay transition-all duration-300 ease-out flex items-center justify-center p-4 ${
          isAnimating ? 'bg-black/40' : 'bg-black/0'
        }`}
        onClick={handleBackdropClick}
      >
        <div 
          className={`cache-modal-content bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col transform transition-all duration-300 ease-out ${
            isAnimating ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Enhanced Cache Management
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Comprehensive frontend & backend cache control</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
              disabled={isClearing}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'filters', label: 'Filter Cache', icon: '🔍' },
              { id: 'detailed', label: 'Cache Entries', icon: '🗂️' },
              { id: 'modules', label: 'Modules', icon: '🧩' },
              { id: 'statistics', label: 'Statistics', icon: '📈' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Cache Info */}
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                      Cache Overview
                    </h3>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={fetchAllCacheData}
                        className="px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-medium transition-colors duration-200"
                      >
                        Refresh
                      </button>
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center">
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Client</div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {cacheData.overview.client?.localStorage?.cache || 0}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">items</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Server</div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {cacheData.overview.server?.cache_backend || 'Redis'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">backend</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Integration</div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {cacheData.overview.server?.integration_cache?.total_cached_queries || 0}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">queries</div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <div className="flex items-center mb-3">
                      <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      <h3 className="text-sm font-medium text-red-800 dark:text-red-300">Clear All Cache</h3>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                      Remove all cached data including client storage, server cache, and integration cache.
                    </p>
                    <button
                      onClick={() => handleClearCache('all')}
                      disabled={isClearing}
                      className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded-md text-sm font-medium transition-colors duration-200 flex items-center justify-center"
                    >
                      {isClearing ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                          Clearing...
                        </>
                      ) : (
                        'Clear All Cache'
                      )}
                    </button>
                  </div>

                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Selective Clear</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                      Choose specific cache types to clear:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleClearCache('client')}
                        disabled={isClearing}
                        className="px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-md text-xs font-medium transition-colors duration-200"
                      >
                        Client
                      </button>
                      <button
                        onClick={() => handleClearCache('server')}
                        disabled={isClearing}
                        className="px-3 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded-md text-xs font-medium transition-colors duration-200"
                      >
                        Server
                      </button>
                      <button
                        onClick={() => handleClearCache('integration')}
                        disabled={isClearing}
                        className="px-3 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white rounded-md text-xs font-medium transition-colors duration-200 col-span-2"
                      >
                        Integration
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'filters' && (
              <FilterCacheManagement onRefresh={fetchAllCacheData} />
            )}

            {activeTab === 'statistics' && (
              <CacheStatistics 
                statistics={cacheData.statistics}
                detailed={cacheData.detailed}
                onRefresh={fetchAllCacheData}
              />
            )}

            {/* Progress */}
            {(isClearing || clearingProgress.step) && (
              <div className="mt-6 border border-blue-200 dark:border-blue-700 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/50">
                <div className="flex items-center mb-3">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2"></div>
                  <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">Progress</h3>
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

            {/* Warning */}
            <div className="mt-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
              <div className="flex items-start">
                <svg className="w-4 h-4 text-amber-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-xs font-medium text-amber-800 dark:text-amber-200 mb-1">Important Note</p>
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    The page will automatically reload after clearing cache. 
                    Login tokens and personal settings will be preserved.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default EnhancedCacheManagement;
