import React, { useState, useEffect } from 'react';
import Header from '../../layout/Header';
import Sidebar from '../../layout/Sidebar';
import { useSelector, useDispatch } from "react-redux";
import Tabs from '../../layout/Tabs';
import AbTestExperiment from '../../components/AbTestExperiment';
import { Outlet } from 'react-router-dom';
import { useLocation, useNavigate } from 'react-router-dom';

function AbTestOverview() {
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const selectedGame = useSelector((state) => state.game.selectedGame);
    const { pathname } = useLocation();
    const isDetailView = pathname.includes('/ab-test-overview/');


    useEffect(() => {
        document.title = "A/B Test Overview";
    }, []);
    
    useEffect(() => {
        if (!selectedGame) {
            // navigate('/project-list?redirect=/ab-test-overview');
        }
    }, [selectedGame, navigate]);

    return (
        <div className="flex">
            {/* Content area */}
            <div className={`relative flex flex-col flex-1 p-6 ${isDetailView ? 'hidden' : ''}`}>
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
                <AbTestExperiment />

            </div>
            <Outlet />
        </div>
    );
}

export default AbTestOverview;