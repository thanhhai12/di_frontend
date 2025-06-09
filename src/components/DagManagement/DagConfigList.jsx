import React from 'react';

const DagConfigList = ({ dagConfigs, dagTypes, expandedConfigs, onToggleConfig, onEditConfig, onDeleteConfig }) => {
  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <ul className="divide-y divide-gray-200">
        {dagConfigs.map((config) => (
          <li key={config.id}>
            <div className="px-4 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <p className="text-sm font-medium text-indigo-600 truncate">
                    {config.dag_type?.name || dagTypes.find(t => t.id === config.dag_type)?.name || 'Unknown Type'}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => onToggleConfig(config.id)}
                    className={`text-gray-400 hover:text-gray-500 focus:outline-none transition-transform duration-200 ${
                      expandedConfigs[config.id] ? 'transform rotate-180' : ''
                    }`}
                    title={expandedConfigs[config.id] ? "Collapse" : "Expand"}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onEditConfig(config)}
                    className="text-indigo-600 hover:text-indigo-900"
                    title="Edit Configuration"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDeleteConfig(config)}
                    className="text-red-600 hover:text-red-900"
                    title="Delete Configuration"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="mt-2 sm:flex sm:justify-between">
                <div className="sm:flex">
                  <p className="flex items-center text-sm text-gray-500">
                    Last updated: {new Date(config.updated_at).toLocaleString()}
                  </p>
                </div>
              </div>
              {expandedConfigs[config.id] && (
                <div className="mt-4">
                  <div className="bg-gray-50 rounded-md p-4">
                    <pre className="text-sm text-gray-800 overflow-x-auto">
                      {typeof config.config === 'string' 
                        ? config.config 
                        : JSON.stringify(config.config, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default DagConfigList; 