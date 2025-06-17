import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { projectListApi } from '../Shared/api';
import PlatformBadge from './PlatformBadge';

const PlatformDelete = ({ platform, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Early return if platform is not provided
  if (!platform) {
    return null;
  }

  const handleDelete = async () => {
    setLoading(true);
    setError(null);
    try {
      await projectListApi.platforms.delete(platform.id);
      onSuccess?.();
      onClose();
    } catch (error) {
      setError(error.message || 'Failed to delete platform');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
          <svg className="h-6 w-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          Delete Platform
        </h3>
        <div className="mt-2 mb-4">
          <div className="flex items-center justify-center space-x-2 mb-2">
            {platform.platform && <PlatformBadge platform={platform.platform} size="small" />}
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {platform.platform || 'Unnamed Platform'}
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Are you sure you want to delete this platform? This action cannot be undone.
          </p>
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            <p>App ID: {platform.project.app_project_id || 'N/A'}</p>
            <p>Bundle ID: {platform.platform || 'N/A'}</p>
          </div>
        </div>
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
        <div className="flex justify-center space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {loading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Deleting...
              </span>
            ) : (
              'Delete Platform'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

PlatformDelete.propTypes = {
  platform: PropTypes.shape({
    id: PropTypes.number.isRequired,
    platform: PropTypes.string,
    app_name: PropTypes.string,
    app_id: PropTypes.string,
    app_bundle_id: PropTypes.string,
    app_full_name: PropTypes.string,
    firebase_app_id: PropTypes.string,
    project: PropTypes.shape({
      id: PropTypes.number.isRequired,
      app_project_id: PropTypes.string.isRequired,
      icon_url: PropTypes.string,
    }),
  }),
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
};

export default PlatformDelete; 