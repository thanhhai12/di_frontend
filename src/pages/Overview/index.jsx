import React, { useState, useEffect } from 'react';
import Overview from '../../components/Overview';
import { useNavigate } from "react-router-dom";

function OverviewPage() {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = "Overview";
  }, []);

  return (
    <div className="flex w-full">
      {/* Content area */}
      <div className="relative flex flex-col flex-1 p-6">
        {/* Main content */}
        {/* Page header */}
        <div className="sm:flex sm:justify-between sm:items-center mb-8">
          <div className="mb-4 sm:mb-0">
            <div className="flex gap-2 bg-gray-200 p-2 rounded-xl">
              <button
                className={`px-4 py-2 rounded text-gray-800 font-semibold cursor-pointer`}
                onClick={() => navigate('/project-list')}
              >
                Project list
              </button>
              <button
                className={`px-4 py-2 rounded bg-blue-600 text-white font-semibold`}
              >
                Overview
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <Overview />

      </div>
    </div>
  );
}

export default OverviewPage;