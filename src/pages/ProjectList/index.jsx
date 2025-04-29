import React, { useState, useEffect } from 'react';

import Sidebar from '../../layout/Sidebar';
import Header from '../../layout/Header';
import Tabs from '../../layout/Tabs';
import GameList from '../../components/GameSelector/GameList'

function ProjectList() {

  const [sidebarOpen, setSidebarOpen] = useState(false);


  return (
    <div className="flex h-screen overflow-hidden">

      {/* Sidebar */}
      {/* <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} /> */}
      {/* <GameListHeader /> */}

      {/* Content area */}
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">

        {/*  Site header */}
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <Tabs />

        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">

            {/* Dashboard actions */}
            <div className="sm:flex sm:justify-between sm:items-center mb-8">

              {/* Left: Title */}
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Project List</h1>
              </div>

            </div>


            {/* Cards */}
            <div>
              <GameList />
            </div>

          </div>
        </main>



      </div>
    </div>
  );
}

export default ProjectList;