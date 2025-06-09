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
    localStorage.setItem('selectedExperiment', JSON.stringify(e.value));
    if (e.value && pathname.includes("/ab-test-overview")) {
      navigate(`/ab-test-overview/${e.value}`);
    }
  }

  useEffect(() => {
    const fetchExperiments = async () => {
      try {
        if (experimentList.length > 0) {
          return;
        }
        setLoading(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/experiments`
        url_builder += `?project_id=${selectedGame.id}`

        const response = await fetch(url_builder);
        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData);
          setLoading(false);
          return;
        }
        const data = await response.json();
        setExperimentList(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching experiments:', error);
      }
    };

    fetchExperiments();
    // Load saved experiment from localStorage
    const savedExperiment = localStorage.getItem('selectedExperiment');
    if (savedExperiment != "undefined" && savedExperiment != null) {
      const parsedExperiment = JSON.parse(savedExperiment);
      dispatch(selectExperiment(parsedExperiment));
    } else {
      dispatch(deselectExperiment());
    }

  }, []);

  return (
    <div>
      <div className="text-sm">
        <Dropdown
          loading={loading}
          value={selectedExperiment}
          onChange={setExperiment}
          options={experimentOptions}
          optionLabel="name"
          placeholder="Select experiment"
          filter
          showClear
          className="w-[200px]" />
      </div>
    </div>
  );
}

export default ExperimentSelector;