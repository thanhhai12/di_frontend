import React from 'react';

const CacheModules = ({ modules, onClearModule, isClearing, onRefresh }) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Cache by Modules
        </h3>
        <button
          onClick={onRefresh}
          className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors duration-200"
        >
          Refresh
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(modules || {}).map(([module, data]) => (
          <div key={module} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                {module}
              </h4>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                {data.count} entries
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Total Size:</span>
                <span className="text-gray-900 dark:text-white">
                  {(data.size_estimate / 1024).toFixed(2)} KB
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Entries:</span>
                <span className="text-gray-900 dark:text-white">{data.count}</span>
              </div>
            </div>
            <button
              onClick={() => onClearModule(module)}
              disabled={isClearing}
              className="mt-3 w-full px-3 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded-md text-xs font-medium transition-colors duration-200"
            >
              Clear {module} Cache
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CacheModules;
