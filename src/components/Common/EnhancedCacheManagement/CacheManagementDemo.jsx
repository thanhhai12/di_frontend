import React, { useState } from 'react';
import CacheManagementModal from '../CacheManagementModal';

const CacheManagementDemo = () => {
  const [isBasicModalOpen, setIsBasicModalOpen] = useState(false);
  const [isEnhancedModalOpen, setIsEnhancedModalOpen] = useState(false);

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        Cache Management System
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Basic Cache Management */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Basic Cache Management
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Simple cache clearing functionality with overview and selective clearing options.
          </p>
          <button
            onClick={() => setIsBasicModalOpen(true)}
            className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors duration-200"
          >
            Open Basic Cache Management
          </button>
        </div>

        {/* Enhanced Cache Management */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Enhanced Cache Management
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Comprehensive cache management with individual entry control, detailed statistics, and module-specific management.
          </p>
          <button
            onClick={() => setIsEnhancedModalOpen(true)}
            className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md text-sm font-medium transition-colors duration-200"
          >
            Open Enhanced Cache Management
          </button>
        </div>
      </div>

      {/* Features List */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Enhanced Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Frontend Features:</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Individual cache entry selection and deletion</li>
              <li>• Real-time cache statistics</li>
              <li>• Module-specific cache management</li>
              <li>• Tabbed interface for better organization</li>
              <li>• Progress tracking for all operations</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">Backend Features:</h4>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Detailed cache information API</li>
              <li>• Individual cache key deletion</li>
              <li>• Module-based cache clearing</li>
              <li>• Cache health monitoring</li>
              <li>• Comprehensive statistics</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CacheManagementModal 
        isOpen={isBasicModalOpen} 
        onClose={() => setIsBasicModalOpen(false)} 
      />
      
      <CacheManagementModal 
        isOpen={isEnhancedModalOpen} 
        onClose={() => setIsEnhancedModalOpen(false)} 
        enhanced={true}
      />
    </div>
  );
};

export default CacheManagementDemo;
