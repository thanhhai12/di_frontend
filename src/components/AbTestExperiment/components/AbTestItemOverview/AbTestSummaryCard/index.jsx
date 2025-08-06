import React from "react";
import { Tooltip } from "primereact/tooltip";
import InsetSpinner from "../../../../InsetSpinner";

/**
 * @typedef {Object} Summary
 * @property {number} user_count - Total user count
 * @property {string} experiment_key - Experiment key
 * @property {number} significant_interval - Significance interval
 * @property {number} confidence_level - Confidence level
 * @property {number} est_days_left - Estimated days left
 */

/**
 * @typedef {Object} Experiment
 * @property {string} name - Experiment name
 * @property {string} experiment_key - Experiment key
 */

/**
 * @typedef {Object} PrimaryMetricSignificance
 * @property {boolean} isSignificant - Whether the metric is significant
 * @property {string} winningVariant - Winning variant identifier
 */

/**
 * @typedef {Object} AbTestSummaryCardProps
 * @property {Summary} summary - Summary data object
 * @property {Experiment} experiment - Experiment data object
 * @property {boolean} [loading=false] - Loading state
 * @property {PrimaryMetricSignificance} [primaryMetricSignificance] - Primary metric significance data
 * @property {string} [winner] - Winner variant
 * @property {number} [winnerProb] - Winner probability
 * @property {string} [significance] - Significance status
 * @property {string} [testStatus] - Test status
 * @property {number} [nVariants] - Number of variants
 * @property {number} [userCount] - User count
 * @property {string} [experimentStartDate] - Experiment start date
 * @property {string} [experimentEndDate] - Experiment end date
 * @property {Function} [getDaysLeft] - Function to get days left
 */

/**
 * AbTestSummaryCard component for displaying A/B test summary information
 * @param {AbTestSummaryCardProps} props - Component props
 * @returns {JSX.Element} AbTestSummaryCard component
 */
