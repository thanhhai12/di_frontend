import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from "react-redux";
import { increment, decrement } from '../../action/counter';
import { selectGame, deselectGame } from '../../action/GameSelect';
import { Button } from 'primereact/button';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ProjectList from './ProjectList';
import ProjectCreate from './ProjectCreate';
import ProjectUpdate from './ProjectUpdate';
import ProjectDetail from './ProjectDetail';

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
        const response = await fetch(`${base_url}/api/game-list/project-platforms/`, {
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-4">
      {projectList.map((projectPlatform) => (
        <div
          key={projectPlatform.id}
          className={`
            relative overflow-hidden rounded-2xl shadow-lg transition-all duration-300
            hover:shadow-2xl hover:-translate-y-1 cursor-pointer
            ${selectedGame?.app_full_name === projectPlatform.app_full_name ? 'ring-4 ring-blue-500' : ''}
          `}
          onClick={() => selectAGame(projectPlatform)}
        >
          {/* Card Background with Overlay */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${projectPlatform.project?.icon_url})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          </div>

          {/* Card Content */}
          <div className="relative h-48 flex flex-col justify-end p-6">
            <h2 className="text-xl font-bold text-white mb-2">
              {projectPlatform.app_full_name}
            </h2>
            <p className="text-sm text-gray-200">
              {projectPlatform.project?.app_project_id}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default GameList;

export {
  ProjectList,
  ProjectCreate,
  ProjectUpdate,
  ProjectDetail
};