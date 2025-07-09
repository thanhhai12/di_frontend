import React, { useState, useEffect } from 'react';
import Overview from '../../components/Overview';

function OverviewPage() {
    useEffect(() => {
        document.title = "Overview";
    }, []);

    return (
        <div className="flex w-full">
            {/* Content area */}
            <div className="relative flex flex-col flex-1 p-6">
                {/* Main content */}
                {/* Page header */}
                <div className="sm:flex sm:justify-between sm:items-center mb-8">
                    <div className="mb-4 sm:mb-0">
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                            Overview
                        </h1>
                    </div>
                </div>

                {/* Content */}
                <Overview />

            </div>
        </div>
    );
}

export default OverviewPage;