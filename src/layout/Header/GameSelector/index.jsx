import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from 'primereact/button';
import { useSelector, useDispatch } from "react-redux";
import { Dropdown } from 'primereact/dropdown';
import { selectGame, deselectGame } from '../../../action/GameSelect';
import { selectExperiment, deselectExperiment } from '../../../action/ExperimentSelect';

function GameSelector() {
  const dispatch = useDispatch();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [projectList, setProjectList] = useState([]);
  const projectOptions = Array.isArray(projectList) ? projectList.map((projectPlatform) => ({
    value: projectPlatform.id,
    icon: projectPlatform.project.icon_url,
    name: projectPlatform.app_full_name,
  })) : [];
  const [loading, setLoading] = useState(false);

  const setGame = (e) => {
    const selectedGame = projectList.find((game) => game.id === e.value);
    dispatch(selectGame(selectedGame));
    dispatch(deselectExperiment());
    localStorage.setItem('selectedGame', JSON.stringify(selectedGame));
  }

  useEffect(() => {
    const fetchGames = async () => {
      try {
        setLoading(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/game-list/project-platforms/`

        const response = await fetch(url_builder);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setProjectList(Array.isArray(data) ? data : []);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching experiments:', error);
        setProjectList([]);
        setLoading(false);
      }
    };

    fetchGames();
    // Load saved game from localStorage
    const savedGame = localStorage.getItem('selectedGame');
    if (savedGame) {
      const parsedGame = JSON.parse(savedGame);
      dispatch(selectGame(parsedGame));
    }
  }, []);



  const selectedGameTemplate = (option, props) => {
    if (option) {
      return (
        <div className="flex items-center">
          <img src={option.icon}
            className="w-[30px] h-[30px] mr-2"
          />
          <div>{option.name}</div>
        </div>
      );
    }
    return <span>{props.placeholder}</span>;
  };

  const gameOptionTemplate = (option) => {
    return (
      <div className="flex items-center">
        <img src={option.icon}
          className="w-[30px] h-[30px] mr-2"
        />
        <div>{option.name}</div>
      </div>
    );
  };
  return (
    <div>
      <Dropdown
        loading={loading}
        value={selectedGame?.id}
        onChange={setGame}
        options={projectOptions}
        optionLabel="name"
        placeholder="Select game"
        className=""
        itemTemplate={gameOptionTemplate}
        valueTemplate={selectedGameTemplate}
      />
    </div>

  );
}

export default GameSelector;