import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Tag } from "primereact/tag";
import { Tooltip } from "primereact/tooltip";
import { Toolbar } from "primereact/toolbar";
import { Toast } from "primereact/toast";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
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
  const dt = useRef(null);
  const [globalFilter, setGlobalFilter] = useState("");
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
    // eslint-disable-next-line
  }, [userProfile, navigate]);
  // Show toast for success messages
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
      // platforms are now provided by context
    } catch (error) {
      setError(error.message);
    } finally {
      stopLoading();
    }
  };
  // Helper function to get platforms for a project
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
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: error.message,
        life: 3000,
      });
    }
  };

  const handleSyncAirflowConfig = async () => {
    setSyncing(true);
    try {
      const result = await projectApi.syncAirflowConfig();
      toast.current.show({
        severity: "success",
        summary: "Sync Triggered",
        detail: result.status === "success" ? "Cloud Run job started successfully." : result.detail,
        life: 5000,
      });
    } catch (error) {
      toast.current.show({
        severity: "error",
        summary: "Sync Failed",
        detail: error.message,
        life: 5000,
      });
    } finally {
      setSyncing(false);
    }
  };

  // Column body templates
  const projectIdBodyTemplate = (rowData) => (
    <div className="flex items-center space-x-2">
      {rowData.icon_url && (
        <img className="h-8 w-8 rounded-full object-cover" src={rowData.icon_url} alt={rowData.app_project_id} />
      )}
      <Link to={`/projects/${rowData.id}/detail`} className="font-medium text-primary hover:underline">
        {rowData.app_project_id}
      </Link>
    </div>
  );
  const descriptionBodyTemplate = (rowData) => (
    <div className="max-w-md">
      <Tooltip target={`.description-${rowData.id}`} position="bottom" />
      <span className={`description-${rowData.id} cursor-help`} data-pr-tooltip={rowData.description}>
        {rowData.description?.length > 100 ? `${rowData.description.substring(0, 100)}...` : rowData.description || "-"}
      </span>
    </div>
  );

  const dateBodyTemplate = (field) => (rowData) => <span>{new Date(rowData[field]).toLocaleDateString()}</span>;

  const platformsBodyTemplate = (rowData) => {
    const projectPlatforms = getProjectPlatforms(rowData.id);
    return (
      <div className="flex flex-wrap gap-1">
        {projectPlatforms.length > 0 ? (
          projectPlatforms
            .slice(0, 3)
            .map((platform, index) => <PlatformBadge key={index} platform={platform.platform} size="small" />)
        ) : (
          <Tag value="No platforms" severity="danger" />
        )}
        {projectPlatforms.length > 3 && <Tag value={`+${projectPlatforms.length - 3}`} severity="info" />}
      </div>
    );
  };
  const actionsBodyTemplate = (rowData) => (
    <div className="flex gap-2">
      {rowData.firebase_link && (
        <Button
          icon="pi pi-eye"
          className="p-button-sm p-button-text p-button-plain text-blue-600 hover:bg-blue-50"
          tooltip="Open Firebase Console"
          tooltipOptions={{ position: "top" }}
          onClick={() => window.open(rowData.firebase_link, "_blank")}
          aria-label="Open Firebase Console"
        />
      )}
      <Button
        icon="pi pi-pencil"
        className="p-button-sm p-button-text p-button-plain text-green-600 hover:bg-green-50"
        tooltip="Update Project"
        tooltipOptions={{ position: "top" }}
        onClick={() => handleUpdateProject(rowData)}
        aria-label="Update Project"
      />
      <Button
        icon="pi pi-trash"
        className="p-button-sm p-button-text p-button-plain text-red-600 hover:bg-red-50"
        tooltip="Delete Project"
        tooltipOptions={{ position: "top" }}
        onClick={() => handleDeleteProject(rowData)}
        aria-label="Delete Project"
      />
    </div>
  );

  const rowExpansionTemplate = (data) => {
    const projectPlatforms = getProjectPlatforms(data.id);
    return <PlatformDetails platforms={projectPlatforms} />;
  };

  const allowExpansion = (rowData) => {
    const projectPlatforms = getProjectPlatforms(rowData.id);
    return projectPlatforms && projectPlatforms.length > 0;
  };

  // Header template for global search
  const header = (
    <Toolbar
      className="mb-4"
      start={
        <div>
          <h2 className="text-xl font-bold text-gray-900">Projects</h2>
          <p className="text-sm text-gray-500">Manage your projects and configurations</p>
        </div>
      }
      end={
        <div className="flex gap-2 align-items-center">
          <span className="p-input-icon-left">
            <i className="pi pi-search" style={{ left: "0.75rem" }} />
            <InputText
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search projects..."
              className="p-inputtext-sm"
              style={{ paddingLeft: "2.5rem", width: "200px" }}
              aria-label="Global search for projects"
            />
          </span>
          <Button
            label="Sync Airflow Config"
            icon="pi pi-refresh"
            className="p-button-sm p-button-info"
            onClick={handleSyncAirflowConfig}
            loading={syncing}
            disabled={syncing}
            aria-label="Sync Airflow Config"
          />
          <Button
            label="Integration Status"
            icon="pi pi-cog"
            className="p-button-sm p-button-outlined"
            onClick={() => navigate("/projects/integration-status")}
            aria-label="View Integration Status"
          />
          <Button
            label="New Project"
            icon="pi pi-plus"
            className="p-button-sm"
            onClick={handleCreateProject}
            aria-label="Create new project"
          />
        </div>
      }
    />
  );

  if (loading || platformsLoading) {
    return <div className="p-8 text-center text-gray-500">Loading projects...</div>;
  }
  if (error || platformsError) {
    return <div className="p-8 text-center text-red-500">Error: {error || platformsError}</div>;
  }
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <Toast ref={toast} />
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

      <div>
        {header}{" "}
        <DataTable
          ref={dt}
          value={projects}
          loading={loading}
          globalFilter={globalFilter}
          emptyMessage="No projects found"
          expandedRows={expandedRows}
          onRowToggle={(e) => setExpandedRows(e.data)}
          rowExpansionTemplate={rowExpansionTemplate}
          dataKey="id"
          size="small"
          stripedRows
          showGridlines
          paginator
          rows={10}
          rowsPerPageOptions={[10, 25, 50]}
          paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
          currentPageReportTemplate="Showing {first} to {last} of {totalRecords} projects"
          className="p-datatable-sm"
          style={{ fontSize: "0.875rem" }}
        >
          <Column expander={allowExpansion} style={{ width: "3rem" }} headerStyle={{ fontSize: "0.75rem" }} />
          <Column
            field="app_project_id"
            header="Project ID"
            body={projectIdBodyTemplate}
            sortable
            filter
            filterPlaceholder="Search by project ID"
            style={{ minWidth: "200px" }}
            headerStyle={{ fontSize: "0.75rem" }}
          />
          <Column
            field="app_property_id"
            header="Property ID"
            sortable
            filter
            filterPlaceholder="Search by property ID"
            headerStyle={{ fontSize: "0.75rem" }}
          />
          <Column
            field="description"
            header="Description"
            body={descriptionBodyTemplate}
            style={{ maxWidth: "300px" }}
            headerStyle={{ fontSize: "0.75rem" }}
          />
          <Column
            field="created_at"
            header="Created At"
            body={dateBodyTemplate("created_at")}
            sortable
            style={{ width: "120px" }}
            headerStyle={{ fontSize: "0.75rem" }}
          />
          <Column
            field="updated_at"
            header="Updated At"
            body={dateBodyTemplate("updated_at")}
            sortable
            style={{ width: "120px" }}
            headerStyle={{ fontSize: "0.75rem" }}
          />
          <Column
            header="Platforms"
            body={platformsBodyTemplate}
            style={{ width: "150px" }}
            headerStyle={{ fontSize: "0.75rem" }}
          />
          <Column
            header="Actions"
            body={actionsBodyTemplate}
            style={{ width: "120px" }}
            headerStyle={{ fontSize: "0.75rem" }}
          />
        </DataTable>
      </div>

      {/* Project Create Form */}
      {showCreateForm && (
        <ProjectCreateForm
          onClose={handleCloseCreateForm}
          onSuccess={async (createdProject) => {
            handleCloseCreateForm();
            await fetchData(); // Ensure we wait for the data to be fetched
            setSuccessMessage(
              `Project "${createdProject?.app_project_id || "New project"}" has been successfully created.`
            );
          }}
        />
      )}

      {/* Project Update Form */}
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
    </div>
  );
};

export default ProjectListTable;
