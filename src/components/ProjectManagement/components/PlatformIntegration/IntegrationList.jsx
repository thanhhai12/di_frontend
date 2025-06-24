import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { platformApi } from "../../api";
import PlatformBadge from "../Platform/PlatformBadge";
import IntegrationStatusCard from "./IntegrationStatusCard";

const IntegrationList = ({ platform, isOpen, onClose, window = 1, highlightedCheckName = null }) => {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningChecks, setRunningChecks] = useState(false);  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [highlightedCheck, setHighlightedCheck] = useState(null);
  const fetchIntegrationStatus = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await platformApi.getIntegrationStatus(platform.id, window);
      setChecks(response);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Failed to fetch integration status");
    } finally {
      setLoading(false);
    }
  };  const runAllChecks = async () => {
    setRunningChecks(true);
    setError(null);

    try {
      const response = await platformApi.runIntegrationChecks(platform.id, window);
      setChecks(response);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Failed to run integration checks");
    } finally {
      setRunningChecks(false);
    }
  };

  useEffect(() => {
    if (platform && isOpen) {
      fetchIntegrationStatus();
    }
  }, [platform, window, Boolean(isOpen)]);

  // Handle highlighting when highlightedCheckName prop changes
  useEffect(() => {
    if (highlightedCheckName && checks.length > 0) {
      const matchingCheck = checks.find(check => check.name === highlightedCheckName);
      if (matchingCheck) {
        setHighlightedCheck(highlightedCheckName);
        // Auto-scroll to the highlighted check after a brief delay
        setTimeout(() => {
          const element = document.getElementById(`check-${highlightedCheckName.replace(/\s+/g, '-').toLowerCase()}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
        // Remove highlight after 3 seconds
        setTimeout(() => {
          setHighlightedCheck(null);
        }, 3000);
      }
    }
  }, [highlightedCheckName, checks]);
  const getCheckDescription = (check) => {
    // Use the description from the backend if available, otherwise fall back to hardcoded descriptions
    if (check.description) {
      return check.description;
    }

    const descriptions = {
      "Basic Configuration":
        "Verifies that all required application identifiers (app_id, app_bundle_id, app_bundle_id_v2, platform, firebase_app_id) are properly configured.",
      "Table: dim_app_info exists data for current app":
        "Checks if the dimension table for app information contains data for this application.",
      "Table: user_event_timeline exists data for current app":
        "Verifies that user event timeline data is being collected for this application.",
      "Table: int_ingame exists data for current app":
        "Checks if in-game event data is being properly tracked and stored.",
      "Table: AB Test exists data for current app":
        "Verifies that A/B testing data is being collected for this application.",
    };
    return descriptions[check.name] || "";
  };

  if (!isOpen) return null;

  const totalChecks = checks.length;
  const passedChecks = checks.filter((check) => check.status).length;
  const progress = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;
  return (
    <div
      className={`fixed inset-y-0 right-0 z-[100] w-full sm:w-4/5 md:w-96 lg:w-[450px] xl:w-[550px] bg-white dark:bg-gray-900 shadow-2xl transform transition-all duration-500 ease-out ${
        isOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
    >      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky top-0 z-10 integration-list-header">
        <div className="animate-slideInLeft flex-1 min-w-0">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">Integration Status Details</h2>
          
          {platform && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Platform Column */}
              <div className="flex flex-col">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Platform</span>
                <div className="flex items-center">
                  <PlatformBadge platform={platform.platform} />
                </div>
              </div>
              
              {/* App Name Column */}
              <div className="flex flex-col">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">App Name</span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate" title={platform.app_full_name}>
                    {platform.app_full_name}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Project: {platform.project.app_project_id}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          <Button
            onClick={onClose}
            icon="pi pi-times"
            size="small"
            className="p-button-text text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:scale-110 transition-all duration-200 animate-slideInRight"
            aria-label="Close integration status details"
          />
        </div>
      </div>
      <div className="p-6 overflow-y-auto h-[calc(100%-95px)]">
        {loading ? (
          <div className="h-full w-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : error ? (
          <div className="h-full w-full flex items-center justify-center p-4 animate-fadeIn">
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md text-center">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-slideInUp">
            {" "}
            {/* Header row with title and controls */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-4">
                {lastUpdated && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </span>
                )}
              </div>{" "}
              <div className="flex items-center space-x-4">
                {" "}
                <Button
                  onClick={fetchIntegrationStatus}
                  icon="pi pi-refresh"
                  label={loading ? "Loading..." : "Refresh"}
                  className="p-button-outlined transition-all duration-200 hover:scale-105"
                  disabled={loading}
                  size="small"
                />{" "}
                <Button
                  onClick={() => runAllChecks()}
                  icon={runningChecks ? "pi pi-spin pi-spinner" : "pi pi-check-circle"}
                  label={runningChecks ? "Running..." : "Run All Checks"}
                  className="p-button-success transition-all duration-200 hover:scale-105"
                  disabled={loading || runningChecks}
                  size="small"
                />
              </div>
            </div>            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {passedChecks}/{totalChecks} Checks Passed
                </span>
              </div>              <ProgressBar 
                value={progress} 
                showValue={false} 
                className="integration-progress"
                color={progress === 100 ? '#10B981' : progress > 50 ? '#F59E0B' : '#EF4444'}
              />
            </div><div className="space-y-4">
              {checks.map((check, index) => {
                const isHighlighted = highlightedCheck === check.name;
                const checkId = `check-${check.name.replace(/\s+/g, '-').toLowerCase()}`;
                
                return (
                  <div 
                    key={index} 
                    id={checkId}
                    className={`animate-slideInUp transition-all duration-500`}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <IntegrationStatusCard
                      title={check.name}
                      description={getCheckDescription(check)}
                      status={check.status}
                      checkType={check.check_type}
                      isActive={check.is_active}
                      lookBackDays={check.look_back_days}
                      priority={check.priority}
                      executedQuery={check.executed_query}
                      details={check.details}
                      isHighlighted={isHighlighted}
                    />
                  </div>
                );
              })}
            </div>          </div>
        )}
      </div>
    </div>
  );
};

IntegrationList.propTypes = {
  platform: PropTypes.shape({
    id: PropTypes.number.isRequired,
    platform: PropTypes.string.isRequired,
    app_full_name: PropTypes.string.isRequired,
    project: PropTypes.shape({
      app_project_id: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  window: PropTypes.number,
  highlightedCheckName: PropTypes.string,
};

export default IntegrationList;
