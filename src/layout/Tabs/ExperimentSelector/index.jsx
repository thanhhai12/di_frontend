import { useSelector, useDispatch } from "react-redux";
import Select from 'react-select';
import React, { useState, useEffect } from 'react';
import { selectExperiment, deselectExperiment } from '../../../action/ExperimentSelect';
import { Dropdown } from 'primereact/dropdown';
import { useNavigate, useLocation } from 'react-router-dom';

function ExperimentSelector() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { pathname } = location;
  const selectedExperiment = useSelector((state) => state.experiment.selectedExperiment);
  const [experimentList, setExperimentList] = useState([]);
  const experimentOptions = experimentList.map((experiment) => ({
    value: experiment.ab_test,
    name: experiment.ab_test,
  }));
  const [loading, setLoading] = useState(false);
  const selectedGame = useSelector((state) => state.game.selectedGame);

  const setExperiment = (e) => {
    dispatch(selectExperiment(e.value))
    // localStorage.setItem('selectedExperiment', JSON.stringify(e.value));
    if (e.value && pathname.includes("/ab-test-overview")) {
      navigate(`/${selectedGame.app_id}/ab-test-overview/${e.value}`);
    }
  }

  useEffect(() => {
    const fetchExperiments = async () => {
      try {
        if (!selectedGame) return
        setLoading(true);
        dispatch(deselectExperiment());
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/experiments`
        url_builder += `?project_id=${selectedGame.id}`

        const response = await fetch(url_builder);
        if (response.ok) {
          const data = await response.json();
          setExperimentList(data);
        } else {
          const errorData = await response.json();
          setError(errorData);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching experiments:', error);
        setLoading(false);
      }
    };

    fetchExperiments();
    // Load saved experiment from localStorage
    // const savedExperiment = localStorage.getItem('selectedExperiment');
    // if (savedExperiment != "undefined" && savedExperiment != null) {
    //   const parsedExperiment = JSON.parse(savedExperiment);
    //   dispatch(selectExperiment(parsedExperiment));
    // } else {
    //   dispatch(deselectExperiment());
    // }
    return () => {
      dispatch(deselectExperiment());
    };

  }, [selectedGame]);

  const visible = pathname.includes("/ab-test-overview/") || pathname.includes("/ab-test-custom-report")

  if (visible) return (
    <div>
      <div className="flex items-center h-10">
        <Dropdown
          loading={loading}
          value={selectedExperiment}
          onChange={setExperiment}
          options={experimentOptions}
          optionLabel="name"
          placeholder="Select experiment"
          filter
          showClear
          className="w-[200px] text-center"
          style={{
            height: '2.75rem',
            fontSize: '0.75rem',
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
          }}
          ariaLabel="Select experiment"
        />
      </div>
    </div>
  );
}

export default ExperimentSelector;