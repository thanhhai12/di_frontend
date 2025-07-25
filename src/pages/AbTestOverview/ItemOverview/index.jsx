import React from 'react';
import AbTestOverviewFilterPanel from '../../../components/AbTestExperiment/AbTestItemOverview/AbTestOverviewFilterPanel';
import PvalueViewer from '../../../components/AbTestExperiment/AbTestItemOverview/PValueTable';
import AbTestItemOverview from '../../../components/AbTestExperiment/AbTestItemOverview';

function AbTestItemOverviewPage() {
    return (
        <div className="flex w-full">
            <div className="relative flex flex-col flex-1 p-6">
                <div className="sm:flex sm:justify-between sm:items-center mb-8">
                    <div className="mb-4 sm:mb-0">
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                            A/B Test Overview
                        </h1>
                    </div>
                </div>
                {/* Use the main AbTestItemOverview component, which already includes filter panel and p-value table */}
                <AbTestItemOverview />
            </div>
        </div>
    );
}

export default AbTestItemOverviewPage;