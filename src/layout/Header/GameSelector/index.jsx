import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from "react-redux";
import { Dropdown } from 'primereact/dropdown';
import { selectGame } from '../../../action/GameSelect';
import { deselectExperiment } from '../../../action/ExperimentSelect';
import { useParams, useLocation, useNavigate } from 'react-router-dom';

function GameSelector() {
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
    dispatch(selectGame(selected));
    dispatch(deselectExperiment());
    // localStorage.setItem('selectedGame', JSON.stringify(selected));
    
    const currentPath = location.pathname;
    const pathParts = currentPath.split('/');
    const routePath = pathParts.slice(2).join('/')
    navigate(`/${selected.id}/${routePath}`);
  };

  useEffect(() => {
    const fetchGames = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${window.env.API_URL}/api/game-list/project-platforms/`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setProjectList(Array.isArray(data) ? data : []);

        if (projectId) {
          const selected = data.find((game) => game.id == projectId);
          dispatch(selectGame(selected));
        }

      } catch (error) {
        console.error('Error fetching games:', error);
        setProjectList([]);
      } finally {
        setLoading(false);
      }
    };

    fetchGames();

    // if (!projectId) {
    //   const savedGame = localStorage.getItem('selectedGame');
    //   if (savedGame) {
    //     dispatch(selectGame(JSON.parse(savedGame)));
    //   }
    // }
  }, [dispatch]);

  const selectedGameTemplate = (option, props) =>
    option ? (
      <div className="flex items-center px-1 py-0">
        <img src={option.icon} className="w-5 h-5 mr-1 rounded-full" alt="" />
        <div>
          <div className="text-[15px] text-gray-500 leading-tight">{option.name}</div>
          <div className="text-[11px] text-gray-500 leading-tight">
            {option.app_id} | {option.platform}
          </div>
        </div>
      </div>
    ) : (
      <span className="text-[15px] text-gray-500">{props.placeholder}</span>
    );

  const gameOptionTemplate = (option) => (
    <div className="flex items-center">
      <img src={option.icon} className="w-[35px] h-[35px] mr-2 rounded-full" alt="" />
      <div>
        <div>{option.name}</div>
        <div className="text-[11px] text-gray-500">
          {option.app_id} | {option.platform}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <Dropdown
        loading={loading}
        value={selectedGame?.id}
        onChange={setGame}
        options={projectOptions}
        optionLabel="name"
        placeholder="Select game"
        itemTemplate={gameOptionTemplate}
        valueTemplate={selectedGameTemplate}
        filter
        filterPlaceholder="Search"
        showFilterClear
        panelClassName="!max-h-[500px] !min-w-[300px] overflow-auto"
        scrollHeight="250px"
      />
    </div>
  );
}

export default GameSelector;