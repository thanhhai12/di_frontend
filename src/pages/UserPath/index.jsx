import React, { useState, useEffect } from 'react';
import Header from '../../layout/Header';
import Sidebar from '../../layout/Sidebar';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import Tabs from '../../layout/Tabs';
import UserPath from '../../components/UserPath';

function UserPathPage() {
    const navigate = useNavigate();
    const selectedGame = useSelector((state) => state.game.selectedGame);


    return (
        <div className="flex h-screen">
            {/* Sidebar */}
            {/* <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} /> */}
            {/* Content area */}
            <div className="relative flex flex-col flex-1 p-6">
                {/* Main content */}
                {/* Page header */}
                <div className="sm:flex sm:justify-between sm:items-center mb-8">
                    <div className="mb-4 sm:mb-0">
                        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                            User Path
                        </h1>
                    </div>
                </div>

                {/* Content */}
                <UserPath />

            </div>
        </div>
    );
}

export default UserPathPage;