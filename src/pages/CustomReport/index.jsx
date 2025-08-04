import React, { useState, useEffect } from 'react';
import Header from '../../layout/Header';
import Sidebar from '../../layout/Sidebar';
import AbTestTicket from '../../components/AbTestTicket';
import { useSelector, useDispatch } from "react-redux";
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Tabs from '../../layout/Tabs';

function CustomReport() {
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const selectedGame = useSelector((state) => state.game.selectedGame);
    const { pathname } = useLocation();
    const isDetailView = pathname.includes('/ab-test-advanced-analysis/');

    useEffect(() => {
        document.title = "A/B Test Custom Report";
    }, []);

    useEffect(() => {
        // if (!selectedGame) {
        //     navigate('/project-list?redirect=/ab-test-advanced-analysis');
        // }
    }, [selectedGame, navigate]);

    return (
        <div className="flex h-screen">
            {/* Content area */}
            <div className="relative flex flex-col flex-1">
                {/* Header */}

                {/* Main content */}
                <main className={`grow ${isDetailView ? 'hidden' : ''}`}>
                    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">

                        {/* Page header */}
                        {/* <div className="sm:flex sm:justify-between sm:items-center mb-8">
                            <div className="mb-4 sm:mb-0">
                                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                                    Custom Ticket
                                </h1>
                            </div>
                        </div> */}

                        {/* Content */}
                        <AbTestTicket />

                    </div>
                </main>
                <Outlet />
            </div>
        </div>
    );
}

export default CustomReport;