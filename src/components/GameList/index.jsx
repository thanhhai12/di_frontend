import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from "react-redux";
import { increment, decrement } from '../../action/counter';
import { selectGame, deselectGame } from '../../action/GameSelect';
import { Button } from 'primereact/button';
import { useNavigate, useSearchParams } from 'react-router-dom';


function GameList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const [projectList, setProjectList] = useState([]);
  const counter = useSelector((state) => state.counter);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const dispatch = useDispatch();

  const testRedux = () => {
    console.log('Counter value:', counter);
    dispatch(increment(1));
    console.log('Counter value after:', counter);
  }
  const selectAGame = (game) => {
    localStorage.setItem('selectedGame', JSON.stringify(game));
    dispatch(selectGame(game));
    if (redirect) {
      navigate(redirect);
    } else {
      navigate('/');
    }
  }

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem("userToken");
        if (!token) {
          navigate('/login');
          return;
        }

        const base_url = window.env.API_URL;
        const response = await fetch(`${base_url}/api/game-list/`, {
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch projects');
        }
        
        const data = await response.json();
        setProjectList(data);
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchProjects();
  }, [navigate]);



  return (
    <div className="flex gap-x-[30px] flex-wrap">

      {/* Cards */}
      {projectList.map((projectPlatform) => (
        <div key={projectPlatform.app_id} className={`bg-cover bg-center bg-no-repeat col-span-full sm:col-span-6 xl:col-span-4 px-5 pt-5 pb-5 dark:bg-gray-800 
          shadow-lg rounded-xl border border-gray-200 dark:border-gray-700/60 mb-6 cursor-pointer transition-transform duration-300 
          hover:scale-105 ${selectedGame && selectedGame.app_name === projectPlatform.app_name
            ? 'ring-5 ring-blue-800'
            : ''
          }`}
          onClick={selectAGame.bind(this, projectPlatform)}
          style={{
            backgroundImage: `url(${projectPlatform.project.icon_url})`
          }}
        >
          <div>
            <h2 className='font-bold bg-white p-3 rounded-xl'>{projectPlatform.app_name}</h2>
            <div className='h-[120px]'></div>
            {/* <div>{project.app_project_id}</div>
            <div>{project.app_property_id}</div>
            <div>{project.app_id}</div>
            <h2>{project.platform}</h2> */}
          </div>
        </div>
      ))}
    </div>
  );
}

export default GameList;