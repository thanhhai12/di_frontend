import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Dropdown } from "primereact/dropdown";
import { selectApp } from "../../../action/AppSelect";
import { useParams, useLocation, useNavigate } from "react-router-dom";

const saveKeys = {
  recentProject: "recentProjectId",
};

const updateRecentProjects = (projectId) => {
  let recent = [];
  try {
    recent = JSON.parse(localStorage.getItem(saveKeys.recentProject)) || [];
  } catch {}
  // Remove if exists, then unshift to front
  recent = recent.filter((id) => id !== projectId);
  recent.unshift(projectId);
  // Keep only latest 10
  if (recent.length > 10) recent = recent.slice(0, 10);
  localStorage.setItem(saveKeys.recentProject, JSON.stringify(recent));
};

function AppSelector() {
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [projectList, setProjectList] = useState([]);
  const [loading, setLoading] = useState(false);

  const projectOptions = projectList.map(
    ({ id, project, app_full_name, app_id, platform }) => ({
      value: id,
      icon: project.icon_url,
      name: app_full_name,
      app_id,
      platform,
    })
  );

  const setGame = (e) => {
    const selected = projectList.find((app) => app.id === e.value);
    dispatch(selectApp(selected));
    // localStorage.setItem('selectedGame', JSON.stringify(selected));

    const currentPath = location.pathname;
    const pathParts = currentPath.split("/");
    const routePath = pathParts.slice(2).join("/");
    navigate(`/${selected.app_id}/${routePath}`);
    updateRecentProjects(selected.id);
  };

  useEffect(() => {
    const fetchGames = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${window.env.API_URL}/api/game-list/project-platforms/`
        );
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setProjectList(Array.isArray(data) ? data : []);

        const selected = data.find(
          (game) =>
            game.app_id == projectId ||
            game.id == projectId ||
            game.project?.id == projectId
        );
        if (selected) {
          dispatch(selectApp(selected));
        } else {
          navigate("/project-list");
        }
      } catch (error) {
        console.error("Error fetching games:", error);
        setProjectList([]);
      } finally {
        setLoading(false);
      }
    };

    if (projectId) {
      fetchGames();
    } else {
      navigate("/project-list");
    }

    // if (!projectId) {
    //   const savedGame = localStorage.getItem('selectedGame');
    //   if (savedGame) {
    //     dispatch(selectApp(JSON.parse(savedGame)));
    //   }
    // }
  }, [dispatch]);

  const selectedGameTemplate = (option, props) =>
    option ? (
      <div className="flex items-center px-2 py-0">
        <img src={option.icon} className="w-8 h-8 mr-4 rounded-full" alt="" />
        <div>
          <div className="text-sm">{option.name}</div>
          <div className="text-xs text-gray-800 leading-tight">
            {option.app_id} | {option.platform}
          </div>
        </div>
      </div>
    ) : (
      <span className="flex items-center text-left w-full h-full text-sm text-gray-500 min-h-[2.5rem]">{props.placeholder}</span>
    );

  const gameOptionTemplate = (option) => (
    <div className="flex items-left">
      <img src={option.icon} className="w-8 h-8 mr-4 rounded-full" alt="" />
      <div>
        <div>{option.name}</div>
        <div className="text-xs text-gray-800">
          {option.app_id} | {option.platform}
        </div>
      </div>
    </div>
  );
  return (
    <div className="flex-col h-full">
      <Dropdown
        id={`app-selector-${selectedGame?.id || "default"}`}
        name={`selectedApp-${selectedGame?.app_id || "none"}`}
        loading={loading}
        value={selectedGame?.id}
        onChange={setGame}
        options={projectOptions}
        optionLabel="name"
        placeholder="Select an app..."
        itemTemplate={gameOptionTemplate}
        valueTemplate={selectedGameTemplate}
        filter
        filterPlaceholder="Search"
        showFilterClear
        scrollHeight="16rem"
        className="w-84 !border-gray-300/60 dark:!border-gray-700/60 hover:!border-blue-300 dark:hover:!border-blue-600 transition-all duration-200 h-12 min-h-0"
        panelClassName="!shadow-lg !border-gray-200/60 dark:!border-gray-700/60 overflow-y-auto"
        style={{ height: "3.5rem", minHeight: 0 }}
        pt={{
          root: {
            style: {
              borderColor: "#d1d5db",
              padding: "0rem",
              fontSize: "small",
              display: "flex",
              minHeight: "3rem",
            },
          },
          label: {
            style: {
              borderColor: "#d1d5db",
              padding: "0rem",
              fontSize: "small",
              width: "100%",
              display: "flex",
              minHeight: "2.5rem",
            },
          },
          trigger: {
            style: {
              borderColor: "#d1d5db",
              padding: "0rem",
              fontSize: "small",
            },
          },
        }}
      />
    </div>
  );
}

export default AppSelector;
