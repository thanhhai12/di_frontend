import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import PlatformBadge from "../Platform/PlatformBadge";
import PlatformDetail from '../Platform/PlatformDetail';
import PlatformDelete from '../Platform/PlatformDelete';
import PlatformUpdate from '../Platform/PlatformUpdate';
import PlatformCreate from '../Platform/PlatformCreate';
import JsonBlock from "../../../Common/JsonBlock";
import InfoCard from "../../../Common/InfoCard";
import Form from "../../../Common/Form";
import FormField from "../../../Common/FormField";
import ConfirmDialog from "../../../Common/ConfirmDialog";

const PlatformConfigTable = ({ platforms, onUpdate, onDelete }) => {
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
    <div className="overflow-x-auto w-full">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">Platform</th>
            <th className="px-6 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">App Name</th>
            <th className="px-6 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">App ID</th>
            <th className="px-6 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">Bundle ID</th>
            <th className="px-6 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">Firebase App ID</th>
            <th className="px-6 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">Adjust App Token</th>
            <th className="px-6 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">App Bundle ID V2</th>
            <th className="px-6 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {platforms.map((p) => (
            <tr key={`${p.id}-${p.platform}`} className="hover:bg-gray-50">
              {editingPlatform?.id === p.id ? (
                <td colSpan="8" className="px-6 py-4">
                  <PlatformUpdate
                    platformData={formData}
                    onSave={handleSave}
                    onCancel={handleCancel}
                    error={error}
                    loading={isSubmitting}
                  />
                </td>
              ) : (
                <>
                  <td className="px-6 py-4">
                    <PlatformBadge platform={p.platform} />
                  </td>
                  <td className="px-6 py-4">{p.app_name}</td>
                  <td className="px-6 py-4">{p.app_id}</td>
                  <td className="px-6 py-4">{p.app_bundle_id || "-"}</td>
                  <td className="px-6 py-4">{p.firebase_app_id || "-"}</td>
                  <td className="px-6 py-4">{p.adjust_app_token || "-"}</td>
                  <td className="px-6 py-4">{p.app_bundle_id_v2 || "-"}</td>                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(p)}
                        className="text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:text-indigo-300 dark:hover:bg-indigo-900/20 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Edit Configuration"
                        type="button"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDelete(p)}
                        className="text-red-600 hover:text-red-900 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Delete Configuration"
                        type="button"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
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
    <Form
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      error={errors.submit}
      success={notification?.type === "success" ? notification.message : null}
    >
      {dagType?.fields?.map((field) => (
        <FormField
          key={field.code}
          label={field.label}
          name={field.code}
          value={
            typeof formData[field.code] === "object"
              ? JSON.stringify(formData[field.code], null, 2)
              : formData[field.code] || ""
          }
          onChange={(e) => handleChange(field.code, e.target.value)}
          error={errors[field.code]}
          required={field.is_required}
          type="textarea"
          rows={4}
          placeholder={`Enter ${field.label.toLowerCase()}`}
          description={field.description}
        />
      ))}
    </Form>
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
        setConfigError(null); // Clear any previous errors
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
        // showNotification("Failed to fetch DAG types", "error"); // Removed as per instructions
      }
    } catch (error) {
      console.error("Error fetching DAG types:", error);
      // showNotification("Error fetching DAG types", "error"); // Removed as per instructions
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
      dag_type: dagTypes[0]?.id, // Default to first DAG type
      config: "{}",
    });
    setConfigError(null);
    setIsFormatted(false); // Reset format state when adding new config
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

      // Refresh the list regardless of the response
      await fetchDagConfigs();

      // Only show success if we got a 204 response
      if (response.status === 204) {
        showNotification("DAG configuration deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting DAG configuration:", error);
      showNotification(error.message || "Failed to delete DAG configuration", "error");
      // Refresh the list even if there was an error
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

      // Format the request payload
      const payload = {
        project_id: config.project,
        dag_type_id: config.dag_type,
        config: config.config,
      };

      // Use PUT for updates as per backend implementation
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
      await fetchDagConfigs(); // Refresh the list
      showNotification("DAG configuration created successfully");

      // Reset states after successful save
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

    // Only validate if there's content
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
    const selectedType = dagTypes.find((type) => type.id === parseInt(e.target.value));
    setSelectedDagType(selectedType);
    setNewConfig((prev) => ({
      ...prev,
      dag_type: parseInt(e.target.value),
    }));
  };

  if (loading) return <div className="p-4 text-center">Loading DAG configurations...</div>;
  if (error) return <div className="p-4 text-center text-red-500">Error: {error}</div>;

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification && (
        <div className={`rounded-md p-4 ${notification.type === "success" ? "bg-green-50" : "bg-red-50"}`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {notification.type === "success" ? (
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            <div className="ml-3">
              <h3
                className={`text-sm font-medium ${notification.type === "success" ? "text-green-800" : "text-red-800"}`}
              >
                {notification.message}
              </h3>
            </div>
          </div>
        </div>
      )}      <div className="flex justify-end">
        <button
          onClick={handleAddConfig}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          title="Add DAG Configuration"
        >
          <svg className="h-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add DAG Config
        </button>
      </div>

      {/* New Configuration Form */}
      {newConfig && (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <h4 className="text-sm font-medium text-gray-900">New DAG Configuration</h4>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                  {selectedDagType?.name || dagTypes[0]?.name || "Select Type"}
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <span className="text-xs text-gray-500 mr-2">Format JSON</span>
                  <button
                    type="button"
                    onClick={handleToggleFormat}
                    className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                      isFormatted ? "bg-indigo-600" : "bg-gray-200"
                    }`}
                    role="switch"
                    aria-checked={isFormatted}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isFormatted ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
                <button
                  onClick={() => setNewConfig(null)}
                  className="text-gray-400 hover:text-gray-500 focus:outline-none"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6  h-[500px]">
            <div className="mb-4">
              <label htmlFor="dag-type" className="block text-sm font-medium text-gray-700 mb-1">
                DAG Type
              </label>
              <select
                id="dag-type"
                value={selectedDagType?.id || ""}
                onChange={handleDagTypeChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                {dagTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="dag-config" className="block text-sm font-medium text-gray-700">
                  Configuration
                </label>
                <div className="flex items-center space-x-2">
                  {configError && (
                    <span className="text-xs text-red-600 font-medium flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                      {configError}
                    </span>
                  )}
                  {isFormatted && !configError && (
                    <span className="text-xs text-green-600 font-medium flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                      Formatted
                    </span>
                  )}
                </div>
              </div>
              <div className="relative">
                <textarea
                  id="dag-config"
                  value={newConfig.config}
                  onChange={handleConfigChange}
                  className={`w-full h-64 font-mono text-sm p-3 border rounded-md focus:ring-indigo-500 focus:border-indigo-500 ${
                    isFormatted ? "whitespace-pre" : ""
                  } ${configError ? "border-red-300" : "border-gray-300"}`}
                  placeholder="Enter JSON configuration"
                  style={{ tabSize: 2 }}
                />
              </div>
            </div>
          </div>          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setNewConfig(null)}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveDagConfig(newConfig, true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Configuration Form */}
      {editingConfig && (
        <div className="bg-white shadow sm:rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-md font-medium text-gray-900">Edit {selectedDagType?.name || "DAG"} Configuration</h4>
            <button onClick={() => setEditingConfig(null)} className="text-gray-400 hover:text-gray-500">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>          <JsonBlock
            value={editingConfig.config}
            onChange={(value) => setEditingConfig({ ...editingConfig, config: value })}
            error={configError}
            label="Configuration"
            placeholder="Enter DAG configuration in JSON format"
          />
          <div className="mt-4 flex justify-end space-x-3">
            <button
              onClick={() => setEditingConfig(null)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSaveDagConfig(editingConfig)}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
            >
              Save Changes
            </button>
          </div>
        </div>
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
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {dagConfigs.map((config) => (
            <li key={config.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <p className="text-sm font-medium text-indigo-600 truncate">
                      {config.dag_type?.name || selectedDagType?.name || "Unknown Type"}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleToggleConfig(config.id)}
                      className={`text-gray-400 hover:text-gray-500 focus:outline-none transition-transform duration-200 ${
                        expandedConfigs[config.id] ? "transform rotate-180" : ""
                      }`}
                      title={expandedConfigs[config.id] ? "Collapse" : "Expand"}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>                    <button
                      onClick={() => handleEditConfig(config)}
                      className="text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:text-indigo-300 dark:hover:bg-indigo-900/20 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                      title="Edit Configuration"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeleteDagConfig(config)}
                      className="text-red-600 hover:text-red-900 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                      title="Delete Configuration"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="mt-2 sm:flex sm:justify-between">
                  <div className="sm:flex">
                    <p className="flex items-center text-sm text-gray-500">
                      Last updated: {new Date(config.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>                {expandedConfigs[config.id] && (
                  <div className="mt-4">
                    <JsonBlock
                      value={typeof config.config === "string" ? config.config : JSON.stringify(config.config, null, 2)}
                      onChange={() => {}} // Read-only in view mode
                      label="Configuration"
                      readOnly={true}
                      rows={6}
                    />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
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
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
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
          <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
            <div className="flex items-center space-x-3 text-red-600 mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <h3 className="text-lg font-semibold">Error Loading Project</h3>
            </div>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchProjectDetails}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-9xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900">Project Not Found</h3>
              <p className="mt-2 text-sm text-gray-500">
                The project you're looking for doesn't exist or you don't have permission to view it.
              </p>
              <button
                onClick={() => navigate("/projects")}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
              >
                Back to Projects
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-9xl mx-auto">        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate("/projects")}
                className="inline-flex items-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-lg transition-all duration-200 hover:scale-110"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900">Project Details</h1>
                <p className="mt-1 text-sm text-gray-500">Manage project configuration and platforms</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => navigate("/projects/integration-status")}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105"
                title="View Integration Status"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Integration Status
              </button>
              
              {userProfile?.role === "admin" && (
                <>
                  <button
                    onClick={handleAddPlatform}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Add Platform
                  </button>
                  <button
                    onClick={() => navigate(`/project-platforms/${id}/edit`)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 hover:scale-105"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    Edit Project
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Basic Information */}
          <InfoCard title="Basic Information">
            <div className="flex items-start space-x-4">
              {project.icon_url && (
                <img
                  className="h-25 w-25 rounded-lg object-cover border border-gray-200"
                  src={project.icon_url}
                  alt={project.app_name}
                />
              )}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">{project.app_project_id}</h2>
                </div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-500">Property ID: {project.app_property_id}</h2>
                </div>
                <p className="mt-1 text-sm text-gray-500">{project.description}</p>

                {/* Timestamps */}
                <div className="mt-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-1">
                      <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</h4>
                      <p className="mt-1 text-sm text-gray-900">
                        {new Date(project.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</h4>
                      <p className="mt-1 text-sm text-gray-900">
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
          </InfoCard>

          {/* Platforms Configuration */}
          <InfoCard title="Platforms Configuration" className="w-full">
            <PlatformDetail 
              platforms={platforms} 
              editable={true}
              onUpdate={handleUpdatePlatformConfiguration}
              onDelete={handleDeletePlatform}
              onAdd={handleAddPlatform}
              projectId={id}
            />
          </InfoCard>

          {/* Bottom Row - Table IDs and DAG Config */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Table IDs */}
            <div className="lg:col-span-2">
              <InfoCard title="Table IDs">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">All Table Event</h4>
                    <p className="mt-1 text-sm text-gray-900 break-all">{project.all_table_event_tid || "-"}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Event</h4>
                    <p className="mt-1 text-sm text-gray-900 break-all">{project.ab_event_tid || "-"}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Date Metric</h4>
                    <p className="mt-1 text-sm text-gray-900 break-all">{project.ab_date_metric_tid || "-"}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">AB Cohort Metric</h4>
                    <p className="mt-1 text-sm text-gray-900 break-all">{project.ab_cohort_metric_tid || "-"}</p>
                  </div>
                </div>
              </InfoCard>
            </div>

            {/* DAG Configuration */}
            <div className="lg:col-span-3">
              <InfoCard title="DAG Configuration">
                <DagConfigSection projectId={id} />
              </InfoCard>
            </div>
          </div>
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
