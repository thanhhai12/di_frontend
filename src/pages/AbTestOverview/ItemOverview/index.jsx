import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import AbTestItemOverview from '../../../components/AbTestExperiment/components/AbTestItemOverview';

function AbTestItemOverviewPage() {
    const navigate = useNavigate();

    useEffect(() => {
    }, []);

    return (
        <div className="flex w-full">
            {/* Sidebar */}
            {/* <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} /> */}
            {/* Content area */}
            <div className="relative flex flex-col flex-1 p-6">
                {/* Main content */}
                {/* Page header */}
                <div className="sm:flex sm:justify-between sm:items-center mb-8">
                    <div className="mb-4 sm:mb-0">
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                            A/B Test Overview
                        </h1>
                    </div>
                </div>

                {/* Content */}
                <AbTestItemOverview />

            </div>
        </div>
    );
}

export default AbTestItemOverviewPage;