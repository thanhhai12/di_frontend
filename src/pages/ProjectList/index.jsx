import { GameList } from "../../components/ProjectManagement";
import { ProjectPlatformsProvider } from "../../context/ProjectPlatformsContext";
import { useNavigate } from "react-router-dom";

function ProjectList() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen">

      {/* Content area */}
      <div className="relative flex flex-col flex-1">
        {/*  Site header */}

        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-4 w-full max-w-9xl mx-auto">
            {/* Cards */}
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
