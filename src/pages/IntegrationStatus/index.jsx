import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { FilterMatchMode } from 'primereact/api';
import { platformApi } from '../../components/ProjectManagement/api';
import PlatformBadge from '../../components/ProjectManagement/components/Platform/PlatformBadge';
import IntegrationBadge from '../../components/ProjectManagement/components/PlatformIntegration/IntegrationBadge';
import IntegrationList from '../../components/ProjectManagement/components/PlatformIntegration/IntegrationList';
import IntegrationConfig from '../../components/ProjectManagement/components/PlatformIntegration/IntegrationConfig';

const IntegrationStatusPage = () => {
  const [platforms, setPlatforms] = useState([]);
  const [integrationData, setIntegrationData] = useState([]);  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [highlightedCheckName, setHighlightedCheckName] = useState(null);
  const [isGlobalConfigOpen, setIsGlobalConfigOpen] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');
  const [filters, setFilters] = useState({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  useEffect(() => {
    fetchPlatformsAndIntegrationData();
  }, []);

  const fetchPlatformsAndIntegrationData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch all platforms
      const platformsResponse = await platformApi.getAll();
      setPlatforms(platformsResponse);
      
      // Fetch integration status for each platform
      const integrationPromises = platformsResponse.map(async (platform) => {
        try {
          const checks = await platformApi.getIntegrationStatus(platform.id, 1);
          const totalChecks = checks.length;
          const passedChecks = checks.filter(check => check.status).length;
          const progress = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;
          
          return {
            ...platform,
            checks,
            totalChecks,
            passedChecks,
            progress,
            status: progress === 100 ? 'complete' : progress > 50 ? 'partial' : 'incomplete'
          };
        } catch (err) {
          console.error(`Failed to fetch integration status for platform ${platform.id}:`, err);
          return {
            ...platform,
            checks: [],
            totalChecks: 0,
            passedChecks: 0,
            progress: 0,
            status: 'error',
            error: err.message
          };
        }
      });
      
      const integrationResults = await Promise.all(integrationPromises);
      setIntegrationData(integrationResults);
    } catch (err) {
      setError(err.message || 'Failed to fetch integration data');
    } finally {
      setLoading(false);
    }
  };

  const onGlobalFilterChange = (e) => {
    const value = e.target.value;
    let _filters = { ...filters };
    _filters['global'].value = value;
    setFilters(_filters);
    setGlobalFilter(value);
  };
  const handleBadgeClick = (checkName, platform) => {
    setSelectedPlatform(platform);
    setHighlightedCheckName(checkName);
    setIsDetailsOpen(true);
  };

  const handleGlobalConfigApply = async (config) => {
    // Apply configuration changes globally to all platforms
    if (process.env.NODE_ENV === 'development') {
      console.log('Applying global config:', config);
    }
    // You can implement the actual API call here to apply config to all platforms
    // await platformApi.updateGlobalIntegrationConfig(config);
    
    // Refresh all integration data after applying config
    await fetchPlatformsAndIntegrationData();
  };

  const getAllChecks = () => {
    // Get all unique checks from all platforms for global configuration
    const allChecks = [];
    const checkMap = new Map();
    
    integrationData.forEach(platform => {
      platform.checks.forEach(check => {
        if (!checkMap.has(check.name)) {
          checkMap.set(check.name, check);
          allChecks.push(check);
        }
      });
    });
    
    return allChecks;
  };
  const platformTemplate = (rowData) => (
    <div className="flex items-center">
      <PlatformBadge platform={rowData.platform} />
    </div>
  );

  const appNameTemplate = (rowData) => (
    <div>
      <div className="font-medium text-gray-900" title={rowData.app_full_name}>
        {rowData.app_full_name}
      </div>
      <div className="text-sm text-gray-500">
        Project: {rowData.project?.app_project_id || 'N/A'}
      </div>
    </div>
  );

  const progressTemplate = (rowData) => (
    <div className="flex items-center space-x-2">
      <div className="flex-1 bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${
            rowData.progress === 100 
              ? 'bg-green-500' 
              : rowData.progress > 50 
                ? 'bg-yellow-500' 
                : 'bg-red-500'
          }`}
          style={{ width: `${rowData.progress}%` }}
        />
      </div>
      <span className="text-sm font-medium min-w-[50px]">
        {Math.round(rowData.progress)}%
      </span>
    </div>
  );

  const statusTemplate = (rowData) => (
    <div className="flex items-center space-x-2">
      <span className="font-medium">
        {rowData.passedChecks}/{rowData.totalChecks}
      </span>
      <span className="text-sm text-gray-500">checks passed</span>
    </div>
  );
  const checksTemplate = (rowData) => (
    <div className="flex flex-wrap gap-1 max-w-xs">
      {rowData.checks.slice(0, 8).map((check, index) => (
        <IntegrationBadge
          key={index}
          checkName={check.name}
          status={check.status}
          size="small"
          onClick={(checkName) => handleBadgeClick(checkName, rowData)}
        />
      ))}
      {rowData.checks.length > 8 && (
        <button
          className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 px-2 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
          onClick={() => {
            setSelectedPlatform(rowData);
            setHighlightedCheckName(null);
            setIsDetailsOpen(true);
          }}
          title="View all checks"
        >
          +{rowData.checks.length - 8} more
        </button>
      )}
    </div>
  );

  const actionsTemplate = (rowData) => (
    <div className="flex items-center space-x-2">
      <Button
        icon="pi pi-eye"
        className="p-button-text p-button-sm"
        onClick={() => {
          setSelectedPlatform(rowData);
          setHighlightedCheckName(null); // Clear any previous highlight
          setIsDetailsOpen(true);
        }}
        tooltip="View Details"
        tooltipOptions={{ position: 'top' }}
        aria-label={`View integration details for ${rowData.app_full_name}`}
      />
      <Button
        icon="pi pi-refresh"
        className="p-button-text p-button-sm"
        onClick={() => refreshPlatformIntegration(rowData)}
        tooltip="Refresh Status"
        tooltipOptions={{ position: 'top' }}
        aria-label={`Refresh integration status for ${rowData.app_full_name}`}
      />
    </div>
  );

  const refreshPlatformIntegration = async (platform) => {
    try {
      const checks = await platformApi.getIntegrationStatus(platform.id, 1);
      const totalChecks = checks.length;
      const passedChecks = checks.filter(check => check.status).length;
      const progress = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;
      
      setIntegrationData(prev => prev.map(p => 
        p.id === platform.id 
          ? {
              ...p,
              checks,
              totalChecks,
              passedChecks,
              progress,
              status: progress === 100 ? 'complete' : progress > 50 ? 'partial' : 'incomplete'
            }
          : p
      ));
    } catch (err) {
      console.error('Failed to refresh platform integration:', err);
    }
  };
  const renderHeader = () => (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Integration Status Overview
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Monitor and manage platform integration health across all projects
        </p>
      </div>
      <div className="flex items-center space-x-4">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            value={globalFilter}
            onChange={onGlobalFilterChange}
            placeholder="Search platforms..."
            className="w-64"
            aria-label="Search platforms"
          />
        </span>
        <Button
          icon="pi pi-cog"
          label="Global Config"
          onClick={() => setIsGlobalConfigOpen(true)}
          className="p-button-outlined p-button-secondary p-button-sm"
          tooltip="Configure Integration Settings Globally"
          tooltipOptions={{ position: 'bottom' }}
          aria-label="Configure global integration settings"
        />
        <Button
          icon="pi pi-refresh"
          label="Refresh All"
          onClick={fetchPlatformsAndIntegrationData}
          disabled={loading}
          className="p-button-sm"
        />
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4">
          <div className="flex items-center">
            <i className="pi pi-exclamation-triangle text-red-500 mr-2"></i>
            <span className="text-red-700 dark:text-red-300">{error}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      {renderHeader()}
      
      <div className="p-4">
        <DataTable
          value={integrationData}
          paginator
          rows={20}
          loading={loading}
          filters={filters}
          globalFilterFields={['app_full_name', 'platform', 'project.app_project_id']}
          emptyMessage="No platforms found"
          className="p-datatable-sm"
          rowHover
          stripedRows        >
          <Column
            field="platform"
            header="Platform"
            body={platformTemplate}
            sortable
            style={{ minWidth: '120px' }}
          />
          <Column
            field="app_full_name"
            header="App Name"
            body={appNameTemplate}
            sortable
            style={{ minWidth: '200px' }}
          />
          <Column
            field="progress"
            header="Integration Progress"
            body={progressTemplate}
            sortable
            style={{ minWidth: '180px' }}
          />
          <Column
            field="passedChecks"
            header="Status"
            body={statusTemplate}
            sortable
            style={{ minWidth: '120px' }}
          />
          <Column
            field="checks"
            header="Recent Checks"
            body={checksTemplate}
            style={{ minWidth: '300px' }}
          />
          <Column
            header="Actions"
            body={actionsTemplate}
            exportable={false}
            style={{ minWidth: '120px' }}
          />
        </DataTable>
      </div>      {/* Integration Details Sidebar */}
      {selectedPlatform && (
        <IntegrationList
          platform={selectedPlatform}
          isOpen={isDetailsOpen}
          onClose={() => {
            setIsDetailsOpen(false);
            setSelectedPlatform(null);
            setHighlightedCheckName(null); // Clear highlight when closing
          }}
          highlightedCheckName={highlightedCheckName}
        />
      )}

      {/* Global Integration Configuration Dialog */}
      <IntegrationConfig
        isOpen={isGlobalConfigOpen}
        onClose={() => setIsGlobalConfigOpen(false)}
        onApply={handleGlobalConfigApply}
        checks={getAllChecks()}
      />
    </div>
  );
};

export default IntegrationStatusPage;