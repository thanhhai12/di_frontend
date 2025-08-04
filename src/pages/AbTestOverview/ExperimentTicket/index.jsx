import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import AbTestExperiment from "../../../components/AbTestExperiment";
import { Outlet } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { EXPERIMENT_STATUS, STATUS_OPTIONS, STATUS_CONFIG } from "../../../components/AbTestExperiment/constants";

function ExperimentTicketPage() {
  const navigate = useNavigate();
  const toast = useRef(null);
  const selectedGame = useSelector((state) => state.game.selectedGame || null);
  const { pathname } = useLocation();
  const isDetailView = pathname.includes("/ab-test-overview/") && !pathname.endsWith("/ab-test-overview");

  // Modern UI state
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const [refreshExperiments, setRefreshExperiments] = useState(null);
  const [experimentCounts, setExperimentCounts] = useState({
    [EXPERIMENT_STATUS.RUNNING]: 0,
    [EXPERIMENT_STATUS.COMPLETED]: 0,
    [EXPERIMENT_STATUS.DRAFT]: 0,
    [EXPERIMENT_STATUS.PAUSED]: 0,
    [EXPERIMENT_STATUS.ARCHIVED]: 0,
    total: 0,
  });

  // Memoize the callback to prevent unnecessary re-renders
  const handleExperimentCountsChange = useCallback((counts) => {
    setExperimentCounts(counts);
  }, []);

  // Memoize the refresh ready callback
  const handleRefreshReady = useCallback((refreshFunction) => {
    setRefreshExperiments(() => refreshFunction);
  }, []);

  // Add "All" option to the existing STATUS_OPTIONS
  const statusOptionsWithAll = [{ label: "All", value: "all" }, ...STATUS_OPTIONS];

  useEffect(() => {
    document.title = "A/B Test Overview";
  }, []);

  useEffect(() => {
    if (!selectedGame) {
      // navigate('/project-list?redirect=/ab-test-overview');
    }
  }, [selectedGame, navigate]);

  const handleSync = async () => {
    if (!selectedGame || syncing) return;

    try {
      setSyncing(true);
      const token = localStorage.getItem("userToken");
      const BASE_URL = window.env?.API_URL || "";

      const response = await fetch(`${BASE_URL}/api/ab-test/sync-experiments?app_id=${selectedGame.id}`, {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Sync completed:", data);

        // Show success toast
        toast.current?.show({
          severity: "success",
          summary: "Sync Successful",
          detail: "Experiments have been successfully synced from BigQuery",
          life: 4000,
        });

        // Refresh the experiments data instead of full page reload
        // Use setTimeout to ensure this runs after the current render cycle
        if (refreshExperiments) {
          setTimeout(() => {
            refreshExperiments();
          }, 0);
        }
      } else {
        const errorData = await response.json();
        console.error("Sync failed:", errorData);

        // Handle specific BigQuery errors
        let errorMessage = errorData.error || errorData.detail || "Unknown error occurred during sync";

        if (errorMessage.includes("QueryJobConfig") || errorMessage.includes("not iterable")) {
          errorMessage = "BigQuery configuration error. Please contact system administrator.";
        }

        // Show error toast
        toast.current?.show({
          severity: "error",
          summary: "Sync Failed",
          detail: errorMessage,
          life: 6000,
        });
      }
    } catch (error) {
      console.error("Sync error:", error);

      // Handle specific error types
      let errorMessage = error.message || "Network error occurred during sync";

      if (errorMessage.includes("QueryJobConfig") || errorMessage.includes("not iterable")) {
        errorMessage = "BigQuery service error. Please try again or contact support.";
      }

      // Show error toast
      toast.current?.show({
        severity: "error",
        summary: "Sync Failed",
        detail: errorMessage,
        life: 6000,
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="min-h-screen p-2 sm:p-4 bg-gray-50 flex flex-col items-center justify-start py-2 w-full">
        <div className="w-full max-w-full">
          {/* Only render the experiment list/table if not in detail or create view */}
          {!isDetailView && (
            <div>
              {/* Header */}
              <div className="m-2 px-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 w-full">
                  <div className="mb-2 sm:mb-0">
                    <h1 className="text-xl font-bold text-gray-900">A/B Testing</h1>
                    <p className="text-sm text-gray-600">Manage and analyze Firebase's experiments</p>
                  </div>
                  <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
                    <Button
                      label={syncing ? "Syncing..." : "Sync from BigQuery"}
                      icon={syncing ? "pi pi-spin pi-spinner" : "pi pi-refresh"}
                      onClick={handleSync}
                      disabled={syncing || !selectedGame}
                      className="w-full sm:w-auto p-button-primary p-button-sm"
                      outlined
                    />
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-2 sm:px-4 w-full">
                {/* Modern Data Table Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden w-full">
                  {/* Table Header with controls */}
                  <div className="px-2 sm:px-6 py-4 border-b border-gray-100 w-full">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 w-full">
                      {/* Search */}
                      <div className="flex items-center gap-2 w-full md:w-auto mb-2 md:mb-0">
                        <div className="flex items-center justify-center">
                          <i className="pi pi-search text-gray-400 text-sm"></i>
                        </div>
                        <InputText
                          value={searchValue}
                          onChange={(e) => setSearchValue(e.target.value)}
                          placeholder="Search name or description"
                          className="h-10 w-full md:w-60 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4"
                        />
                      </div>

                      {/* Status Filter Buttons */}
                      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                        {/* Dynamic status buttons */}
                        {STATUS_OPTIONS.map((statusOption) => {
                          const statusConfig = STATUS_CONFIG[statusOption.value];
                          const isActive = statusFilter === statusOption.value;
                          
                          // Get border color based on status
                          const getBorderColor = () => {
                            switch (statusOption.value) {
                              case EXPERIMENT_STATUS.DRAFT:
                                return isActive ? 'border-gray-400 dark:border-gray-500' : 'border-gray-200 dark:border-gray-600';
                              case EXPERIMENT_STATUS.RUNNING:
                                return isActive ? 'border-green-400 dark:border-green-500' : 'border-gray-200 dark:border-gray-600';
                              case EXPERIMENT_STATUS.PAUSED:
                                return isActive ? 'border-orange-400 dark:border-orange-500' : 'border-gray-200 dark:border-gray-600';
                              case EXPERIMENT_STATUS.COMPLETED:
                                return isActive ? 'border-blue-400 dark:border-blue-500' : 'border-gray-200 dark:border-gray-600';
                              case EXPERIMENT_STATUS.ARCHIVED:
                                return isActive ? 'border-red-400 dark:border-red-500' : 'border-gray-200 dark:border-gray-600';
                              default:
                                return 'border-gray-200 dark:border-gray-600';
                            }
                          };
                          
                          return (
                            <Button
                              key={statusOption.value}
                              label={`${statusOption.label} (${experimentCounts[statusOption.value] || 0})`}
                              onClick={() => setStatusFilter(statusOption.value)}
                              className={`px-4 py-2 text-sm transition-colors duration-200 ${
                                isActive
                                  ? `${statusConfig.bg} ${statusConfig.text} ${getBorderColor()}`
                                  : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
                              }`}
                              outlined={!isActive}
                              size="small"
                            />
                          );
                        })}

                        {/* All button */}
                        <Button
                          label={`All (${experimentCounts.total || 0})`}
                          onClick={() => setStatusFilter("all")}
                          className={`px-4 py-2 text-sm transition-colors duration-200 ${
                            statusFilter === "all"
                              ? "bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500"
                              : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
                          }`}
                          outlined={statusFilter !== "all"}
                          size="small"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Table Content */}
                  <div className="w-full overflow-x-auto">
                    <AbTestExperiment
                      searchFilter={searchValue}
                      statusFilter={statusFilter}
                      onRefreshReady={handleRefreshReady}
                      onExperimentCountsChange={handleExperimentCountsChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
          <Outlet />
        </div>
      </div>
    </>
  );
}

export default ExperimentTicketPage;
