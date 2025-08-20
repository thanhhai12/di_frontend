import React, { useEffect } from 'react';
import { PageHeader, PageContainer, ContentCard, ErrorState, EmptyState } from '../../../Common/Layout';
import ReusableDataTable from '../../../Common/ReusableDataTable';
import ProjectActions from './ProjectActions';
import ProjectStatus from './ProjectStatus';
import { useProjectOperations } from '../../../../hooks/useProjectOperations';
import { formatDate } from '../../utils';

/**
 * Projects component following SOLID principles
 * - SRP: Single responsibility for displaying projects
 * - OCP: Open for extension through service injection
 * - LSP: Uses service abstraction that can be substituted
 * - ISP: Uses specific hooks for different operations
 * - DIP: Depends on service abstraction, not concrete implementation
 */
const ProjectsWithApiHook = () => {
  // Using specialized project hook that follows SOLID principles
  const {
    projects,
    loading,
    error,
    fetchProjects,
    refetch,
    deleteProject,
    duplicateProject,
    getProjectMetrics
  } = useProjectOperations();

  // Fetch data on mount
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // SRP: Single responsibility handlers
  const handleEditProject = (project) => {
    // Navigate to edit form or open modal
  };

  const handleDeleteProject = async (project) => {
    if (window.confirm(`Are you sure you want to delete "${project.app_project_name}"?`)) {
      await deleteProject(project.id);
    }
  };

  const handleDuplicateProject = async (project) => {
    const newName = prompt('Enter name for duplicated project:', `${project.app_project_name} (Copy)`);
    if (newName) {
      await duplicateProject(project.id, newName);
    }
  };

  const handleViewMetrics = async (project) => {
    try {
      const metrics = await getProjectMetrics(project.id);
      if (process.env.NODE_ENV === 'development') {
        console.log('Project metrics:', metrics);
      }
      // Show metrics modal or navigate to metrics page
    } catch (error) {
      console.error('Failed to load metrics:', error);
    }
  };

  // Column definitions with SOLID principle components
  const columns = [
    {
      field: 'app_project_id',
      header: 'Project ID',
      sortable: true,
      filterable: true,
    },
    {
      field: 'app_project_name',
      header: 'Project Name',
      sortable: true,
      filterable: true,
    },
    {
      field: 'status',
      header: 'Status',
      sortable: true,
      body: (rowData) => <ProjectStatus status={rowData.status} />,
    },
    {
      field: 'app_project_description',
      header: 'Description',
      body: (rowData) => (
        <div title={rowData.app_project_description}>
          {rowData.app_project_description?.substring(0, 50)}
          {rowData.app_project_description?.length > 50 && '...'}
        </div>
      ),
    },
    {
      field: 'created_at',
      header: 'Created',
      sortable: true,
      body: (rowData) => formatDate(rowData.created_at),
    },
    {
      field: 'actions',
      header: 'Actions',
      body: (rowData) => (
        <ProjectActions
          project={rowData}
          onEdit={handleEditProject}
          onDelete={handleDeleteProject}
          onDuplicate={handleDuplicateProject}
          onViewMetrics={handleViewMetrics}
          disabled={loading}
        />
      ),
    },
  ];

  // Error state
  if (error) {
    return (
      <PageContainer>
        <PageHeader title="Projects" />
        <ContentCard>
          <ErrorState 
            message={error}
            onRetry={refetch}
          />
        </ContentCard>
      </PageContainer>
    );
  }

  // Empty state
  if (!loading && (!projects || projects.length === 0)) {
    return (
      <PageContainer>
        <PageHeader title="Projects" />
        <ContentCard>
          <EmptyState 
            icon="pi pi-briefcase"
            title="No projects found"
            message="Get started by creating your first project"
            action={
              <button 
                onClick={() => {/* Create project logic */}}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Create Project
              </button>
            }
          />
        </ContentCard>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader 
        title="Projects (SOLID Architecture)"
        subtitle="Demonstrating SOLID principles in React components"
        actions={[
          {
            label: 'Refresh',
            icon: 'pi pi-refresh',
            onClick: refetch,
            disabled: loading,
          }
        ]}
      />
      
      <ContentCard loading={loading}>
        <ReusableDataTable
          data={projects || []}
          columns={columns}
          loading={loading}
          emptyMessage="No projects available"
          globalFilterFields={['app_project_name', 'app_project_description', 'status']}
          exportable={true}
          selectable={true}
        />
      </ContentCard>
    </PageContainer>
  );
};

export default ProjectsWithApiHook;
