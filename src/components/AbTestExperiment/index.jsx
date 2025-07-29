import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import ErrorMessage from "../ErrorMessage";
import ExperimentList from "./components/ExperimentList";
import { getExperiments } from "./api/experimentApi";

function AbTestExperiment({ searchFilter, statusFilter, onRefreshReady, onExperimentCountsChange }) {
  const navigate = useNavigate();
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const prevGameIdRef = useRef();
  const [experimentList, setExperimentList] = useState([]);
  const [filteredExperiments, setFilteredExperiments] = useState([]);
  const [experimentData, setExperimentData] = useState(null);
  const [totalTickets, setTotalTickets] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [ticketPerPage, setTicketPerPage] = useState(10);

  const savedKey = {
    filterValue: "abOverview__FilterValues",
    filterId: "abOverview__FilterId",
  };

  // Filter experiments based on search and status
  useEffect(() => {
    let filtered = [...experimentList];

    // Apply search filter
    if (searchFilter && searchFilter.trim()) {
      const search = searchFilter.toLowerCase().trim();
      filtered = filtered.filter(
        (exp) =>
          (exp.name || "").toLowerCase().includes(search) ||
          (exp.experiment_key || "").toLowerCase().includes(search) ||
          (exp.description || "").toLowerCase().includes(search)
      );
    }

    // Apply status filter
    if (statusFilter && statusFilter !== "all") {
      filtered = filtered.filter((exp) => exp.status === statusFilter);
    }

    setFilteredExperiments(filtered);

    // Calculate counts for each status and call onExperimentCountsChange
    if (typeof onExperimentCountsChange === "function") {
      const counts = {
        running: 0,
        completed: 0,
        draft: 0,
        paused: 0,
        archived: 0,
        total: 0,
      };
      experimentList.forEach((exp) => {
        const status = (exp.status || "").toLowerCase();
        if (counts.hasOwnProperty(status)) {
          counts[status]++;
        }
        counts.total++;
      });
      onExperimentCountsChange(counts);
    }
  }, [experimentList, searchFilter, statusFilter, onExperimentCountsChange]);

  useEffect(() => {
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (prevGameIdRef.current) {
        const settingLs = [savedKey.filterValue, savedKey.filterId];
        for (const settingKey of settingLs) {
          localStorage.removeItem(settingKey);
        }
      }
    }
  }, [selectedGame]);

  // Define fetchExperiments function outside useEffect so it can be reused
  const fetchExperiments = useCallback(
    async (page, ticketPerPage) => {
      try {
        if (!selectedGame) return;
        setLoading(true);
        setError(null); // Clear previous errors

        // Use the API function instead of direct fetch
        const data = await getExperiments(selectedGame.id);

        // Handle DRF paginated response format
        if (data.results && Array.isArray(data.results)) {
          // DRF pagination response
          setExperimentList(data.results);
          setExperimentData(data);
          setTotalTickets(data.count || data.results.length);
        } else if (data.experiments && Array.isArray(data.experiments)) {
          setExperimentList(data.experiments);
          setExperimentData(data);
          setTotalTickets(data.total_count || data.experiments.length);
        } else if (Array.isArray(data)) {
          // Direct array response
          setExperimentList(data);
          setTotalTickets(data.length);
          setExperimentData({ experiments: data, total_count: data.length });
        } else {
          console.warn("Unexpected response format:", data);
          setExperimentList([]);
          setTotalTickets(0);
          setExperimentData(null);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching experiments:", error);

        // Handle authentication errors specifically
        if (error.message.includes("authentication") || error.message.includes("token")) {
          setError({
            detail: "Please log in to view experiments. Your session may have expired.",
            type: "authentication",
          });
        } else {
          setError({
            detail: error.message || "Failed to fetch experiments",
            type: "api",
          });
        }

        setExperimentList([]);
        setTotalTickets(0);
        setExperimentData(null);
        setLoading(false);
      }
    },
    [selectedGame]
  );

  useEffect(() => {
    fetchExperiments(page, ticketPerPage);
    if (selectedGame?.id !== prevGameIdRef.current) {
      if (prevGameIdRef.current && selectedGame?.id) {
        navigate(`/${selectedGame.app_id}/ab-test-overview`);
      }
      prevGameIdRef.current = selectedGame?.id;
    }
  }, [page, ticketPerPage, selectedGame, fetchExperiments]);

  const handleRefresh = useCallback(() => {
    console.log("handleRefresh called, fetching experiments...");
    fetchExperiments(page, ticketPerPage);
  }, [fetchExperiments, page, ticketPerPage]);

  // Expose refresh function to parent component
  useEffect(() => {
    if (onRefreshReady) {
      onRefreshReady(handleRefresh);
    }
  }, [onRefreshReady, handleRefresh]);

  // Move the early return to the render body below, so all hooks are always called
  return (
    <div className="p-0">
      {!selectedGame ? (
        <div className="p-4 text-center text-gray-500">Please select an app to view experiments.</div>
      ) : (
        <>
          <ExperimentList experiments={filteredExperiments} loading={loading} onRefresh={handleRefresh} />
          {error && <ErrorMessage message={error} onClose={() => setError(null)} duration={10000} />}
        </>
      )}
    </div>
  );
}

export default AbTestExperiment;
