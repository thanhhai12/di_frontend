import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import AdminGroupDetail from '../../../../components/Admin/GroupList/GroupDetail';

function AdminGroupDetailPage() {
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
                    </div>
                </div>

                {/* Content */}
                <AdminGroupDetail />

            </div>
        </div>
    );
}

export default AdminGroupDetailPage;