const AbTestSummaryCard = ({
  summary,
  experiment,
  loading = false,
  primaryMetricSignificance,
  winner,
  winnerProb,
  significance,
  testStatus,
  nVariants,
  userCount,
  experimentStartDate,
  experimentEndDate,
  getDaysLeft,
}) => {
  // Helper functions to reduce repetition
  const getDisplayValue = (value, defaultValue = 0) => {
    if (loading) return defaultValue;
    return value || defaultValue;
  };

  const getDisplayString = (value, defaultValue = "N/A") => {
    if (loading) return defaultValue;
    return value || defaultValue;
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === "N/A" || dateString === "Ongoing") {
      return dateString;
    }
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return dateString;
      }
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch (error) {
      return dateString;
    }
  };

  // Reusable component for metric cards
  const MetricCard = ({ value, label, className = "" }) => (
    <div className={`text-center ${className}`}>
      <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</div>
      <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{label}</div>
    </div>
  );

  // Reusable component for info sections
  const InfoSection = ({ icon, title, value, subtitle, iconColor = "text-blue-500" }) => (
    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-4 flex items-center gap-2">
          <i className={`pi ${icon} text-lg ${iconColor}`} />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
        </div>
        <div className="col-span-8 text-right">
          <div className="text-md text-blue-600 dark:text-blue-100 font-semibold">{value}</div>
        </div>
      </div>
      {subtitle && <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">{subtitle}</div>}
    </div>
  );

  // Computed values to avoid repetition
  const displayValues = {
    winner: loading ? "N/A" : winner,
    winnerProb: loading ? null : winnerProb,
    testStatus: loading ? "LOADING" : testStatus,
    significance: loading ? "LOADING" : significance,
    nVariants: getDisplayValue(nVariants, 1) - 1,
    userCount: getDisplayValue(userCount, 0).toLocaleString(),
    startDate: getDisplayString(experimentStartDate, "N/A"),
    endDate: getDisplayString(experimentEndDate, "N/A"),
    daysLeft: loading ? "0" : getDaysLeft(),
    significanceLevel: loading
      ? "0%"
      : summary?.significant_interval
      ? `${(summary.significant_interval * 100).toFixed(0)}% (${summary.significant_interval})`
      : "N/A",
  };

  const getSignificanceStyles = (significance) => {
    const isSignificant = significance === "SIGNIFICANT";
    return {
      className: `px-3 py-1 rounded-full text-sm font-semibold ${
        isSignificant
          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
          : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
      }`,
      tooltip: !isSignificant ? "Based on primary metric's result" : undefined,
    };
  };

  const getTestStatusStyles = (testStatus) => {
    const isFinished = testStatus === "FINISHED";
    return {
      className: `px-3 py-1 rounded-full text-sm font-semibold ${
        isFinished
          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
          : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
      }`,
    };
  };

  const getWinnerDisplay = () => {
    if (displayValues.winner === "N/A") {
      return { value: "No winner yet", className: "text-sm text-gray-500 dark:text-gray-400" };
    }

    const isNoWinner = displayValues.winner === "No winner yet";
    const isSignificant = primaryMetricSignificance?.isSignificant;
    
    let tooltip = "";
    if (isSignificant) {
      tooltip = `Statistical significance reached! Variant ${displayValues.winner} is likely the best variant.${
        displayValues.winnerProb ? ` ${displayValues.winnerProb}% probability to be best.` : ""
      }`;
    } else if (!isNoWinner) {
      tooltip = `Variant ${displayValues.winner} is currently performing best, but statistical significance has not been reached yet.${
        displayValues.winnerProb ? ` ${displayValues.winnerProb}% probability to be best.` : ""
      }`;
    } else {
      tooltip = "No statistical significance reached yet";
    }

    return {
      value: isNoWinner ? "No winner yet" : `Variant ${displayValues.winner}`,
      className: `text-md font-bold cursor-help ${
        isSignificant 
          ? "text-green-600 dark:text-green-400" 
          : isNoWinner 
            ? "text-gray-500 dark:text-gray-400" 
            : "text-blue-600 dark:text-blue-400"
      }`,
      tooltip,
    };
  };

  const significanceStyles = getSignificanceStyles(displayValues.significance);
  const testStatusStyles = getTestStatusStyles(displayValues.testStatus);
  const winnerDisplay = getWinnerDisplay();

  return (
    <div className="col-span-12 xl:col-span-6">
      <Tooltip target="[data-pr-tooltip]" />
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-indigo-100 dark:border-gray-700 p-4 h-full relative">
        {loading && <InsetSpinner loading={loading} />}
        <div className="space-y-4">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <i className="pi pi-flask text-lg text-indigo-500" />
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">{experiment?.name || undefined}</h2>
              </div>
              {summary?.experiment_key && (
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-xs font-mono">
                  {summary.experiment_key}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span
                className={significanceStyles.className}
                data-pr-tooltip={significanceStyles.tooltip}
                data-pr-position="top"
              >
                {displayValues.significance}
              </span>
              <span className={testStatusStyles.className}>
                {displayValues.testStatus}
              </span>
            </div>
          </div>

          {/* Key Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MetricCard value={displayValues.userCount} label="Total Users" />
            <MetricCard value={displayValues.nVariants} label="Variants" />
            <MetricCard value={displayValues.daysLeft} label="Days Left" />
            <MetricCard value={displayValues.significanceLevel} label="Significance Level" />
          </div>

          {/* Winner & Experiment Details Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Winner Information */}
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-4 flex items-center gap-2">
                  <i className="pi pi-trophy text-lg text-yellow-500" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">Winner</h3>
                </div>
                <div className="col-span-8 text-right">
                  <div className={winnerDisplay.className} title={winnerDisplay.tooltip}>
                    {winnerDisplay.value}
                  </div>
                </div>
              </div>
              {displayValues.winnerProb && displayValues.winner !== "N/A" && displayValues.winner !== "No winner yet" && (
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {displayValues.winnerProb}% probability to be best
                </div>
              )}
            </div>

            {/* Period */}
            <InfoSection
              icon="pi-calendar"
              title="Period"
              value={`${formatDate(displayValues.startDate)} - ${formatDate(displayValues.endDate)}`}
              subtitle={summary?.est_days_left ? `${summary.est_days_left} days remaining` : undefined}
              iconColor="text-blue-500"
            />
          </div>
        </div>

        {/* Progress Bar */}
        {summary?.confidence_level && (
          <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Confidence Level</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {(summary.confidence_level * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${summary.confidence_level * 100}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AbTestSummaryCard;
