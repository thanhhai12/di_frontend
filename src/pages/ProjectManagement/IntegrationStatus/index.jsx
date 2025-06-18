import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectListApi } from '../../../components/ProjectManagement/Shared/api';
import IntegrationOverview from '../../../components/ProjectManagement/PlatformIntegration/IntegrationOverview';
import PlatformBadge from '../../../components/ProjectManagement/Platform/PlatformBadge';
import IntegrationBadge from '../../../components/ProjectManagement/PlatformIntegration/IntegrationBadge';
import InfoCard from '../../../components/Common/InfoCard';
import ConfirmDialog from '../../../components/Common/ConfirmDialog';

const IntegrationStatus = () => {
  const navigate = useNavigate();
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [runningBatchChecks, setRunningBatchChecks] = useState(false);
  const [sortConfig, setSortConfig] = useState({
    key: 'app_full_name',
    direction: 'asc'
  });  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);  const [globalWindow, setGlobalWindow] = useState(1);
  const [showConfig, setShowConfig] = useState(false);
  const [refreshingWithNewWindow, setRefreshingWithNewWindow] = useState(false);
  const [lastAppliedWindow, setLastAppliedWindow] = useState(1);

  // Function to refresh platforms with new window setting
  const refreshPlatformsWithWindow = async (newWindow) => {
    if (platforms.length === 0) return;
    
    setLoading(true);
    try {
      const updatedPlatforms = await Promise.all(
        platforms.map(async (platform) => {
          try {
            const checks = await projectListApi.platforms.getIntegrationStatus(platform.id, newWindow);
            const passedChecks = checks.filter(check => check.status).length;
            const totalChecks = checks.length;
            const progress = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;
            return { ...platform, integration_status: { checks, progress, passedChecks, totalChecks } };
          } catch (statusError) {
            console.error(`Error fetching integration status for platform ${platform.id}:`, statusError);
            return { ...platform, integration_status: { checks: [], progress: 0, passedChecks: 0, totalChecks: 0, error: statusError.message } };
          }
        })
      );
      setPlatforms(updatedPlatforms);
    } catch (err) {
      setError(err.message || 'Failed to refresh platforms with new window setting');
    } finally {
      setLoading(false);
    }
  };
  // Handle global window change (no automatic refresh)
  const handleGlobalWindowChange = (newWindow) => {
    setGlobalWindow(newWindow);
  };
  // Handle manual re-check with new window
  const handleReCheckWithNewWindow = async () => {
    setRefreshingWithNewWindow(true);
    try {
      await refreshPlatformsWithWindow(globalWindow);
      setLastAppliedWindow(globalWindow); // Track the last applied window
    } catch (error) {
      setError(error.message || 'Failed to refresh with new window setting');
    } finally {
      setRefreshingWithNewWindow(false);
    }
  };

  // Reset to first page when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);
  const handleCloseIntegrationOverview = () => {
    setSelectedPlatform(null);
  };

  const handleRunAllChecksClick = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmRunAllChecks = () => {
    setShowConfirmDialog(false);
    runBatchIntegrationChecks();
  };

  const handleCancelRunAllChecks = () => {
    setShowConfirmDialog(false);
  };

  const runBatchIntegrationChecks = async () => {
    if (platforms.length === 0) return;
    
    setRunningBatchChecks(true);
    setError(null);
    
    try {      const platformIds = platforms.map(p => p.id);
      const results = await projectListApi.platforms.runBatchIntegrationChecks(
        platformIds, 
        globalWindow, // Use global window setting
        true // force fresh
      );
      
      // Update platforms with new status
      const updatedPlatforms = await Promise.all(
        platforms.map(async (platform) => {
          try {
            const freshStatus = await projectListApi.platforms.getIntegrationStatus(platform.id, globalWindow);
            const passedChecks = freshStatus.filter(check => check.status).length;
            const totalChecks = freshStatus.length;
            const progressPercentage = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;
            
            return {
              ...platform,
              integrationChecks: freshStatus,
              integrationProgress: {
                passed: passedChecks,
                total: totalChecks,
                percentage: progressPercentage
              }
            };
          } catch (err) {
            console.error(`Failed to refresh status for platform ${platform.id}:`, err);
            return platform; // Return original platform if refresh fails
          }
        })      );
      
      setPlatforms(updatedPlatforms);
      setLastAppliedWindow(globalWindow); // Track the last applied window
    } catch (err) {
      setError(err.message || 'Failed to run batch integration checks');
    } finally {
      setRunningBatchChecks(false);
    }
  };

  useEffect(() => {
    const fetchPlatformsAndStatus = async () => {
      try {
        setLoading(true);
        setError(null);
        const allPlatforms = await projectListApi.platforms.getAll();        const platformsWithStatusPromises = allPlatforms.map(async (platform) => {
          try {
            const checks = await projectListApi.platforms.getIntegrationStatus(platform.id, globalWindow);
            const passedChecks = checks.filter(check => check.status).length;
            const totalChecks = checks.length;
            const progress = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;
            return { ...platform, integration_status: { checks, progress, passedChecks, totalChecks } };
          } catch (statusError) {
            console.error(`Error fetching integration status for platform ${platform.id}:`, statusError);
            return { ...platform, integration_status: { checks: [], progress: 0, passedChecks: 0, totalChecks: 0, error: statusError.message } };
          }
        });

        const platformsWithStatus = await Promise.all(platformsWithStatusPromises);
        setPlatforms(platformsWithStatus);
      } catch (err) {
        setError(err.message || 'Failed to fetch platforms and integration status');
      } finally {
        setLoading(false);
      }
    };

    fetchPlatformsAndStatus();
  }, []);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  const getSortedAndFilteredPlatforms = () => {
    let filteredPlatforms = [...platforms];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredPlatforms = filteredPlatforms.filter(platform => 
        platform.app_full_name.toLowerCase().includes(query) ||
        platform.app_id.toLowerCase().includes(query) ||
        platform.platform.toLowerCase().includes(query) ||
        platform.project.app_project_id.toLowerCase().includes(query) ||
        (platform.project.app_property_id && platform.project.app_property_id.toLowerCase().includes(query))
      );
    }

    // Apply sorting
    const sortedPlatforms = filteredPlatforms.sort((a, b) => {
      let aValue, bValue;

      if (sortConfig.key === 'integration_progress') {
        aValue = a.integration_status?.progress || 0;
        bValue = b.integration_status?.progress || 0;
      } else if (sortConfig.key === 'project_id') {
        aValue = a.project.app_project_id;
        bValue = b.project.app_project_id;
      } else {
        aValue = a[sortConfig.key];
        bValue = b[sortConfig.key];
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sortedPlatforms;
  };

  const getPaginatedPlatforms = () => {
    const sortedAndFiltered = getSortedAndFilteredPlatforms();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return {
      platforms: sortedAndFiltered.slice(startIndex, endIndex),
      totalItems: sortedAndFiltered.length,
      totalPages: Math.ceil(sortedAndFiltered.length / itemsPerPage)
    };
  };

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) {
      return (
        <svg className="w-4 h-4 ml-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    return (
      <svg 
        className={`w-4 h-4 ml-1 ${sortConfig.direction === 'asc' ? 'text-indigo-600' : 'text-indigo-600 rotate-180'}`} 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    );
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const sortedAndFilteredPlatforms = getSortedAndFilteredPlatforms();
  const { platforms: paginatedPlatforms, totalItems, totalPages } = getPaginatedPlatforms();

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8 relative">
      <div className="max-w-9xl mx-auto relative z-100">        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => navigate(-1)}
                className="mr-3 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-all duration-200"
                aria-label="Back to Projects"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900">Integration Status</h1>
                <p className="mt-1 text-sm text-gray-500">View and manage integration status for all platforms</p>
              </div>
            </div>
            
            {/* Search and Run All Checks */}
            <div className="flex gap-3 items-center">
              {/* Search Bar - Modern Design */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  className="w-80 pl-11 pr-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all duration-200 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400 dark:focus:bg-gray-700"
                />
              </div>
              
              {/* Clear Search Button */}
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 border border-gray-200 dark:border-gray-600 transition-all duration-200"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear
                </button>              )}
              
              {/* Global Config Button */}
              <button
                onClick={() => setShowConfig(!showConfig)}
                className="inline-flex items-center px-4 py-3 bg-gray-600 text-white text-sm font-medium rounded-2xl hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Config
              </button>

                {/* Run All Checks Button */}
              <button
                onClick={handleRunAllChecksClick}
                disabled={loading || runningBatchChecks || platforms.length === 0}
                className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white text-sm font-medium rounded-2xl hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100"
              >
                {runningBatchChecks ? (
                  <>
                    <svg className="animate-spin w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Running All Checks...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                    Run All Checks
                  </>
                )}
              </button>
            </div>          </div>        </div>        {/* Global Configuration Panel */}
        {showConfig && (
          <div className="mb-6 p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg animate-slideDown">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Global Check Configuration</h3>            <div className="flex flex-col sm:flex-row sm:items-end sm:space-x-4 space-y-4 sm:space-y-0">
              <div className="flex-1">
                <label htmlFor="global-check-window" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Days to Check Back
                </label>
                <div className="relative">
                  <select
                    id="global-check-window"
                    value={globalWindow}
                    onChange={(e) => handleGlobalWindowChange(Number(e.target.value))}
                    className="w-full pl-3 pr-10 py-3 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                    disabled={refreshingWithNewWindow}
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((days) => (
                      <option key={days} value={days}>
                        {days} {days === 1 ? 'day' : 'days'}
                      </option>
                    ))}
                  </select>
                  {globalWindow !== lastAppliedWindow && (
                    <div className="absolute -top-1 -right-1">
                      <div className="h-3 w-3 bg-orange-500 rounded-full animate-pulse"></div>
                    </div>
                  )}
                </div>
                {globalWindow !== lastAppliedWindow && (
                  <p className="mt-1 text-xs text-orange-600 dark:text-orange-400">
                    Setting changed - click "Re-check All" to apply
                  </p>
                )}
              </div>
              <div className="flex-shrink-0">
                <button
                  onClick={handleReCheckWithNewWindow}
                  disabled={refreshingWithNewWindow || loading || platforms.length === 0}
                  className={`inline-flex items-center px-6 py-3 text-white text-sm font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 disabled:hover:scale-100 ${
                    globalWindow !== lastAppliedWindow 
                      ? 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500 animate-pulse' 
                      : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                  }`}
                >
                  {refreshingWithNewWindow ? (
                    <>
                      <svg className="animate-spin w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Re-checking...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      {globalWindow !== lastAppliedWindow ? 'Apply Changes' : 'Re-check All'}
                    </>
                  )}
                </button>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 sm:max-w-md">
                <p className="mb-2">
                  This setting applies to all integration checks across all platforms.
                </p>
                <p>
                  Select the desired time window and click "{globalWindow !== lastAppliedWindow ? 'Apply Changes' : 'Re-check All'}" to refresh all platform statuses.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Platforms List */}
        <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
          <table className="w-full text-sm text-left text-gray-500">            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th 
                  className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('platform')}
                >
                  <div className="flex items-center">
                    Platform
                    <SortIcon columnKey="platform" />
                  </div>
                </th>
                <th 
                  className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('app_full_name')}
                >
                  <div className="flex items-center">
                    App Name
                    <SortIcon columnKey="app_full_name" />
                  </div>
                </th>
                <th 
                  className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('project_id')}
                >
                  <div className="flex items-center">
                    Project ID
                    <SortIcon columnKey="project_id" />
                  </div>
                </th>
                <th 
                  className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('integration_progress')}
                >
                  <div className="flex items-center">
                    Integration Progress
                    <SortIcon columnKey="integration_progress" />
                  </div>
                </th>
                <th className="px-6 py-3 whitespace-nowrap">
                  Integrated Status
                </th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>            <tbody>
              {paginatedPlatforms.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center">
                    <InfoCard
                      title="No Platforms Found"
                      icon={
                        <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      }
                      className="bg-gray-50 border-gray-200"
                    >
                      <p className="text-sm text-gray-500">
                        {searchQuery ? `No platforms found matching "${searchQuery}".` : "No platforms are available to display integration status."}
                      </p>
                    </InfoCard>
                  </td>
                </tr>
              ) : (
                paginatedPlatforms.map((platform) => (
                  <tr
                    key={platform.id}
                    className="bg-white border-b hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelectedPlatform(platform)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <PlatformBadge platform={platform.platform} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {platform.app_full_name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {platform.app_id}
                      </div>
                    </td>                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {platform.project.app_project_id}
                      </div>
                      <div className="text-sm text-gray-500">
                        {platform.project.app_property_id}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {platform.integration_status && (
                        <div className="space-y-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                            <div
                              className="h-2.5 rounded-full text-white text-xs flex justify-center items-center transition-all duration-500"
                              style={{
                                width: `${platform.integration_status.progress}%`,
                                backgroundColor: platform.integration_status.progress === 100 ? '#059669' : platform.integration_status.progress > 50 ? '#2563eb' : '#dc2626'
                              }}
                            >
                              {platform.integration_status.progress.toFixed(0)}%
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            {platform.integration_status.passedChecks} / {platform.integration_status.totalChecks} checks
                          </div>
                        </div>
                      )}
                      {platform.integration_status && platform.integration_status.error && (
                        <p className="text-red-500 text-xs mt-1">Error: {platform.integration_status.error}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {platform.integration_status && platform.integration_status.checks && platform.integration_status.checks.length > 0 ? (
                          platform.integration_status.checks.map((check, index) => (
                            <IntegrationBadge
                              key={`${platform.id}-${check.name}-${index}`}
                              checkName={check.name}
                              status={check.status}
                              size="small"
                            />
                          ))
                        ) : (
                          <span className="text-xs text-gray-400">No checks available</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPlatform(platform);
                        }}
                        className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalItems > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4 px-6 py-4 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{' '}
                <span className="font-medium">{totalItems}</span> results
              </div>
              
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700">Show:</label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1); // Reset to first page
                  }}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span className="text-sm text-gray-700">per page</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Previous Button */}
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 7) }, (_, index) => {
                  let pageNumber;
                  if (totalPages <= 7) {
                    pageNumber = index + 1;
                  } else if (currentPage <= 4) {
                    pageNumber = index + 1;
                  } else if (currentPage >= totalPages - 3) {
                    pageNumber = totalPages - 6 + index;
                  } else {
                    pageNumber = currentPage - 3 + index;
                  }
                  
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      className={`px-3 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        currentPage === pageNumber
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
                
                {totalPages > 7 && currentPage < totalPages - 3 && (
                  <>
                    <span className="px-2 text-gray-500">...</span>
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {totalPages}
                    </button>
                  </>
                )}
              </div>
              
              {/* Next Button */}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}        {/* Integration Status Sidebar */}        <IntegrationOverview
          platform={selectedPlatform}
          isOpen={selectedPlatform !== null}
          onClose={handleCloseIntegrationOverview}
          window={globalWindow}
        />

        {/* Confirmation Dialog */}
        <ConfirmDialog
          visible={showConfirmDialog}
          onHide={handleCancelRunAllChecks}
          onConfirm={handleConfirmRunAllChecks}
          title="Run All Integration Checks"
          message={`Are you sure you want to run integration checks for all ${platforms.length} platforms? This operation may take some time to complete.`}
          confirmLabel="Run All Checks"
          cancelLabel="Cancel"          type="warning"
          loading={runningBatchChecks}
        />
      </div>
    </div>
  );
};

export default IntegrationStatus;