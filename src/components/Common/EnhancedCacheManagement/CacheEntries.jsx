import React, { useState } from 'react';

const CacheEntries = ({ 
  cacheEntries, 
  onDeleteSelected, 
  isDeleting, 
  onRefresh 
}) => {
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedKeys([]);
    } else {
      setSelectedKeys(cacheEntries.map(entry => entry.key));
    }
    setSelectAll(!selectAll);
  };

  const onKeyToggle = (key) => {
    setSelectedKeys(prev => 
      prev.includes(key) 
        ? prev.filter(k => k !== key)
        : [...prev, key]
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Individual Cache Entries
        </h3>
        <div className="flex space-x-2">
          <button
            onClick={onRefresh}
            className="px-3 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md text-sm font-medium transition-colors duration-200"
          >
            Refresh
          </button>
          {selectedKeys.length > 0 && (
            <button
              onClick={() => onDeleteSelected(selectedKeys)}
              disabled={isDeleting}
              className="px-3 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded-md text-sm font-medium transition-colors duration-200"
            >
              Delete Selected ({selectedKeys.length})
            </button>
          )}
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg max-h-96 overflow-y-auto">
        {cacheEntries && cacheEntries.length > 0 ? (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {cacheEntries.map((entry, index) => (
              <div key={index} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedKeys.includes(entry.key)}
                    onChange={() => onKeyToggle(entry.key)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {entry.key}
                      </p>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        entry.module === 'unknown' 
                          ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                      }`}>
                        {entry.module}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mt-1">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Size: {(entry.size_estimate / 1024).toFixed(2)} KB
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Status: {entry.has_value ? 'Active' : 'Expired'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m8-8v2m0 6v2" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No cache entries</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              No individual cache entries found or backend doesn't support key iteration.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CacheEntries;
