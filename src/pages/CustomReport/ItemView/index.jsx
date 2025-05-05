import React, { useState } from 'react';
import Header from '../../../layout/Header';
import Sidebar from '../../../layout/Sidebar';
import { Button } from 'primereact/button';
import AbTestTicketInfo from '../../../components/AbTestTicket/AbTestTicketInfo';
import AbTestChart from '../../../components/AbTestTicket/AbTestChart';
import Tabs from '../../../layout/Tabs';


function CustomReportItem() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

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
                                    Custom Report Detail
                                </h1>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-sm border border-gray-200 dark:border-gray-700 p-6">
                            <div className="" >
                                <AbTestTicketInfo />
                            </div>
                        </div>

                        <div>
                            <div className="mt-5">
                                <AbTestChart />
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default CustomReportItem;