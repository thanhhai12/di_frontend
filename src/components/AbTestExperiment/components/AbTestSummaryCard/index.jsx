import React from "react";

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
  // Handle loading state - show 0 instead of N/A
  const getDisplayValue = (value, defaultValue = 0) => {
    if (loading) return defaultValue;
    return value || defaultValue;
  };

  const getDisplayString = (value, defaultValue = "N/A") => {
    if (loading) return defaultValue;
    return value || defaultValue;
  };

  // Helper function to format dates to YYYY-MM-DD format
  const formatDate = (dateString) => {
    if (!dateString || dateString === "N/A" || dateString === "Ongoing") {
      return dateString;
    }
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return dateString; // Return original if invalid date
      }
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch (error) {
      return dateString; // Return original if error
    }
  };

  // Use passed props instead of calculating from summary
  const displayWinner = loading ? "N/A" : winner;
  const displayWinnerProb = loading ? null : winnerProb;
  const displayTestStatus = loading ? "LOADING" : testStatus;
  const displaySignificance = loading ? "LOADING" : significance;
  const displayNVariants = getDisplayValue(nVariants, 0);
  const displayUserCount = getDisplayValue(summary?.user_count, 0).toLocaleString();
  const startDateExp = getDisplayString(experimentStartDate, "N/A");
  const endDateExp = getDisplayString(experimentEndDate, "N/A");

  return (
    <div className="col-span-12 xl:col-span-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-indigo-100 dark:border-gray-700 p-4 h-full">
        {/* A/B Test Summary - Industry Best Practice Layout */}
        <div className="space-y-4">
          {/* Header Row - Experiment Name & Status */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-gray-200 dark:border-gray-700">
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
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  displaySignificance === "SIGNIFICANT"
                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                    : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                }`}
              >
                {displaySignificance}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">{displayTestStatus}</span>
            </div>
          </div>

          {/* Key Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{displayUserCount}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Total Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{displayNVariants}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Variants</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{loading ? "0" : getDaysLeft()}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Days Left</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {loading ? "0%" : summary?.confidence_level ? `${(summary.confidence_level * 100).toFixed(0)}%` : "N/A"}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Confidence</div>
            </div>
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
                  {displayWinner !== "N/A" ? (
                    <div
                      className="text-md font-bold text-blue-600 dark:text-blue-400 cursor-help"
                      title={
                        primaryMetricSignificance?.isSignificant
                          ? `Statistical significance reached!${
                              displayWinner !== "No winner yet"
                                ? ` Variant ${displayWinner} is likely the best variant.${
                                    displayWinnerProb ? ` ${displayWinnerProb}% probability to be best.` : ""
                                  }`
                                : ""
                            }`
                          : "No statistical significance reached yet"
                      }
                    >
                      {displayWinner === "No winner yet" ? "No winner yet" : `Variant ${displayWinner}`}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500 dark:text-gray-400">No winner yet</div>
                  )}
                </div>
              </div>
              {displayWinnerProb && displayWinner !== "N/A" && (
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {displayWinnerProb}% probability to be best
                </div>
              )}
            </div>

            {/* Period */}
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-4 flex items-center gap-2">
                  <i className="pi pi-calendar text-lg text-blue-500" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">Period</h3>
                </div>
                <div className="col-span-8 text-right">
                  <div className="text-md text-blue-600 dark:text-blue-100 font-semibold">
                    {formatDate(startDateExp)} - {formatDate(endDateExp)}
                  </div>
                  {endDateExp === "Ongoing" && (
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 rounded text-xs">
                      Active
                    </span>
                  )}
                </div>
              </div>
              {summary?.est_days_left && (
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {summary.est_days_left} days remaining
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar - Full Width */}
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
