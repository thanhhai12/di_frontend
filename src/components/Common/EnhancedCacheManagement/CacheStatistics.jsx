import React from 'react';

const CacheStatistics = ({ statistics, detailed, onRefresh }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Cache Statistics & Health
        </h3>
        <button
          onClick={onRefresh}
          className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors duration-200"
        >
          Refresh
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="ml-4">
              <div className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Total Entries
              </div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {detailed?.statistics?.total_entries || 0}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
            </div>
            <div className="ml-4">
              <div className="text-sm font-medium text-green-900 dark:text-green-100">
                Total Size
              </div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {((detailed?.statistics?.total_size_estimate || 0) / 1024 / 1024).toFixed(2)} MB
              </div>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div className="ml-4">
              <div className="text-sm font-medium text-purple-900 dark:text-purple-100">
                Modules
              </div>
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {detailed?.statistics?.modules_count || 0}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cache Health */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Cache Health</h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">Backend Type:</span>
            <span className="text-sm text-gray-900 dark:text-white">
              {detailed?.cache_backend || 'Unknown'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">Key Iteration Support:</span>
            <span className={`text-sm ${
              detailed?.supports_key_iteration 
                ? 'text-green-600 dark:text-green-400' 
                : 'text-red-600 dark:text-red-400'
            }`}>
              {detailed?.supports_key_iteration ? 'Yes' : 'No'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">Last Updated:</span>
            <span className="text-sm text-gray-900 dark:text-white">
              {detailed?.timestamp ? new Date(detailed.timestamp).toLocaleString() : 'Unknown'}
            </span>
          </div>
        </div>
      </div>

      {/* Module Statistics */}
      {statistics?.modules && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Module Statistics</h4>
          <div className="space-y-3">
            {Object.entries(statistics.modules).map(([module, data]) => (
              <div key={module} className="flex items-center justify-between p-2 bg-white dark:bg-gray-700 rounded">
                <span className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                  {module}
                </span>
                <div className="flex space-x-4 text-sm text-gray-500 dark:text-gray-400">
                  <span>Keys: {data.estimated_keys || 0}</span>
                  <span>Patterns: {data.patterns?.length || 0}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CacheStatistics;
