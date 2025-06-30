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

    useEffect(() => {
        document.title = "User Path";
    }, []);

    return (
        <div className="flex h-screen">
            {/* Sidebar */}
            {/* <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} /> */}
            {/* Content area */}
            <div className="relative flex flex-col flex-1 p-3">
                {/* Main content */}
                {/* Page header */}

                {/* Content */}
                <UserPath />

            </div>
        </div>
    );
}

export default UserPathPage;