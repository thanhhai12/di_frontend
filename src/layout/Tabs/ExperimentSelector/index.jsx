import { useSelector, useDispatch } from "react-redux";
import React, { useState, useEffect } from "react";
import { selectExperiment, deselectExperiment } from "../../../action/ExperimentSelect";
import { Dropdown } from "primereact/dropdown";
import { useNavigate, useLocation } from "react-router-dom";

function ExperimentSelector() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { pathname } = location;
  const selectedExperiment = useSelector((state) => state.experiment.selectedExperiment);
  const [experimentList, setExperimentList] = useState([]);
  const experimentOptions = (experimentList || []).map((experiment) => ({
    value: experiment.experiment_key,
    name: experiment.experiment_key || undefined,
  }));
  const [loading, setLoading] = useState(false);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const [previousAppId, setPreviousAppId] = useState(null);

  const setExperiment = (e) => {
    dispatch(selectExperiment(e.value));
    if (e.value && pathname.includes("/ab-test-experiment")) {
      navigate(`/${selectedGame.app_id}/ab-test-experiment/${e.value}`);
    }
  };

  useEffect(() => {
    const fetchExperiments = async () => {
      try {
        if (!selectedGame) return;
        setLoading(true);

        // Only deselect experiment if the app has actually changed
        if (previousAppId && previousAppId !== selectedGame.id) {
          dispatch(deselectExperiment());
        }

        const token = localStorage.getItem("userToken");
        const base_url = window.env?.API_URL || "";
        let url_builder = `${base_url}/api/ab-test/experiments/`;
        url_builder += `?app_id=${selectedGame.id}`;

        const response = await fetch(url_builder, {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (response.ok) {
          const data = await response.json();
          console.log("ExperimentSelector - Fetched data:", data);
          // Handle new response format - extract experiments array
          if (data.results && Array.isArray(data.results)) {
            setExperimentList(data.results);
          } else if (data.experiments && Array.isArray(data.experiments)) {
            setExperimentList(data.experiments);
          } else if (Array.isArray(data)) {
            // Fallback for old response format
            setExperimentList(data);
          } else {
            console.warn("Unexpected response format:", data);
            setExperimentList([]);
          }
        } else {
          const errorData = await response.json();
          console.error("Error response:", errorData);
          setExperimentList([]);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching experiments:", error);
        setLoading(false);
      }
    };

    fetchExperiments();

    // Update previous app ID
    if (selectedGame) {
      setPreviousAppId(selectedGame.id);
    }

    // Only cleanup when component unmounts or app changes
    return () => {
      // Only deselect if we're actually changing games
      if (previousAppId && selectedGame && previousAppId !== selectedGame.id) {
        dispatch(deselectExperiment());
      }
    };
  }, [selectedGame]);

  const visible = pathname.includes("/ab-test-experiment/") || pathname.includes("/ab-test-advanced-analysis");

  if (visible)
    return (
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
            className="w-[200px]"
            ariaLabel="Select experiment"
          />
        </div>
      </div>
    );
}

export default ExperimentSelector;
