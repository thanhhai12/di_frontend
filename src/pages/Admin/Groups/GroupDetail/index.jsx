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
      <div className="relative p-6 flex flex-col flex-1">
        {/* Main content */}
        {/* Page header */}
        <div className="sm:flex sm:justify-between sm:items-center mb-8">
          <div className="flex gap-2 bg-gray-200 p-2 rounded-xl">
            <button
              className={`px-4 py-2 rounded text-gray-800 font-semibold cursor-pointer`}
              onClick={() => navigate('/admin')}
            >
              User list
            </button>
            <button
              className={`px-4 py-2 rounded bg-blue-600 text-white font-semibold cursor-pointer`}
              onClick={() => navigate('/admin/people/groups')}
            >
              Group
            </button>
          </div>
        </div>

        {/* Content */}
        <AdminGroupDetail />

      </div>
    </div>
  );
}

export default AdminGroupDetailPage;