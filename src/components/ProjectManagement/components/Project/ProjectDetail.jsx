import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Panel } from 'primereact/panel';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Fieldset } from 'primereact/fieldset';
import { TabView, TabPanel } from 'primereact/tabview';
import PlatformBadge from "../Platform/PlatformBadge";
import PlatformDelete from '../Platform/PlatformDelete';
import PlatformUpdate from '../Platform/PlatformUpdate';
import JsonBlock from "../../../Common/JsonBlock";
import ConfirmDialog from "../../../Common/ConfirmDialog";

// Reusable Platform Row Component
const PlatformRow = ({ platform, onEdit, onDelete, isEditing, onSave, onCancel, formData, isSubmitting, error }) => {
  const getPlatformSeverity = (platformName) => {
    switch (platformName?.toLowerCase()) {
      case 'android': return 'success';
      case 'ios': return 'info';
      case 'web': return 'warning';
      default: return 'secondary';
    }
  };

  if (isEditing) {
    return (
      <div className="border border-gray-200 rounded-lg p-4 mb-4 bg-white">
        <PlatformUpdate
          platformData={formData}
          onSave={onSave}
          onCancel={onCancel}
          error={error}
          loading={isSubmitting}
        />
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 mb-4 bg-white hover:bg-gray-50">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        <div className="flex items-center gap-3">
          <Tag 
            value={platform.platform} 
            severity={getPlatformSeverity(platform.platform)}
            icon="pi pi-mobile"
          />
          <div>
            <div className="font-medium text-gray-900">{platform.app_name || '-'}</div>
            <div className="text-sm text-gray-500">{platform.app_id || '-'}</div>
          </div>
        </div>
        
        <div>
          <div className="text-sm text-gray-600">Bundle ID</div>
          <div className="text-sm text-gray-900 font-mono">{platform.app_bundle_id || '-'}</div>
        </div>
        
        <div>
          <div className="text-sm text-gray-600">Firebase App ID</div>
          <div className="text-sm text-gray-900 font-mono">{platform.firebase_app_id || '-'}</div>
        </div>
          <div className="flex justify-end gap-x-2">
          <Button
            icon="pi pi-pencil"
            onClick={() => onEdit(platform)}
            className="p-button-sm p-button-outlined gap-x-2"
            tooltip="Edit Configuration"
            text
          />
          <Button
            icon="pi pi-trash"
            onClick={() => onDelete(platform)}
            className="p-button-sm p-button-outlined p-button-danger gap-x-2"
            tooltip="Delete Configuration"
            text
          />
        </div>
      </div>
    </div>
  );
};

const PlatformConfigList = ({ platforms, onUpdate, onDelete }) => {
  const [editingPlatform, setEditingPlatform] = useState(null);
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleEdit = (platform) => {
    setEditingPlatform(platform);
    setFormData(platform);
    setError(null);
  };

  const handleCancel = () => {
    setEditingPlatform(null);
    setFormData({});
    setError(null);
  };

  const handleSave = async (updatedData) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await onUpdate(updatedData);
      setEditingPlatform(null);
      setFormData({});
    } catch (error) {
      setError(error.message || "Failed to update platform");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {platforms.map((platform) => (
        <PlatformRow
          key={`${platform.id}-${platform.platform}`}
          platform={platform}
          onEdit={handleEdit}
          onDelete={onDelete}
          isEditing={editingPlatform?.id === platform.id}
          onSave={handleSave}
          onCancel={handleCancel}
          formData={formData}
          isSubmitting={isSubmitting}
          error={error}
        />
      ))}
    </div>
  );
};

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
              className={`w-full ${errors[field.code] ? 'p-invalid' : ''}`}
            />
            {field.description && (
              <small className="text-gray-500 mt-1 block">{field.description}</small>
            )}
            {errors[field.code] && (
              <small className="p-error mt-1 block">{errors[field.code]}</small>
            )}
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

        <div className="flex justify-end gap-2 pt-4">          <Button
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

  if (loading) return <ProgressSpinner style={{ width: '50px', height: '50px' }} />;
  if (error) return <div className="p-4 text-center text-red-500">Error: {error}</div>;

  const dagTypeOptions = dagTypes.map(type => ({ label: type.name, value: type.id }));

  return (
    <div className="space-y-6">
      <Toast ref={(el) => el && notification && el.show({ severity: notification.type === 'success' ? 'success' : 'error', summary: notification.message, life: 3000 })} />
        <div className="flex justify-end">
        <Button
          label="Add DAG Config"
          icon="pi pi-plus"
          onClick={handleAddConfig}
          className="p-button-primary"
        />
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
                    icon={`pi ${isFormatted ? 'pi-check' : 'pi-times'}`}
                    onClick={handleToggleFormat}
                    className={`p-button-sm ${isFormatted ? 'p-button-success' : 'p-button-secondary'} p-button-outlined`}
                    tooltip="Toggle JSON formatting"
                  />
                </div>
              </div>
              <InputTextarea
                id="dag-config"
                value={newConfig.config}
                onChange={handleConfigChange}
                rows={10}
                className={`w-full font-mono ${configError ? 'p-invalid' : ''}`}
                placeholder="Enter JSON configuration"
              />
              {configError && (
                <small className="p-error">{configError}</small>
              )}
            </div>            <div className="flex justify-end gap-x-2">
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
        message={`Are you sure you want to delete the DAG configuration for ${configToDelete?.dag_type?.name || 'this type'}?`}
        type="danger"
      />

      {/* Existing Configurations */}
      <Accordion multiple activeIndex={Object.keys(expandedConfigs).filter(id => expandedConfigs[id]).map(Number)}>
        {dagConfigs.map((config, index) => (
          <AccordionTab
            key={config.id}
            header={
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-3">
                  <Tag 
                    value={config.dag_type?.name || "Unknown Type"} 
                    severity="info"
                  />
                  <span className="text-sm text-gray-500">
                    Last updated: {new Date(config.updated_at).toLocaleDateString()}
                  </span>
                </div>                <div className="flex gap-x-2" onClick={(e) => e.stopPropagation()}>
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
            </Card>          </AccordionTab>
        ))}
      </Accordion>
    </div>
  );
};

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userProfile = useSelector((state) => state.user.userProfile);
  const [dagConfigs, setDagConfigs] = useState([]);
  const [showConfirmDeletePlatform, setShowConfirmDeletePlatform] = useState(false);
  const [platformToDelete, setPlatformToDelete] = useState(null);
  const [showAddPlatformForm, setShowAddPlatformForm] = useState(false);
  const [newPlatformData, setNewPlatformData] = useState(null);

  useEffect(() => {
    if (!userProfile) {
      navigate("/login");      return;
    }
    fetchProjectDetails();
    fetchDagConfigs();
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
      // Fetch project info
      const response = await fetch(`${base_url}/api/game-list/projects/${id}/`, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProject(data);

      // Fetch platform-specific configs for this project only
      const platRes = await fetch(`${base_url}/api/game-list/project-platforms/?project=${id}`, {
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

      setLoading(false);    } catch (error) {
      setError(error.message || "Failed to fetch project details. Please try again.");
      setLoading(false);
    }
  };

  const fetchDagConfigs = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const base_url = window.env.API_URL;
      const response = await fetch(`${base_url}/api/dag-configs/?project=${id}`, {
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
    }
  };

  const handleUpdatePlatformConfiguration = async (formData) => {
    // If formData is not a valid object or does not have an 'id', treat it as a refresh request.
    // This handles cases where onUpdate is called without arguments, or with an object missing 'id'.
    if (!formData || typeof formData !== 'object' || !formData.id) {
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
    setShowConfirmDeletePlatform(true);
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

      fetchProjectDetails();
      setShowConfirmDeletePlatform(false);
      setPlatformToDelete(null);
    } catch (error) {
      setError(error.message);
      setShowConfirmDeletePlatform(false);
      setPlatformToDelete(null);
    }
  };

  const handleAddPlatform = () => {
    setNewPlatformData({
      project: id,
      platform: "ANDROID", // Set a default value that exists in the options
      app_full_name: "",
      app_id: "",
      app_bundle_id: "",
      firebase_app_id: "",
      adjust_app_token: "",
      app_bundle_id_v2: "",
    });
    setShowAddPlatformForm(true);
  };

  const handleCloseAddPlatformForm = () => {
    setShowAddPlatformForm(false);
    setNewPlatformData(null);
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
          project: id, // Ensure project ID is included for new platforms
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
      setShowAddPlatformForm(false);
      setNewPlatformData(null);
    } catch (error) {
      console.error("Error saving new platform:", error);
      setError(error.message);
      throw error;
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="flex items-center justify-center h-[60vh]">
            <div className="flex flex-col items-center space-y-4">
              <ProgressSpinner style={{ width: '50px', height: '50px' }} />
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
            </div>            <div className="flex gap-x-3">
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
              </p>              <Button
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
  }  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto">        {/* Header */}
        <div className="border-b border-gray-200 bg-white px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                icon="pi pi-arrow-left"
                onClick={() => navigate("/projects")}
                className="p-button-text p-button-sm"
                tooltip="Back to Projects"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-900">{project?.app_name || 'Project Details'}</h1>
                <p className="text-sm text-gray-500 mt-1">Manage your project configurations and platform settings</p>
              </div>
            </div>
            
            <div className="flex items-center gap-x-3">
              <Button
                label="Integration Status"
                icon="pi pi-check-circle"
                onClick={() => navigate("/projects/integration-status")}
                className="p-button-outlined p-button-sm gap-x-2"
              />
              
              {userProfile?.role === "admin" && (
                <>
                  <Button
                    label="Add Platform"
                    icon="pi pi-plus"
                    onClick={handleAddPlatform}
                    className="p-button-outlined p-button-sm gap-x-2"
                  />
                  <Button
                    label="Edit Project"
                    icon="pi pi-pencil"
                    onClick={() => navigate(`/project-platforms/${id}/edit`)}
                    className="p-button-sm gap-x-2"
                  />
                </>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <TabView>
            <TabPanel header="Basic Information">
              <div className="py-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Project Icon */}
                  {project.icon_url && (
                    <div className="lg:col-span-1">
                      <img
                        className="h-32 w-32 rounded-lg object-cover border border-gray-200"
                        src={project.icon_url}
                        alt={project.app_name}
                      />
                    </div>
                  )}
                  
                  {/* Project Information */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Project Information</h3>
                        <div className="space-y-3">
                          <div>
                            <label className="text-sm text-gray-600">Project ID</label>
                            <p className="text-lg font-semibold text-gray-900">{project.app_project_id}</p>
                          </div>
                          <div>
                            <label className="text-sm text-gray-600">Property ID</label>
                            <p className="text-sm text-gray-900">{project.app_property_id}</p>
                          </div>
                          <div>
                            <label className="text-sm text-gray-600">Description</label>
                            <p className="text-sm text-gray-700">{project.description || "-"}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Timestamps</h3>
                        <div className="space-y-3">
                          <div>
                            <label className="text-sm text-gray-600">Created At</label>
                            <p className="text-sm text-gray-900">
                              {new Date(project.created_at).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <div>
                            <label className="text-sm text-gray-600">Last Updated</label>
                            <p className="text-sm text-gray-900">
                              {new Date(project.updated_at).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabPanel>

            <TabPanel header="Platform Configuration">
              <div className="py-4">
                <PlatformConfigList 
                  platforms={platforms} 
                  onUpdate={handleUpdatePlatformConfiguration}
                  onDelete={handleDeletePlatform}
                />
              </div>
            </TabPanel>

            <TabPanel header="Table IDs">
              <div className="py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Event Tables</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm text-gray-600">All Table Event</label>
                        <p className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded border">
                          {project.all_table_event_tid || "-"}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">AB Event</label>
                        <p className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded border">
                          {project.ab_event_tid || "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Metric Tables</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm text-gray-600">AB Date Metric</label>
                        <p className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded border">
                          {project.ab_date_metric_tid || "-"}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">AB Cohort Metric</label>
                        <p className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded border">
                          {project.ab_cohort_metric_tid || "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabPanel>

            <TabPanel header="DAG Configuration">
              <div className="py-4">
                <DagConfigSection projectId={id} />
              </div>
            </TabPanel>
          </TabView>
        </div>

        {/* Delete Platform Confirmation Dialog */}
        <PlatformDelete
          visible={showConfirmDeletePlatform}
          platform={platformToDelete}
          onConfirm={confirmDeletePlatform}
          onHide={() => {
            setShowConfirmDeletePlatform(false);
            setPlatformToDelete(null);
          }}
          loading={false}
          type="warning"
        />
      </div>
    </div>
  );
};

export default ProjectDetail;
