import { useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import ErrorMessage from "../ErrorMessage";
import AbTestExperimentList from "./components/AbTestExperimentList";
import { useExperiments, useExperimentFilters } from "./hooks";

// Constants
const STORAGE_KEYS = {
  filterValue: "abOverview__FilterValues",
  filterId: "abOverview__FilterId",
};

/**
 * Main A/B Test Experiment management component
 * Handles fetching, filtering, and displaying experiments
 */
function AbTestExperiment({ 
  searchFilter, 
  statusFilter, 
  onRefreshReady, 
  onExperimentCountsChange,
  onLatestSyncTimeChange 
}) {
  const navigate = useNavigate();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();

  // Custom hooks for data management
  const {
    experiments,
    loading,
    error,
    fetchExperiments,
    clearError,
    experimentCounts,
  } = useExperiments(selectedGame?.id);

  const filteredExperiments = useExperimentFilters(experiments, searchFilter, statusFilter);

  // Clear localStorage when game changes
  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current && prevGameIdRef.current) {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    }
    prevGameIdRef.current = selectedGame?.id;
  }, [selectedGame?.id]);

  // Handle navigation when game changes
  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current && prevGameIdRef.current && selectedGame?.id) {
      navigate(`/${selectedGame.app_id}/ab-test-experiments`);
    }
  }, [selectedGame?.id, selectedGame?.app_id, navigate]);

  // Update experiment counts in parent component
  useEffect(() => {
    if (typeof onExperimentCountsChange === "function") {
      onExperimentCountsChange(experimentCounts);
    }
  }, [experimentCounts, onExperimentCountsChange]);

  // Expose refresh function to parent component
  useEffect(() => {
    if (typeof onRefreshReady === "function") {
      onRefreshReady(fetchExperiments);
    }
  }, [onRefreshReady, fetchExperiments]);

  // Fetch experiments when game changes
  useEffect(() => {
    fetchExperiments();
  }, [fetchExperiments]);

  // Early return for no game selected
  if (!selectedGame) {
    return (
      <div className="p-4 text-center text-gray-500 dark:text-gray-400">
        Please select an app to view experiments.
      </div>
    );
  }

  return (
    <div className="p-0">
      <AbTestExperimentList 
        experiments={filteredExperiments} 
        loading={loading} 
        onRefresh={fetchExperiments}
        onLatestSyncTimeChange={onLatestSyncTimeChange}
      />
      
      {error && (
        <ErrorMessage 
          message={error} 
          onClose={clearError} 
          duration={10000} 
        />
      )}
    </div>
  );
}

AbTestExperiment.propTypes = {
  searchFilter: PropTypes.string,
  statusFilter: PropTypes.string,
  onRefreshReady: PropTypes.func,
  onExperimentCountsChange: PropTypes.func,
  onLatestSyncTimeChange: PropTypes.func,
};

export default AbTestExperiment;
