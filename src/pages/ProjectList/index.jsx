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
          <div className="py-4 w-full mx-auto">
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
