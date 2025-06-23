import React, { useState, useEffect } from 'react';
import { GameList } from '../../components/ProjectManagement';
import { ProjectPlatformsProvider } from '../../context/ProjectPlatformsContext';

function ProjectList() {

  const [sidebarOpen, setSidebarOpen] = useState(false);


  return (
    <div className="flex h-screen">

      {/* Sidebar */}
      {/* <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} /> */}
      {/* <GameListHeader /> */}

      {/* Content area */}
      <div className="relative flex flex-col flex-1">

        {/*  Site header */}

        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">

            {/* Dashboard actions */}
            <div className="sm:flex sm:justify-between sm:items-center mb-8">

              {/* Left: Title */}
              <div className="mb-4 sm:mb-0">
                <h1 className="text-xl md:text-2xl text-gray-800 dark:text-gray-100 font-bold">Project List</h1>
              </div>

            </div>            {/* Cards */}
            <div>
              <ProjectPlatformsProvider>
                <GameList />
              </ProjectPlatformsProvider>
            </div>

          </div>
        </main>



      </div>
    </div>
  );
}

export default ProjectList;