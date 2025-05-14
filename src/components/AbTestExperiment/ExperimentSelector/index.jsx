import { useSelector, useDispatch } from "react-redux";
import Select from 'react-select';
import React, { useState, useEffect } from 'react';
import { selectExperiment, deselectExperiment } from '../../../action/ExperimentSelect';

function ExperimentSelector() {
  const dispatch = useDispatch();
  const selectedExperiment = useSelector((state) => state.experiment.selectedExperiment);
  const [experimentList, setExperimentList] = useState([]);
  const experimentOptions = experimentList.map((experiment) => ({
    value: experiment.ab_test,
    label: experiment.ab_test,
  }));
  const [loading, setLoading] = useState(false);

  const setExperiment = (e) => {
    dispatch(selectExperiment(e))
  }

  useEffect(() => {
    const fetchExperiments = async () => {
      try {
        setLoading(true);
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/ab-test/experiments`

        const response = await fetch(url_builder);
        if (!response.ok) {
          const errorData = await response.json();
          setError(JSON.stringify(errorData));
          return;
        }
        const data = await response.json();
        setExperimentList(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchExperiments();
  }, []);

  return (
    <div>
      <div className="text-sm">
        <Select
          isLoading={loading}
          className=""
          value={selectedExperiment}
          options={experimentOptions}
          onChange={setExperiment}
          placeholder="Select an experiment"
        />
      </div>
    </div>
  );
}

export default ExperimentSelector;