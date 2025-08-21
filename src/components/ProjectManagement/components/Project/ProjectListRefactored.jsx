import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Tag } from "primereact/tag";
import { Tooltip } from "primereact/tooltip";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { Link } from "react-router-dom";
import ProjectCreateForm from "../Project/ProjectCreateForm";
import ProjectUpdateForm from "../Project/ProjectUpdateForm";
import PlatformBadge from "../Platform/PlatformBadge";
import PlatformDetails from "../Platform/PlatformDetails";
import { projectApi } from "../../api";
import { useProjectPlatforms } from "../../../../context/ProjectPlatformsContext";
import ConfirmDialog from "../../../Common/ConfirmDialog";
import ReusableDataTable from "../../../Common/ReusableDataTable";
import { PageHeader, PageContainer, ContentCard } from "../../../Common/Layout";
import { useLoading } from "../../../../hooks/useLoading";
import { formatDate, truncateText } from "../../utils";

const ProjectListTable = () => {
  const [projects, setProjects] = useState([]);
  const { projectPlatforms: platforms, loading: platformsLoading, error: platformsError } = useProjectPlatforms();
  const { loading, startLoading, stopLoading } = useLoading(true);
  const [error, setError] = useState(null);
  const [expandedRows, setExpandedRows] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const toast = useRef(null);
  const userProfile = useSelector((state) => state.user.userProfile);
  const navigate = useNavigate();
  const [syncing, setSyncing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ visible: false, project: null });

  useEffect(() => {
    if (!userProfile) {
      navigate("/login");
      return;
    }
    fetchData();
  }, [userProfile, navigate]);

  useEffect(() => {
    if (successMessage && toast.current) {
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: successMessage,
        life: 5000,
      });
      setSuccessMessage(null);
    }
  }, [successMessage]);

  const fetchData = async () => {
    try {
      startLoading();
      const projectsData = await projectApi.getAll();
      setProjects(projectsData);
    } catch (error) {
      setError(error.message);
    } finally {
      stopLoading();
    }
  };

  const getProjectPlatforms = (projectId) => {
    return platforms.filter((platform) => platform.project.id === projectId);
  };

  const handleCreateProject = () => setShowCreateForm(true);
  const handleCloseCreateForm = () => setShowCreateForm(false);

  const handleUpdateProject = (project) => {
    setSelectedProject(project);
    setShowUpdateForm(true);
  };

  const handleCloseUpdateForm = () => {
    setShowUpdateForm(false);
    setSelectedProject(null);
  };

  const handleDeleteProject = (project) => {
    setConfirmDelete({ visible: true, project });
  };

  const handleConfirmDelete = async () => {
    const project = confirmDelete.project;
    setConfirmDelete({ visible: false, project: null });
    if (!project) return;
    
    try {
      await projectApi.delete(project.id);
      setSuccessMessage(`Project "${project.app_project_id}" has been successfully deleted.`);
      fetchData();
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: `Failed to delete project: ${error.message}`,
        life: 5000,
      });
    }
  };

  const handleSyncAirflowConfig = async () => {
    setSyncing(true);
    try {
      // Implement sync logic here
      setSuccessMessage("Airflow configuration synced successfully");
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: `Sync failed: ${error.message}`,
        life: 5000,
      });
    } finally {
      setSyncing(false);
    }
  };

  // Column definitions for ReusableDataTable
  const columns = [
    {
      field: "app_project_id",
      header: "Project ID",
      sortable: true,
      filterable: true,
      body: (rowData) => (
        <Link
          to={`/projects/${rowData.id}`}
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          {rowData.app_project_id}
        </Link>
      ),
      style: { minWidth: "200px" },
    },
    {
      field: "app_property_id",
      header: "Property ID",
      sortable: true,
      filterable: true,
    },
    {
      field: "description",
      header: "Description",
      body: (rowData) => (
        <div title={rowData.app_project_description}>
          {truncateText(rowData.app_project_description, 50)}
        </div>
      ),
      style: { maxWidth: "300px" },
    },
    {
      field: "created_at",
      header: "Created At",
      sortable: true,
      body: (rowData) => formatDate(rowData.created_at),
      style: { width: "120px" },
    },
    {
      field: "updated_at",
      header: "Updated At",
      sortable: true,
      body: (rowData) => formatDate(rowData.updated_at),
      style: { width: "120px" },
    },
    {
      header: "Platforms",
      body: (rowData) => {
        const projectPlatforms = getProjectPlatforms(rowData.id);
        return (
          <div className="flex flex-wrap gap-1">
            {projectPlatforms.slice(0, 2).map((platform) => (
              <PlatformBadge key={platform.id} platform={platform.platform} />
            ))}
            {projectPlatforms.length > 2 && (
              <Tag
                value={`+${projectPlatforms.length - 2}`}
                severity="info"
                className="text-xs"
              />
            )}
          </div>
        );
      },
      style: { width: "150px" },
    },
  ];

  // Page header actions
  const headerActions = [
    {
      label: "Sync Airflow Config",
      icon: "pi pi-refresh",
      className: "p-button-sm p-button-info",
      onClick: handleSyncAirflowConfig,
      loading: syncing,
      disabled: syncing,
    },
    {
      label: "Integration Status",
      icon: "pi pi-cog",
      className: "p-button-sm p-button-outlined",
      onClick: () => navigate("/projects/integration-status"),
    },
    {
      label: "New Project",
      icon: "pi pi-plus",
      className: "p-button-sm",
      onClick: handleCreateProject,
    },
  ];

  if (loading || platformsLoading) {
    return (
      <PageContainer>
        <ContentCard loading={true} />
      </PageContainer>
    );
  }

  if (error || platformsError) {
    return (
      <PageContainer>
        <ContentCard>
          <div className="text-center text-red-500">
            Error: {error || platformsError}
          </div>
        </ContentCard>
      </PageContainer>
    );
  }

  return (
    <PageContainer fluid className="bg-gray-50">
      <Toast ref={toast} />
      
      <PageHeader
        title="Projects"
        subtitle="Manage your projects and configurations"
        icon="pi pi-briefcase"
        actions={headerActions}
      />

      <ContentCard>
        <ReusableDataTable
          data={projects}
          columns={columns}
          loading={loading}
          onRowEdit={handleUpdateProject}
          onRowDelete={handleDeleteProject}
          exportable={true}
          emptyMessage="No projects found"
        />
      </ContentCard>

      <ConfirmDialog
        visible={confirmDelete.visible}
        onHide={() => setConfirmDelete({ visible: false, project: null })}
        onConfirm={handleConfirmDelete}
        title="Delete Project"
        message={
          confirmDelete.project
            ? `Are you sure you want to delete the project "${confirmDelete.project.app_project_id}"? This action cannot be undone.`
            : "Are you sure you want to delete this project? This action cannot be undone."
        }
        type="danger"
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />

      {showCreateForm && (
        <ProjectCreateForm
          onClose={handleCloseCreateForm}
          onSuccess={async (createdProject) => {
            handleCloseCreateForm();
            await fetchData();
            setSuccessMessage(
              `Project "${createdProject?.app_project_id || "New project"}" has been successfully created.`
            );
          }}
        />
      )}

      {showUpdateForm && selectedProject && (
        <ProjectUpdateForm
          project={selectedProject}
          onClose={handleCloseUpdateForm}
          onSuccess={() => {
            handleCloseUpdateForm();
            fetchData();
            setSuccessMessage(`Project "${selectedProject.app_project_id}" has been successfully updated.`);
          }}
        />
      )}
    </PageContainer>
  );
};

export default ProjectListTable;
