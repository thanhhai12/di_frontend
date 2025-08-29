import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Panel } from "primereact/panel";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { Badge } from "primereact/badge";
import { Card } from "primereact/card";
import { Divider } from "primereact/divider";
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from "primereact/dropdown";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import { Accordion, AccordionTab } from "primereact/accordion";
import { TabView, TabPanel } from "primereact/tabview";
import PlatformForm from "@/components/ProjectManagement/components/Platform/PlatformForm";
import JsonBlock from "@/components/Common/CodeBlocks/JsonBlock";
import ConfirmDialog from "@/components/Common/ConfirmDialog";
import ProjectUpdateForm from "./ProjectUpdateForm";
import { Dialog } from "primereact/dialog";

// Sidebar summary panel
const ProjectSidebar = ({ project }) => (
  <aside className="w-full md:w-80 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 flex flex-col items-center md:items-start gap-6">
    <div className="flex flex-col items-center w-full">
      <img
        src={project.icon_url || "https://img.icons8.com/?size=100&id=63788&format=png&color=000000"}
        alt={project.app_name}
        className="h-24 w-24 rounded-full border border-gray-200 dark:border-gray-700 object-cover mb-2"
      />
      <div className="text-lg font-bold text-gray-900 dark:text-gray-100 text-center">{project.app_name}</div>
      <div className="text-sm text-gray-500 dark:text-gray-400 text-center mb-2">{project.app_project_id}</div>
    </div>
    <Divider className="!my-2" />
    <div className="w-full space-y-2">
      <div className="flex items-center gap-2 text-sm">
        <i className="pi pi-hashtag text-gray-400" />
        <span className="font-medium text-gray-700 dark:text-gray-300">App Property ID:</span>
        <span className="text-gray-900 dark:text-gray-100">{project.app_property_id}</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <i className="pi pi-database text-gray-400" />
        <span className="font-medium text-gray-700 dark:text-gray-300">Firebase App ID:</span>
        <span className="text-gray-900 dark:text-gray-100">{project.firebase_app_id || "-"}</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <i className="pi pi-mobile text-gray-400" />
        <span className="font-medium text-gray-700 dark:text-gray-300">App Bundle ID:</span>
        <span className="text-gray-900 dark:text-gray-100">{project.app_bundle_id || "-"}</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <i className="pi pi-map-marker text-gray-400" />
        <span className="font-medium text-gray-700 dark:text-gray-300">Location:</span>
        <span className="text-gray-900 dark:text-gray-100">{project.location || "N/A"}</span>
      </div>
    </div>
    <Divider className="!my-2" />
    <div className="w-full flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400">
      <div>
        Created:{" "}
        <span className="text-gray-900 dark:text-gray-100">
          {project.created_at ? new Date(project.created_at).toLocaleString() : "-"}
        </span>
      </div>
      <div>
        Updated:{" "}
        <span className="text-gray-900 dark:text-gray-100">
          {project.updated_at ? new Date(project.updated_at).toLocaleString() : "-"}
        </span>
      </div>
    </div>
  </aside>
);

