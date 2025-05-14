import React, { useState, useEffect } from 'react';
import Header from '../../layout/Header';
import Sidebar from '../../layout/Sidebar';
import AbTestTicket from '../../components/AbTestTicket';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import Tabs from '../../layout/Tabs';

function AbTestOverview() {
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const selectedGame = useSelector((state) => state.selectedGame);

    useEffect(() => {
        if (!selectedGame) {
            navigate('/project-list?redirect=/ab-test-custom-report');
        }
    }, [selectedGame, navigate]);

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Sidebar */}
            {/* <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} /> */}
            {/* Content area */}
            <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
                {/* Header */}
                <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
                <Tabs />

                {/* Main content */}
                <main className="grow">
                    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">

                        {/* Page header */}
                        <div className="sm:flex sm:justify-between sm:items-center mb-8">
                            <div className="mb-4 sm:mb-0">
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                                    A/B Test Overview
                                </h1>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-sm border border-gray-200 dark:border-gray-700 p-6">
                            <AbTestTicket />
                        </div>

                    </div>
                </main>
            </div>
        </div>
    );
}

export default AbTestOverview;