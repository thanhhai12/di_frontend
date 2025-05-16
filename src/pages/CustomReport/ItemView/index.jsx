import React, { useState } from 'react';
import Header from '../../../layout/Header';
import Sidebar from '../../../layout/Sidebar';
import { Button } from 'primereact/button';
import AbTestTicketDetail from '../../../components/AbTestTicket/AbTestTicketDetail';
import Tabs from '../../../layout/Tabs';


function CustomReportItem() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen">

            {/* Sidebar */}
            {/* <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} /> */}
            {/* Content area */}
            <div className="relative flex flex-col flex-1 p-6">
                {/* Header */}

                {/* Page header */}
                <div className="sm:flex sm:justify-between sm:items-center mb-8">
                    <div className="mb-4 sm:mb-0">
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                            Custom Report Detail
                        </h1>
                    </div>
                </div>

                {/* Content */}
                <div>
                    <AbTestTicketDetail />
                </div>
            </div>
        </div>
    );
}

export default CustomReportItem;