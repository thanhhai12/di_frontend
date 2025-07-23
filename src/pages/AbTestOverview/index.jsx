import React, { useState, useEffect, useRef } from "react";
import Header from "../../layout/Header";
import Sidebar from "../../layout/Sidebar";
import { useSelector, useDispatch } from "react-redux";
import Tabs from "../../layout/Tabs";
import AbTestExperiment from "../../components/AbTestExperiment";
import { Outlet } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Badge } from "primereact/badge";
import { Toast } from "primereact/toast";

function AbTestOverview() {
  const navigate = useNavigate();
  const toast = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const selectedGame = useSelector((state) => state.game.selectedGame);
  const { pathname } = useLocation();
  const isDetailView = pathname.includes("/ab-test-overview/") && !pathname.endsWith("/ab-test-overview");
  const isCreateView = pathname.includes("/ab-test-overview/create");

  // Modern UI state
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const [refreshExperiments, setRefreshExperiments] = useState(null);

  const statusOptions = [
    { label: "All", value: "all" },
    { label: "Draft", value: "draft" },
    { label: "Running", value: "running" },
    { label: "Completed", value: "completed" },
    { label: "Paused", value: "paused" },
    { label: "Archived", value: "archived" },
  ];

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
        if (refreshExperiments) {
          refreshExperiments();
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
      <div className="min-h-screen p-4 bg-gray-50 flex flex-col items-center justify-start py-2">
        <div className="w-full">
          <div className={`${isDetailView || isCreateView ? "hidden" : ""}`}>
            {/* Header */}
            <div className="m-2 p-4 mb-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-2 sm:mb-0">
                  <h1 className="text-xl font-bold text-gray-900">A/B Testing</h1>
                  <p className="text-sm text-gray-600">Manage and analyze Firebase's experiments</p>
                </div>
                <div className="flex gap-4">
                  <Button 
                    label={syncing ? "Syncing..." : "Sync from BigQuery"}
                    icon={syncing ? "pi pi-spin pi-spinner" : "pi pi-refresh"}
                    onClick={handleSync}
                    disabled={syncing || !selectedGame}
                  />
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              {/* Modern Data Table Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Table Header with controls */}
                <div className="px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    {/* Controls */}
                    <div className="flex items-center gap-4">
                      {/* Status Filter */}
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-gray-700">Status:</label>
                        <Dropdown
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.value)}
                          options={statusOptions}
                          placeholder="All"
                          className="w-28 h-10"
                          panelClassName="shadow-lg border-0"
                        />
                      </div>

                      {/* Search */}
                      <div className="relative">
                        <i className="pi pi-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
                        <InputText
                          value={searchValue}
                          onChange={(e) => setSearchValue(e.target.value)}
                          placeholder="Search experiments..."
                          className="pl-10 pr-4 h-10 w-64 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Table Content */}
                <div>
                  <AbTestExperiment 
                    searchFilter={searchValue} 
                    statusFilter={statusFilter}
                    onRefreshReady={setRefreshExperiments}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <Outlet />
      </div>
    </>
  );
}

export default AbTestOverview;
