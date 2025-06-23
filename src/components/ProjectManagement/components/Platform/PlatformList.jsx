/**
 * PlatformList Component
 * Displays list of platforms with table and card views
 */

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import PlatformBadge from './PlatformBadge';
import PlatformCard from './PlatformCard';
import ConfirmDialog from '../../../Common/ConfirmDialog';
import { filterValidPlatforms } from '../../utils';
import { usePlatform } from '../../hooks';

const PlatformList = ({ 
  platforms = [], 
  viewMode = 'table', // 'table' | 'cards' | 'badges'
  showActions = true,
  onEdit,
  onDelete,
  onPlatformUpdated,
  className = ''
}) => {
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { loading, deletePlatform } = usePlatform();

  const validPlatforms = filterValidPlatforms(platforms);

  const handleDeleteClick = (platform) => {
    setConfirmDelete(platform);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;

    try {
      await deletePlatform(confirmDelete.id, confirmDelete.app_name);
      setConfirmDelete(null);
      
      // Notify parent component
      if (onDelete) {
        onDelete(confirmDelete);
      }
      
      if (onPlatformUpdated) {
        onPlatformUpdated();
      }
    } catch (error) {
      // Error handled by hook
      console.error('Delete failed:', error);
    }
  };

  const handleCancelDelete = () => {
    setConfirmDelete(null);
  };

  // Empty state
  if (validPlatforms.length === 0) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-center ${className}`}>
        <div className="flex flex-col items-center space-y-3">
          <svg className="h-12 w-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">No Platforms Found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No platforms have been configured yet.
          </p>
        </div>
      </div>
    );
  }

  // Badge view (simple display)
  if (viewMode === 'badges') {
    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {validPlatforms.map(platform => (
          <PlatformBadge 
            key={platform.id} 
            platform={platform.platform} 
            size="small" 
          />
        ))}
      </div>
    );
  }

  // Card view
  if (viewMode === 'cards') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}>
        {validPlatforms.map(platform => (
          <PlatformCard
            key={platform.id}
            platform={platform}
            onEdit={showActions ? onEdit : undefined}
            onDelete={showActions ? handleDeleteClick : undefined}
            showActions={showActions}
          />
        ))}
        
        <ConfirmDialog
          visible={!!confirmDelete}
          onHide={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          title="Delete Platform"
          message={confirmDelete ? `Are you sure you want to delete "${confirmDelete.app_name}"? This action cannot be undone.` : ''}
          confirmLabel="Delete"
          cancelLabel="Cancel"
          type="danger"
          loading={loading}
        />
      </div>
    );
  }

  // Table view (default)
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
            <tr>
              <th className="px-6 py-3">Platform</th>
              <th className="px-6 py-3">App Name</th>
              <th className="px-6 py-3">App ID</th>
              <th className="px-6 py-3">Bundle ID</th>
              <th className="px-6 py-3">Bundle ID V2</th>
              <th className="px-6 py-3">Firebase App ID</th>
              {showActions && <th className="px-6 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {validPlatforms.map(platform => (
              <tr 
                key={platform.id}
                className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                <td className="px-6 py-4">
                  <PlatformBadge platform={platform.platform} size="small" />
                </td>
                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                  {platform.app_name || '-'}
                </td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                  {platform.app_id || '-'}
                </td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                  {platform.app_bundle_id || '-'}
                </td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                  {platform.app_bundle_id_v2 || '-'}
                </td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                  {platform.firebase_app_id || '-'}
                </td>
                {showActions && (
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {onEdit && (
                        <button
                          onClick={() => onEdit(platform)}
                          className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors duration-200"
                          title="Edit Platform"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                      )}
                      
                      {onDelete && (
                        <button
                          onClick={() => handleDeleteClick(platform)}
                          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200"
                          title="Delete Platform"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        visible={!!confirmDelete}
        onHide={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Platform"
        message={confirmDelete ? `Are you sure you want to delete "${confirmDelete.app_name}"? This action cannot be undone.` : ''}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        type="danger"
        loading={loading}
      />
    </div>
  );
};

PlatformList.propTypes = {
  platforms: PropTypes.array,
  viewMode: PropTypes.oneOf(['table', 'cards', 'badges']),
  showActions: PropTypes.bool,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onPlatformUpdated: PropTypes.func,
  className: PropTypes.string
};

export default PlatformList;
