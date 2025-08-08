import React from "react";
import AbTestItemOverview from "../../../components/AbTestExperiment/components/AbTestItemOverview";

function AbTestItemOverviewPage() {
  return (
    <div className="flex w-full min-h-screen bg-gray-50 dark:bg-gray-950 flex-col items-center justify-start">
      <div className="w-full">
        {/* Header */}
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">A/B Test Experiment</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Detailed analysis of experiment results and variants</p>
            </div>
          </div>
        </div>
        {/* Main Content */}
        <div className="relative flex flex-col flex-1 p-4">
          <AbTestItemOverview />
        </div>
      </div>
    </div>
  );
}

export default AbTestItemOverviewPage;
