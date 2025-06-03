import React, { useState, useEffect } from 'react';

import Sidebar from '../../layout/Sidebar';
import Header from '../../layout/Header';
import Tabs from '../../layout/Tabs';

function BlankPage() {
  return (
    <div className="flex h-screen">

      {/* Sidebar */}
      {/* <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} /> */}
      {/* <GameListHeader /> */}

      {/* Content area */}
      <div className="relative flex flex-col flex-1">

        {/* Dashboard actions */}
        <div className="sm:flex sm:justify-between sm:items-center mb-8">

          {/* Left: Title */}
          <div className="mb-4 sm:mb-0">
            <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Blank Page</h1>
          </div>

        </div>


        {/* Cards */}
        <div>
          <div>
            <p>This is a blank page.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlankPage;

