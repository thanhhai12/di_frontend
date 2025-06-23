import React, { useState } from 'react';
import PropTypes from 'prop-types';
import IntegrationBadge from './IntegrationBadge';
import IntegrationOverview from './IntegrationOverview';

/**
 * Example component showing integration badges that can highlight corresponding checks
 * in the IntegrationOverview when clicked
 */
const IntegrationSummary = ({ platform, checks = [] }) => {
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [highlightedCheck, setHighlightedCheck] = useState(null);

  const handleBadgeClick = (checkName) => {
    setHighlightedCheck(checkName);
    setIsOverviewOpen(true);
  };

  const handleCloseOverview = () => {
    setIsOverviewOpen(false);
    setHighlightedCheck(null);
  };

  return (
    <div className="space-y-4">
      {/* Integration Status Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
          Integration Status Summary
        </h3>
        
        {/* Quick status badges */}
        <div className="flex flex-wrap gap-2">
          {checks.map((check, index) => (
            <IntegrationBadge
              key={index}
              checkName={check.name}
              status={check.status}
              size="small"
              onClick={handleBadgeClick}
            />
          ))}
        </div>

        {/* Show details button */}
        <button
          onClick={() => setIsOverviewOpen(true)}
          className="mt-3 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          View Detailed Status →
        </button>
      </div>

      {/* Integration Overview Panel */}
      <IntegrationOverview
        platform={platform}
        isOpen={isOverviewOpen}
        onClose={handleCloseOverview}
        highlightedCheckName={highlightedCheck}
      />
    </div>
  );
};

IntegrationSummary.propTypes = {
  platform: PropTypes.shape({
    id: PropTypes.number.isRequired,
    platform: PropTypes.string.isRequired,
    app_full_name: PropTypes.string.isRequired,
    project: PropTypes.shape({
      app_project_id: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  checks: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string.isRequired,
    status: PropTypes.bool.isRequired,
  })),
};

export default IntegrationSummary;