// Main content tabs
const ProjectMainTabs = ({
  project,
  platforms,
  onEditPlatform,
  onDeletePlatform,
  onAddPlatform,
  onEditProject,
  onIntegrationStatus,
  tableIds,
  showPlatformDialog,
  editingPlatform,
  handleClosePlatformDialog,
  handleSavePlatform,
  projectId,
}) => (
  <div className="flex-1 w-full">
    <div className="flex justify-between items-center mb-6">
      <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{project.app_name}</div>
      <div className="flex gap-2">
        <Button
          label="Integration Status"
          icon="pi pi-check-circle"
          className="p-button-outlined p-button-sm"
          onClick={onIntegrationStatus}
        />
        <Button
          label="Add Platform"
          icon="pi pi-plus"
          className="p-button-outlined p-button-sm"
          onClick={onAddPlatform}
        />
        <Button label="Edit Project" icon="pi pi-pencil" className="p-button-sm" onClick={onEditProject} />
      </div>
    </div>
    <TabView className="w-full">
      <TabPanel header="Basic Info">
        <Card className="mb-4">
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
            <img
              src={project.icon_url || "https://img.icons8.com/?size=100&id=63788&format=png&color=000000"}
              alt={project.app_name}
              className="h-20 w-20 rounded-lg border border-gray-200 dark:border-gray-700 object-cover"
            />
            <div className="flex-1 space-y-2">
              <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">{project.app_name}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {project.description || "No description provided."}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                <Tag value={project.app_project_id} severity="info" />
                <Tag value={project.app_property_id} severity="success" />
              </div>
            </div>
          </div>
        </Card>

        {/* Excluded Events Section */}
        <Card className="mb-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-3">
              <i className="pi pi-ban text-gray-600 dark:text-gray-400"></i>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Excluded Events</h3>
            </div>
            {project.excluded_events && project.excluded_events.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {project.excluded_events.map((event, index) => (
                  <Badge key={index} value={event} severity="warning" className="px-3 py-1 text-sm" />
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 dark:text-gray-400 italic">No excluded events configured</div>
            )}
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Events listed here will be excluded from analysis and reporting
            </div>
          </div>
        </Card>
      </TabPanel>
      <TabPanel header="Platform Configuration">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {platforms.map((platform) => (
            <Card
              key={platform.id}
              className="shadow-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Tag
                    value={platform.platform}
                    severity={platform.platform === "ANDROID" ? "success" : "info"}
                    icon="pi pi-mobile"
                  />
                  <span className="font-medium text-gray-900 dark:text-gray-100">{platform.app_name}</span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  App ID: <span className="font-mono text-gray-900 dark:text-gray-100">{platform.app_id}</span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Bundle ID:{" "}
                  <span className="font-mono text-gray-900 dark:text-gray-100">{platform.app_bundle_id}</span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Firebase App ID:{" "}
                  <span className="font-mono text-gray-900 dark:text-gray-100">{platform.firebase_app_id}</span>
                </div>
                <div className="flex gap-2 mt-2">
                  <Button
                    icon="pi pi-pencil"
                    className="p-button-sm p-button-outlined"
                    onClick={() => onEditPlatform(platform)}
                    tooltip="Edit"
                  />
                  <Button
                    icon="pi pi-trash"
                    className="p-button-sm p-button-outlined p-button-danger"
                    onClick={() => onDeletePlatform(platform)}
                    tooltip="Delete"
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
        <Dialog
          header={editingPlatform ? "Edit Platform" : "Add Platform"}
          visible={showPlatformDialog}
          style={{ width: "40vw", maxWidth: 600 }}
          onHide={handleClosePlatformDialog}
          className="dark:bg-gray-900"
          breakpoints={{ "960px": "90vw", "640px": "100vw" }}
          draggable={false}
          resizable={false}
          blockScroll
          modal
        >
          <PlatformForm
            mode={editingPlatform ? "EDIT" : "CREATE"}
            platform={editingPlatform}
            projectId={project.id}
            onClose={handleClosePlatformDialog}
            onSuccess={handleSavePlatform}
          />
        </Dialog>
      </TabPanel>
      <TabPanel header="DAG Configs">
        <DagConfigSection projectId={projectId} />
      </TabPanel>
      <TabPanel header="Table IDs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(tableIds).map(([label, value]) => (
            <Card key={label} className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4">
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</div>
              <div className="font-mono text-gray-900 dark:text-gray-100 break-all">{value || "-"}</div>
            </Card>
          ))}
        </div>
      </TabPanel>
    </TabView>
  </div>
);

const DagConfigForm = ({ dagType, config, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(config || {});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (config) {
      setFormData(config);
    }
  }, [config]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleChange = (field, value) => {
    try {
      // Handle JSON string input
      if (typeof value === "string" && (value.startsWith("{") || value.startsWith("["))) {
        try {
          value = JSON.parse(value);
        } catch (e) {
          // If parsing fails, keep as string
          console.warn("Invalid JSON input, keeping as string:", e);
        }
      }
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
      // Clear error when user starts typing
      if (errors[field]) {
        setErrors((prev) => ({
          ...prev,
          [field]: null,
        }));
      }
    } catch (error) {
      console.error("Error handling change:", error);
      setErrors((prev) => ({
        ...prev,
        [field]: "Invalid input format",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate required fields
    dagType?.fields?.forEach((field) => {
      if (field.is_required && !formData[field.code]) {
        newErrors[field.code] = `${field.label} is required`;
      }
    });

    // Validate JSON format for all fields
    Object.entries(formData).forEach(([field, value]) => {
      if (typeof value === "string" && (value.startsWith("{") || value.startsWith("["))) {
        try {
          JSON.parse(value);
        } catch (e) {
          newErrors[field] = "Invalid JSON format";
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showNotification("Please fix the validation errors", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      showNotification("Configuration saved successfully");
    } catch (error) {
      console.error("Error submitting form:", error);
      if (error.message.includes("Validation Error")) {
        try {
          const validationErrors = JSON.parse(error.message.replace("Validation Error: ", ""));
          setErrors(validationErrors);
        } catch (e) {
          setErrors({ submit: error.message });
        }
      } else {
        setErrors({ submit: error.message });
      }
      showNotification(error.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <form onSubmit={handleSubmit} className="space-y-4">
        {dagType?.fields?.map((field) => (
          <div key={field.code} className="field">
            <label htmlFor={field.code} className="block text-sm font-medium text-gray-700 mb-2">
              {field.label}
              {field.is_required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <InputTextarea
              id={field.code}
              value={
                typeof formData[field.code] === "object"
                  ? JSON.stringify(formData[field.code], null, 2)
                  : formData[field.code] || ""
              }
              onChange={(e) => handleChange(field.code, e.target.value)}
              rows={4}
              placeholder={`Enter ${field.label.toLowerCase()}`}
              className={`w-full ${errors[field.code] ? "p-invalid" : ""}`}
            />
            {field.description && <small className="text-gray-500 mt-1 block">{field.description}</small>}
            {errors[field.code] && <small className="p-error mt-1 block">{errors[field.code]}</small>}
          </div>
        ))}

        {errors.submit && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="text-red-700 text-sm">{errors.submit}</div>
          </div>
        )}

        {notification?.type === "success" && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-md">
            <div className="text-green-700 text-sm">{notification.message}</div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          {" "}
          <Button
            type="button"
            label="Cancel"
            icon="pi pi-times"
            className="p-button-outlined gap-x-2"
            onClick={onCancel}
            disabled={isSubmitting}
          />
          <Button
            type="submit"
            label="Save Configuration"
            icon="pi pi-check"
            loading={isSubmitting}
            disabled={isSubmitting}
            className="gap-x-2"
          />
        </div>
      </form>
    </div>
  );
};

const DagConfigSection = ({ projectId }) => {
  const [dagConfigs, setDagConfigs] = useState([]);
  const [dagTypes, setDagTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingConfig, setEditingConfig] = useState(null);
  const [newConfig, setNewConfig] = useState(null);
  const [configError, setConfigError] = useState(null);
  const [expandedConfigs, setExpandedConfigs] = useState({});
  const [notification, setNotification] = useState(null);
  const [isFormatted, setIsFormatted] = useState(false);
  const [selectedDagType, setSelectedDagType] = useState(null);
  const [showDagForm, setShowDagForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [configToDelete, setConfigToDelete] = useState(null);
  const navigate = useNavigate();

  const formatJson = (jsonString) => {
    try {
      const parsed = typeof jsonString === "string" ? JSON.parse(jsonString) : jsonString;
      return JSON.stringify(parsed, null, 2);
    } catch (error) {
      console.error("Error formatting JSON:", error);
      return jsonString;
    }
  };

  const handleToggleFormat = () => {
    if (newConfig) {
      try {
        let newValue;
        const currentConfig = newConfig.config.trim() || "{}";

        // First validate the JSON
        try {
          JSON.parse(currentConfig);
        } catch (error) {
          setConfigError("Invalid JSON format");
          return;
        }

        if (isFormatted) {
          // If currently formatted, compact it
          const parsed = JSON.parse(currentConfig);
          newValue = JSON.stringify(parsed);
        } else {
          // If not formatted, format it
          newValue = formatJson(currentConfig);
        }

        setNewConfig((prev) => ({
          ...prev,
          config: newValue,
        }));
        setIsFormatted(!isFormatted);
        setConfigError(null);
      } catch (error) {
        console.error("Toggle format error:", error);
        setConfigError("Invalid JSON format");
      }
    }
  };

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    fetchDagConfigs();
    fetchDagTypes();
  }, [projectId]);

  const fetchDagConfigs = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/dag-configs/?project=${projectId}`, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (response.ok) {
        const data = await response.json();
        setDagConfigs(data.results || []);
      }
    } catch (error) {
      console.error("Error fetching DAG configs:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDagTypes = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/dag-configs/types/`, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (response.ok) {
        const data = await response.json();
        setDagTypes(data);
      } else {
        console.error("Failed to fetch DAG types:", response.status);
      }
    } catch (error) {
      console.error("Error fetching DAG types:", error);
    }
  };

  const handleEditConfig = (config) => {
    setEditingConfig(config);
    setSelectedDagType(dagTypes.find((t) => t.id === config.dag_type.id));
    setShowDagForm(true);
  };

  const handleToggleConfig = (configId) => {
    setExpandedConfigs((prev) => ({
      ...prev,
      [configId]: !prev[configId],
    }));
  };

  const handleAddConfig = () => {
    setNewConfig({
      project: projectId,
      dag_type: dagTypes[0]?.id,
      config: "{}",
    });
    setConfigError(null);
    setIsFormatted(false);
  };

  const handleDeleteDagConfig = (config) => {
    setConfigToDelete(config);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteDagConfig = async () => {
    if (!configToDelete) return;

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;
      console.log("Deleting DAG config with ID:", configToDelete.id);
      const response = await fetch(`${base_url}/api/dag-configs/${configToDelete.id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        let errorMessage = "Failed to delete DAG configuration";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.detail || errorMessage;
        } catch (e) {
          if (response.status === 404) {
            errorMessage = "DAG configuration not found";
          } else if (response.status === 500) {
            errorMessage = "Server error occurred while deleting DAG configuration";
          }
        }
        throw new Error(errorMessage);
      }

      await fetchDagConfigs();

      if (response.status === 204) {
        showNotification("DAG configuration deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting DAG configuration:", error);
      showNotification(error.message || "Failed to delete DAG configuration", "error");
      await fetchDagConfigs();
    } finally {
      setShowDeleteConfirm(false);
      setConfigToDelete(null);
    }
  };

  const handleSaveDagConfig = async (config) => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;
      const url = `${base_url}/api/dag-configs/`;

      const payload = {
        project_id: config.project,
        dag_type_id: config.dag_type,
        config: config.config,
      };

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || errorData.error || "Failed to save DAG configuration");
      }

      const data = await response.json();
      await fetchDagConfigs();
      showNotification("DAG configuration created successfully");

      setNewConfig(null);
      return data;
    } catch (error) {
      console.error("Error saving DAG configuration:", error);
      showNotification(error.message, "error");
      throw error;
    }
  };

  const handleConfigChange = (e) => {
    const value = e.target.value;
    setNewConfig((prev) => ({ ...prev, config: value }));

    if (value.trim()) {
      try {
        JSON.parse(value);
        setConfigError(null);
      } catch (error) {
        setConfigError("Invalid JSON format");
      }
    } else {
      setConfigError(null);
    }
  };

  const handleDagTypeChange = (e) => {
    const selectedType = dagTypes.find((type) => type.id === parseInt(e.value));
    setSelectedDagType(selectedType);
    setNewConfig((prev) => ({
      ...prev,
      dag_type: parseInt(e.value),
    }));
  };

  if (loading) return <ProgressSpinner style={{ width: "50px", height: "50px" }} />;
  if (error) return <div className="p-4 text-center text-red-500">Error: {error}</div>;

  const dagTypeOptions = dagTypes.map((type) => ({ label: type.name, value: type.id }));

  return (
    <div className="space-y-6">
      <Toast
        ref={(el) =>
          el &&
          notification &&
          el.show({
            severity: notification.type === "success" ? "success" : "error",
            summary: notification.message,
            life: 3000,
          })
        }
      />
      <div className="flex justify-end">
        <Button label="Add DAG Config" icon="pi pi-plus" onClick={handleAddConfig} className="p-button-primary" />
      </div>

      {/* New Configuration Panel */}
      {newConfig && (
        <Panel header="New DAG Configuration" toggleable collapsed={false}>
          <div className="grid grid-cols-1 gap-4">
            <div className="field">
              <label htmlFor="dag-type" className="block text-sm font-medium text-gray-700 mb-2">
                DAG Type
              </label>
              <Dropdown
                id="dag-type"
                value={selectedDagType?.id || dagTypes[0]?.id}
                options={dagTypeOptions}
                onChange={handleDagTypeChange}
                placeholder="Select DAG Type"
                className="w-full"
              />
            </div>
            <div className="field">
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="dag-config" className="block text-sm font-medium text-gray-700">
                  Configuration
                </label>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Format JSON</label>
                  <Button
                    icon={`pi ${isFormatted ? "pi-check" : "pi-times"}`}
                    onClick={handleToggleFormat}
                    className={`p-button-sm ${
                      isFormatted ? "p-button-success" : "p-button-secondary"
                    } p-button-outlined`}
                    tooltip="Toggle JSON formatting"
                  />
                </div>
              </div>
              <InputTextarea
                id="dag-config"
                value={newConfig.config}
                onChange={handleConfigChange}
                rows={10}
                className={`w-full font-mono ${configError ? "p-invalid" : ""}`}
                placeholder="Enter JSON configuration"
              />
              {configError && <small className="p-error">{configError}</small>}
            </div>{" "}
            <div className="flex justify-end gap-x-2">
              <Button
                label="Cancel"
                icon="pi pi-times"
                onClick={() => setNewConfig(null)}
                className="p-button-outlined gap-x-2"
              />
              <Button
                label="Save Configuration"
                icon="pi pi-check"
                onClick={() => handleSaveDagConfig(newConfig)}
                disabled={!!configError}
                className="gap-x-2"
              />
            </div>
          </div>
        </Panel>
      )}

      {/* Edit Configuration Panel */}
      {editingConfig && (
        <Panel header={`Edit ${selectedDagType?.name || "DAG"} Configuration`} toggleable collapsed={false}>
          <DagConfigForm
            dagType={selectedDagType}
            config={editingConfig}
            onSubmit={handleSaveDagConfig}
            onCancel={() => setEditingConfig(null)}
          />
        </Panel>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        visible={showDeleteConfirm}
        onHide={() => {
          setShowDeleteConfirm(false);
          setConfigToDelete(null);
        }}
        onConfirm={confirmDeleteDagConfig}
        title="Delete DAG Configuration"
        message={`Are you sure you want to delete the DAG configuration for ${
          configToDelete?.dag_type?.name || "this type"
        }?`}
        type="danger"
      />

      {/* Existing Configurations */}
      <Accordion
        multiple
        activeIndex={Object.keys(expandedConfigs)
          .filter((id) => expandedConfigs[id])
          .map(Number)}
      >
        {dagConfigs.map((config, index) => (
          <AccordionTab
            key={config.id}
            header={
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-3">
                  <Tag value={config.dag_type?.name || "Unknown Type"} severity="info" />
                  <span className="text-sm text-gray-500">
                    Last updated: {new Date(config.updated_at).toLocaleDateString()}
                  </span>
                </div>{" "}
                <div className="flex gap-x-2" onClick={(e) => e.stopPropagation()}>
                  <Button
                    icon="pi pi-pencil"
                    onClick={() => handleEditConfig(config)}
                    className="p-button-sm p-button-outlined gap-x-1"
                    tooltip="Edit Configuration"
                  />
                  <Button
                    icon="pi pi-trash"
                    onClick={() => handleDeleteDagConfig(config)}
                    className="p-button-sm p-button-outlined p-button-danger gap-x-1"
                    tooltip="Delete Configuration"
                  />
                </div>
              </div>
            }
          >
            <Card>
              <JsonBlock
                value={typeof config.config === "string" ? config.config : JSON.stringify(config.config, null, 2)}
                onChange={() => {}}
                label="Configuration"
                readOnly={true}
                rows={8}
              />
            </Card>{" "}
          </AccordionTab>
        ))}
      </Accordion>
    </div>
  );
};

const ProjectDetail = () => {
  const { id } = useParams(); // This will be app_project_id from the URL
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userProfile = useSelector((state) => state.user.userProfile);
  const [showPlatformDialog, setShowPlatformDialog] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState(null);
  const [toastRef, setToastRef] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [platformToDelete, setPlatformToDelete] = useState(null);
  const [projectId, setProjectId] = useState(null); // Store the database ID
  const [showProjectUpdateDialog, setShowProjectUpdateDialog] = useState(false);

  useEffect(() => {
    if (!userProfile) {
      navigate("/login");
      return;
    }
    fetchProjectDetails();
    // eslint-disable-next-line
  }, [id, userProfile, navigate]);

  const fetchProjectDetails = async () => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;

      // First, check if id is numeric (database ID) or string (app_project_id)
      const isNumeric = /^\d+$/.test(id);
      let response;

      if (isNumeric) {
        // Fetch by database ID (legacy support)
        response = await fetch(`${base_url}/api/game-list/projects/${id}/`, {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
        });
      } else {
        // Fetch by app_project_id
        response = await fetch(`${base_url}/api/game-list/projects/?app_project_id=${id}`, {
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      let data;
      if (isNumeric) {
        data = await response.json();
      } else {
        const projectsData = await response.json();
        const projects = projectsData.results || projectsData;

        if (!projects || projects.length === 0) {
          throw new Error("Project not found");
        }

        data = projects[0]; // Get the first (and should be only) project
      }

      setProject(data);
      setProjectId(data.id); // Store the database ID for other API calls

      // Fetch platform-specific configs for this project using the database ID
      const platRes = await fetch(`${base_url}/api/game-list/project-platforms/?project=${data.id}`, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (platRes.ok) {
        let platData = await platRes.json();
        // Handle paginated response
        if (platData && platData.results) {
          setPlatforms(platData.results);
        } else if (!Array.isArray(platData)) {
          console.log("Project platforms: is not in expected format, using empty array");
          setPlatforms([]);
        } else {
          setPlatforms(platData);
        }
      } else {
        console.log("Platform request failed:", await platRes.text());
        setPlatforms([]);
      }

      setLoading(false);
    } catch (error) {
      setError(error.message || "Failed to fetch project details. Please try again.");
      setLoading(false);
    }
  };

  const handleUpdatePlatformConfiguration = async (formData) => {
    // If formData is not a valid object or does not have an 'id', treat it as a refresh request.
    // This handles cases where onUpdate is called without arguments, or with an object missing 'id'.
    if (!formData || typeof formData !== "object" || !formData.id) {
      await fetchProjectDetails();
      return;
    }

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/game-list/project-platforms/${formData.id}/`, {
        method: "PATCH",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        let errorMessage = errorData.detail || "Failed to update platform";
        if (errorData.app_bundle_id || errorData.app_bundle_id_v2) {
          const errorMessages = [];
          if (errorData.app_bundle_id) errorMessages.push(`Bundle ID: ${errorData.app_bundle_id.join(", ")}`);
          if (errorData.app_bundle_id_v2) errorMessages.push(`Bundle ID V2: ${errorData.app_bundle_id_v2.join(", ")}`);
          errorMessage = errorMessages.join("\n");
        }
        throw new Error(errorMessage);
      }

      await fetchProjectDetails();
    } catch (error) {
      console.error("Error saving edited platform:", error);
      throw error;
    }
  };

  const handleDeletePlatform = (platform) => {
    setPlatformToDelete(platform);
    setShowDeleteConfirm(true);
  };

  const confirmDeletePlatform = async () => {
    if (!platformToDelete) return;
    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/game-list/project-platforms/${platformToDelete.id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        throw new Error("Failed to delete platform configuration");
      }
      await fetchProjectDetails();
      setShowDeleteConfirm(false);
      setPlatformToDelete(null);
      toastRef?.show({ severity: "success", summary: "Platform deleted", life: 2000 });
    } catch (error) {
      setShowDeleteConfirm(false);
      setPlatformToDelete(null);
      toastRef?.show({ severity: "error", summary: error.message || "Error deleting platform", life: 3000 });
    }
  };

  const handleClosePlatformDialog = () => {
    setShowPlatformDialog(false);
    setEditingPlatform(null);
  };

  const handleSavePlatform = async (formData) => {
    try {
      if (editingPlatform) {
        // Edit mode
        await handleUpdatePlatformConfiguration({ ...formData, id: editingPlatform.id });
        toastRef?.show({ severity: "success", summary: "Platform updated", life: 2000 });
      } else {
        // Add mode
        await handleSaveNewPlatform(formData);
        toastRef?.show({ severity: "success", summary: "Platform added", life: 2000 });
      }
      handleClosePlatformDialog();
    } catch (error) {
      toastRef?.show({ severity: "error", summary: error.message || "Error saving platform", life: 3000 });
      throw error;
    }
  };

  const handleAddPlatform = () => {
    setEditingPlatform(null);
    setShowPlatformDialog(true);
  };

  const handleSaveNewPlatform = async (formData) => {
    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/game-list/project-platforms/`, {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          project: projectId, // Use the numeric database ID for API calls
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        let errorMessage = errorData.detail || "Failed to create platform";
        if (errorData.app_bundle_id || errorData.app_bundle_id_v2) {
          const errorMessages = [];
          if (errorData.app_bundle_id) errorMessages.push(`Bundle ID: ${errorData.app_bundle_id.join(", ")}`);
          if (errorData.app_bundle_id_v2) errorMessages.push(`Bundle ID V2: ${errorData.app_bundle_id_v2.join(", ")}`);
          errorMessage = errorMessages.join("\n");
        }
        throw new Error(errorMessage);
      }

      await fetchProjectDetails();
      setShowPlatformDialog(false);
      setEditingPlatform(null);
    } catch (error) {
      console.error("Error saving new platform:", error);
      setError(error.message);
      throw error;
    }
  };

  const handleEditPlatform = (platform) => {
    setEditingPlatform(platform);
    setShowPlatformDialog(true);
  };

  const handleCloseProjectUpdateDialog = () => {
    setShowProjectUpdateDialog(false);
  };

  const handleProjectUpdateSuccess = async () => {
    setShowProjectUpdateDialog(false);
    // Refresh project data
    await fetchProjectDetails();
    toastRef?.show({ severity: "success", summary: "Project updated successfully", life: 2000 });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="flex items-center justify-center h-[60vh]">
            <div className="flex flex-col items-center space-y-4">
              <ProgressSpinner style={{ width: "50px", height: "50px" }} />
              <p className="text-gray-600 text-sm">Loading project details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <Card>
            <div className="flex items-center space-x-3 text-red-600 mb-4">
              <i className="pi pi-exclamation-triangle text-2xl" />
              <div>
                <h3 className="text-lg font-medium">Error Loading Project</h3>
                <p className="text-sm">{error}</p>
              </div>
            </div>{" "}
            <div className="flex gap-x-3">
              <Button
                label="Try Again"
                icon="pi pi-refresh"
                onClick={fetchProjectDetails}
                className="p-button-outlined gap-x-2"
              />
              <Button
                label="Back to Projects"
                icon="pi pi-arrow-left"
                onClick={() => navigate("/projects")}
                className="gap-x-2"
              />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <Card>
            <div className="text-center">
              <i className="pi pi-exclamation-triangle text-4xl text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Project Not Found</h3>
              <p className="mt-2 text-sm text-gray-500">
                The project you're looking for doesn't exist or you don't have permission to view it.
              </p>{" "}
              <Button
                label="Back to Projects"
                icon="pi pi-arrow-left"
                onClick={() => navigate("/projects")}
                className="mt-4 gap-x-2"
              />
            </div>
          </Card>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col md:flex-row gap-8 p-6">
      <Toast ref={setToastRef} position="top-right" />
      <ProjectSidebar project={project} />
      <ProjectMainTabs
        project={project}
        platforms={platforms}
        onEditPlatform={handleEditPlatform}
        onDeletePlatform={handleDeletePlatform}
        onAddPlatform={handleAddPlatform}
        onEditProject={() => setShowProjectUpdateDialog(true)}
        onIntegrationStatus={() => navigate("/projects/integration-status")}
        tableIds={{
          "All Table Event": project.all_table_event_tid,
          "AB Event": project.ab_event_tid,
          "AB Date Metric": project.ab_date_metric_tid,
          "AB Cohort Metric": project.ab_cohort_metric_tid,
        }}
        showPlatformDialog={showPlatformDialog}
        editingPlatform={editingPlatform}
        handleClosePlatformDialog={handleClosePlatformDialog}
        handleSavePlatform={handleSavePlatform}
        projectId={projectId}
      />
      <ConfirmDialog
        visible={showDeleteConfirm}
        onHide={() => {
          setShowDeleteConfirm(false);
          setPlatformToDelete(null);
        }}
        onConfirm={confirmDeletePlatform}
        title="Delete Platform"
        message={`Are you sure you want to delete the platform '${
          platformToDelete?.app_name || ""
        }'? This action cannot be undone.`}
        type="danger"
      />

      {/* Project Update Dialog */}
      {showProjectUpdateDialog && (
        <ProjectUpdateForm
          project={project}
          onClose={handleCloseProjectUpdateDialog}
          onSuccess={handleProjectUpdateSuccess}
          visible={showProjectUpdateDialog}
        />
      )}
    </div>
  );
};

export default ProjectDetail;
