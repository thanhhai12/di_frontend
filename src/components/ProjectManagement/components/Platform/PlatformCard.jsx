/**
 * PlatformCard Component
 * Card component for displaying platform information
 */

import PropTypes from 'prop-types';
import PlatformBadge from './PlatformBadge';

const PlatformCard = ({ 
  platform, 
  onEdit, 
  onDelete, 
  showActions = true,
  className = '' 
}) => {
  if (!platform) return null;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <PlatformBadge platform={platform.platform} size="small" />
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {platform.app_name || 'Unnamed Platform'}
            </h3>
          </div>
          
          <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
            <p><span className="font-medium">App ID:</span> {platform.app_id || 'N/A'}</p>
            <p><span className="font-medium">Bundle ID:</span> {platform.app_bundle_id || 'N/A'}</p>
            {platform.firebase_app_id && (
              <p><span className="font-medium">Firebase:</span> {platform.firebase_app_id}</p>
            )}
          </div>
        </div>

        {showActions && (
          <div className="flex items-center space-x-2 ml-4">
            {onEdit && (
              <button
                onClick={() => onEdit(platform)}
                className="p-1 text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors duration-200"
                title="Edit Platform"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
            
            {onDelete && (
              <button
                onClick={() => onDelete(platform)}
                className="p-1 text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200"
                title="Delete Platform"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

PlatformCard.propTypes = {
  platform: PropTypes.shape({
    id: PropTypes.number.isRequired,
    platform: PropTypes.string,
    app_name: PropTypes.string,
    app_id: PropTypes.string,
    app_bundle_id: PropTypes.string,
    firebase_app_id: PropTypes.string,
  }),
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  showActions: PropTypes.bool,
  className: PropTypes.string
};

export default PlatformCard;
