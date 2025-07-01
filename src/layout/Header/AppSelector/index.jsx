import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Dropdown } from "primereact/dropdown";
import { selectApp } from "../../../action/AppSelect";
import { selectExperiment, deselectExperiment } from "../../../action/ExperimentSelect";
import { useParams, useLocation, useNavigate } from "react-router-dom";

function AppSelector() {
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [projectList, setProjectList] = useState([]);
  const [loading, setLoading] = useState(false);

  const projectOptions = projectList.map(({ id, project, app_full_name, app_id, platform }) => ({
    value: id,
    icon: project.icon_url,
    name: app_full_name,
    app_id,
    platform,
  }));

  const setGame = (e) => {
    const selected = projectList.find((game) => game.id === e.value);
    dispatch(selectApp(selected));
    // localStorage.setItem('selectedGame', JSON.stringify(selected));

    const currentPath = location.pathname;
    const pathParts = currentPath.split("/");
    const routePath = pathParts.slice(2).join("/");
    navigate(`/${selected.app_id}/${routePath}`);
  };

  useEffect(() => {
    const fetchGames = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${window.env.API_URL}/api/game-list/project-platforms/`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setProjectList(Array.isArray(data) ? data : []);

        const selected = data.find((game) => game.app_id == projectId || game.id == projectId || game.project?.id == projectId);
        if (selected) {
          dispatch(selectApp(selected));
        } else {
          // IMPORTANT, don't redirect to project-list
          if (!location.pathname.startsWith('/projects')) {
            navigate("/project-list")
          }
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
      // Only redirect to project-list if not on projects routes
      if (!location.pathname.startsWith('/projects')) {
        navigate("/project-list")
      }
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
        <img src={option.icon} className="w-8 h-8 mr-2 rounded-full" alt="" />
        <div>
          <div className="text-[12px]">{option.name}</div>
          <div className="text-[10px] text-gray-800 leading-tight">
            {option.app_id} | {option.platform}
          </div>
        </div>
      </div>
    ) : (
      <span className="text-[14px] text-gray-500">{props.placeholder}</span>
    );

  const gameOptionTemplate = (option) => (
    <div className="flex items-center">
      <img src={option.icon} className="w-[24px] h-[24px] mr-2 rounded-full" alt="" />
      <div>
        <div>{option.name}</div>
        <div className="text-[12px] text-gray-800">
          {option.app_id} | {option.platform}
        </div>
      </div>
    </div>
  );
  return (
    <div className="flex-shrink-0">
      {" "}
      <Dropdown
        id={`app-selector-${selectedGame?.id || "default"}`}
        name={`selectedApp-${selectedGame?.app_id || "none"}`}
        loading={loading}
        value={selectedGame?.id}
        onChange={setGame}
        options={projectOptions}
        optionLabel="name"
        placeholder="Select app"
        itemTemplate={gameOptionTemplate}
        valueTemplate={selectedGameTemplate}
        filter
        filterPlaceholder="Search"
        showFilterClear
        scrollHeight="250px"
        className="!border-gray-200/60 dark:!border-gray-700/60 hover:!border-blue-300 dark:hover:!border-blue-600 transition-all duration-200"
        panelClassName="!shadow-lg !border-gray-200/60 dark:!border-gray-700/60"
      />
    </div>
  );
}

export default AppSelector;
