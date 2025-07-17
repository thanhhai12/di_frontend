import React, { useState, useEffect, memo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressBar } from "primereact/progressbar";
import { Toast } from "primereact/toast";
import { Badge } from "primereact/badge";
import JsonBlock from "../../../Common/JsonBlock";

const PlatformRow = memo(
  ({
    platform,
    expandedPlatform,
    setExpandedPlatform,
    platformData,
    isPlatformConfigured,
    errors,
    handleChange,
    appProjectId,
  }) => {
    const isExpanded = expandedPlatform === platform;

    const getDefaultAppName = () => {
      if (appProjectId && !isPlatformConfigured) {
        // Convert to title case for display
        return appProjectId
          .split("-")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
      }
      return "";
    };

    const getDefaultBundleId = (version = "") => {
      if (appProjectId && !isPlatformConfigured) {
        const baseBundleId = `com.example.${appProjectId.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}`;
        if (platform === "IOS") {
          return `${baseBundleId}.ios${version}`; // Add .ios for iOS
        } else if (platform === "ANDROID") {
          return `${baseBundleId}.android${version}`;
        }
      }
      return "";
    };

    const getDefaultAppId = () => {
      if (appProjectId && !isPlatformConfigured) {
        // A simple suggestion, often App ID is a unique key
        return `${appProjectId.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}-${platform.toLowerCase()}`;
      }
      return "";
    };

    return (
      <div
        className={`border rounded-lg overflow-hidden transition-all duration-300 ${isExpanded ? "border-gray-200" : "border-gray-200 hover:border-gray-300"
          }`}
      >
        <div
          className="flex items-center justify-between p-2 bg-white cursor-pointer"
          onClick={() => setExpandedPlatform(isExpanded ? null : platform)}
        >
          <div className="flex items-center space-x-2">
            {platform === "ANDROID" ? (
              <svg className="w-5 h-5 text-green-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                <path
                  fill="currentColor"
                  d="M12 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM40 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM22 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40zM30 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40z"
                />
                <path
                  fill="currentColor"
                  d="M14 18v15c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V18H14zM24 8c-6 0-9.7 3.6-10 8h20C33.7 11.6 30 8 24 8z"
                />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                <path
                  fill="currentColor"
                  d="M40.084,32.613c-0.848,1.835-1.254,2.655-2.342,4.274c-1.521,2.264-3.67,5.089-6.326,5.109c-2.361,0.018-2.971-1.507-6.176-1.482c-3.204,0.016-3.872,1.51-6.237,1.484c-2.654-0.022-4.688-2.568-6.21-4.826c-4.259-6.34-4.707-13.768-2.076-17.721c1.861-2.803,4.807-4.449,7.572-4.449c2.817,0,4.588,1.514,6.916,1.514c2.262,0,3.638-1.517,6.896-1.517c2.464,0,5.07,1.313,6.931,3.575C32.942,21.836,33.931,30.337,40.084,32.613z"
                />
              </svg>
            )}            <span className="font-medium text-gray-900">{platform}</span>
            {isPlatformConfigured && (
              <Badge value="Configured" severity="success" />
            )}
          </div>
          <div className="p-1.5 rounded-full hover:bg-gray-100 transition-colors duration-200">
            <svg
              className={`w-4 h-4 text-gray-500 transform transition-transform duration-200 ${isExpanded ? "rotate-180" : ""
                }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>        {isExpanded && (
          <div className="p-3 border-t border-gray-200 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">              <div className="p-field">
              <label htmlFor={`${platform}-app-name`} className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                <i className="pi pi-mobile mr-1 text-indigo-500"></i>
                App Name <span className="text-red-500">*</span>
              </label>
              <InputText
                id={`${platform}-app-name`}
                value={platformData.app_name || ""}
                onChange={(e) => handleChange({
                  target: { name: `platforms.${platform}.app_name`, value: e.target.value }
                })}
                placeholder="Enter application display name"
                disabled={isPlatformConfigured}
                className={`w-full ${errors[`platforms.${platform}.app_name`] ? 'p-invalid' : ''}`}
              />
              {errors[`platforms.${platform}.app_name`] && (
                <small className="p-error">{errors[`platforms.${platform}.app_name`]}</small>
              )}
            </div>              <div className="p-field">
                <label htmlFor={`${platform}-app-id`} className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <i className="pi pi-tag mr-1 text-indigo-500"></i>
                  App ID <span className="text-red-500">*</span>
                </label>
                <InputText
                  id={`${platform}-app-id`}
                  value={platformData.app_id || ""}
                  onChange={(e) => handleChange({
                    target: { name: `platforms.${platform}.app_id`, value: e.target.value }
                  })}
                  placeholder="Enter custom application ID"
                  disabled={isPlatformConfigured}
                  className={`w-full ${errors[`platforms.${platform}.app_id`] ? 'p-invalid' : ''}`}
                />
                {errors[`platforms.${platform}.app_id`] && (
                  <small className="p-error">{errors[`platforms.${platform}.app_id`]}</small>
                )}
              </div>              <div className="p-field">
                <label htmlFor={`${platform}-bundle-id`} className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <i className="pi pi-box mr-1 text-indigo-500"></i>
                  Bundle ID <span className="text-red-500">*</span>
                </label>
                <InputText
                  id={`${platform}-bundle-id`}
                  value={platformData.app_bundle_id || ""}
                  onChange={(e) => handleChange({
                    target: { name: `platforms.${platform}.app_bundle_id`, value: e.target.value }
                  })}
                  placeholder="Enter application bundle ID"
                  disabled={isPlatformConfigured}
                  className={`w-full ${errors[`platforms.${platform}.app_bundle_id`] ? 'p-invalid' : ''}`}
                />
                {errors[`platforms.${platform}.app_bundle_id`] && (
                  <small className="p-error">{errors[`platforms.${platform}.app_bundle_id`]}</small>
                )}
              </div>              <div className="p-field">
                <label htmlFor={`${platform}-firebase-id`} className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <i className="pi pi-fire mr-1 text-indigo-500"></i>
                  Firebase App ID
                </label>
                <InputText
                  id={`${platform}-firebase-id`}
                  value={platformData.firebase_app_id || ""}
                  onChange={(e) => handleChange({
                    target: { name: `platforms.${platform}.firebase_app_id`, value: e.target.value }
                  })}
                  placeholder="Enter Firebase application ID"
                  disabled={isPlatformConfigured}
                  className="w-full"
                />
              </div>              <div className="p-field">
                <label htmlFor={`${platform}-bundle-id-v2`} className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <i className="pi pi-box mr-1 text-indigo-500"></i>
                  Bundle ID V2 <span className="text-red-500">*</span>
                </label>
                <InputText
                  id={`${platform}-bundle-id-v2`}
                  value={platformData.app_bundle_id_v2 || ""}
                  onChange={(e) => handleChange({
                    target: { name: `platforms.${platform}.app_bundle_id_v2`, value: e.target.value }
                  })}
                  placeholder="Enter application bundle ID V2"
                  disabled={isPlatformConfigured}
                  className={`w-full ${errors[`platforms.${platform}.app_bundle_id_v2`] ? 'p-invalid' : ''}`}
                />
                {errors[`platforms.${platform}.app_bundle_id_v2`] && (
                  <small className="p-error">{errors[`platforms.${platform}.app_bundle_id_v2`]}</small>
                )}
              </div>              <div className="p-field">
                <label htmlFor={`${platform}-network-ids`} className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <i className="pi pi-sitemap mr-1 text-indigo-500"></i>
                  Network IDs
                </label>
                <InputText
                  id={`${platform}-network-ids`}
                  value={platformData.app_network_ids || "{}"}
                  onChange={(e) => handleChange({
                    target: { name: `platforms.${platform}.app_network_ids`, value: e.target.value }
                  })}
                  placeholder="Enter network IDs (e.g. {'network1': 'id1', 'network2': 'id2'})"
                  disabled={isPlatformConfigured}
                  className="w-full"
                />
                <small className="text-gray-500">Optional. Enter as JSON object.</small>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

PlatformRow.propTypes = {
  platform: PropTypes.string.isRequired,
  expandedPlatform: PropTypes.string,
  setExpandedPlatform: PropTypes.func.isRequired,
  platformData: PropTypes.shape({
    app_name: PropTypes.string,
    app_id: PropTypes.string,
    app_bundle_id: PropTypes.string,
    app_bundle_id_v2: PropTypes.string,
    app_network_ids: PropTypes.string,
    firebase_app_id: PropTypes.string,
  }).isRequired,
  isPlatformConfigured: PropTypes.bool.isRequired,
  errors: PropTypes.object.isRequired,
  handleChange: PropTypes.func.isRequired,
  appProjectId: PropTypes.string,
};

const ProjectCreateForm = ({ onClose, onSuccess, existingPlatforms = [], visible = true }) => {
  const navigate = useNavigate();
  const toast = useRef(null);
  const [loading, setLoading] = useState(false);
  const [dagLoading, setDagLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedPlatform, setExpandedPlatform] = useState(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [createdProjectId, setCreatedProjectId] = useState(null);
  const [createdProject, setCreatedProject] = useState(null);
  const [dagTypes, setDagTypes] = useState([]);
  const [dagConfigData, setDagConfigData] = useState({});
  const [expandedDagType, setExpandedDagType] = useState(null);
  const [existingProjectAppId, setExistingProjectAppId] = useState(null);
  const [showDagConfirmation, setShowDagConfirmation] = useState(false);
  const [projectCreationComplete, setProjectCreationComplete] = useState(false);

  const steps = [
    { id: 1, title: "Project Info", required: true },
    { id: 2, title: "Platform Config", required: false },
    { id: 3, title: "DAG Config", required: false },
  ];

  // Add styles to document head
  useEffect(() => {
    const styleElement = document.createElement("style");
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  const [formData, setFormData] = useState({
    app_project_id: "",
    app_property_id: "",
    description: "",
    icon_url: "",
    excluded_events: [],
    platforms: {
      ANDROID: {
        app_name: "",
        app_id: "",
        app_bundle_id: "",
        app_bundle_id_v2: "",
        app_network_ids: "",
        firebase_app_id: "",
      },
      IOS: {
        app_name: "",
        app_id: "",
        app_bundle_id: "",
        app_bundle_id_v2: "",
        app_network_ids: "",
        firebase_app_id: "",
      },
    },
  });
  const [localInputValues, setLocalInputValues] = useState({});
  const [errors, setErrors] = useState({});
  const [excludedEventInput, setExcludedEventInput] = useState(""); // State for managing excluded events input

  const [iconFile, setIconFile] = useState(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const fileInputRef = useRef(null);


  // Initialize form with existing platform data if available
  useEffect(() => {
    if (existingPlatforms.length > 0) {
      const updatedPlatforms = { ...formData.platforms };
      existingPlatforms.forEach((platform) => {
        updatedPlatforms[platform.platform] = {
          app_name: platform.app_name,
          app_id: platform.app_id,
          app_bundle_id: platform.app_bundle_id,
          firebase_app_id: platform.firebase_app_id,
        };
      });

      setFormData((prev) => ({
        ...prev,
        platforms: updatedPlatforms,
      }));

      setLocalInputValues((prev) => {
        // Only set if not already initialized
        const isInitialized = Object.keys(prev).length > 0;
        return isInitialized ? prev : updatedPlatforms;
      });
    }
  }, [existingPlatforms]);

  // Add useEffect for auto-dismissing error
  useEffect(() => {
    let timeoutId;
    if (error) {
      timeoutId = setTimeout(() => {
        setError(null);
      }, 20000); // 20 seconds
    }
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [error]);
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("platforms.")) {
      const [_, platform, field] = name.split(".");
      // Don't allow changes if platform is already configured
      if (existingPlatforms.some((p) => p.platform === platform)) {
        return;
      }
      setLocalInputValues((prev) => ({
        ...prev,
        [platform]: {
          ...prev[platform],
          [field]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  // Helper functions for excluded events
  const addExcludedEvent = (eventName) => {
    if (eventName.trim() && !formData.excluded_events.includes(eventName.trim())) {
      setFormData(prev => ({
        ...prev,
        excluded_events: [...prev.excluded_events, eventName.trim()]
      }));
      setExcludedEventInput("");
    }
  };

  const removeExcludedEvent = (eventName) => {
    setFormData(prev => ({
      ...prev,
      excluded_events: prev.excluded_events.filter(event => event !== eventName)
    }));
  };

  const handleExcludedEventKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addExcludedEvent(excludedEventInput);
    }
  };

  const handleStepClick = (stepNumber) => {
    // Allow navigation to any step
    setCurrentStep(stepNumber);
    setError(null); // Clear errors when navigating
  };

  const handleNextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
      setError(null);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError(null);
    }
  };

  const validateAllSteps = () => {
    const newErrors = {};

    // Validate step 1 (required)
    if (!formData.app_project_id) {
      newErrors.app_project_id = "Project ID is required";
    }
    if (!formData.app_property_id) {
      newErrors.app_property_id = "Property ID is required";
    }

    // Validate step 2 (optional)
    if (Object.keys(localInputValues).length > 0) {
      Object.entries(localInputValues).forEach(([platform, data]) => {
        if (data.app_name && !data.app_id) {
          newErrors[`platforms.${platform}.app_id`] = "App ID is required when App Name is provided";
        }
        if (data.app_name && !data.app_bundle_id) {
          newErrors[`platforms.${platform}.app_bundle_id`] = "Bundle ID is required when App Name is provided";
        }
        if (data.app_name && !data.app_bundle_id_v2) {
          newErrors[`platforms.${platform}.app_bundle_id_v2`] = "Bundle ID V2 is required when App Name is provided";
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setExistingProjectAppId(null);

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;

      // Step 0: upload icon file if provided
      let iconUrl = null;
      if (iconFile && isUploadingFile) {
        const formData = new FormData();
        formData.append("file", iconFile);
        const uploadResponse = await fetch(`${base_url}/api/game-list/projects/icon-upload`, {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
          },
          body: formData,
        });
        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json();
          iconUrl = uploadData.file_url;
        }
      }

      // Step 1: Create Project
      const projectData = {
        app_project_id: formData.app_project_id,
        app_property_id: formData.app_property_id,
        description: formData.description || "",
        icon_url: iconUrl || formData.icon_url || "https://img.icons8.com/?size=100&id=63788&format=png&color=000000",
        excluded_events: formData.excluded_events || [],
      };

      console.log("Submitting project data:", projectData);
      const projectResponse = await fetch(`${base_url}/api/game-list/projects/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(projectData),
      });

      let createdProject = null;
      if (!projectResponse.ok) {
        const errorData = await projectResponse.json();
        console.log("API Error Data:", errorData);
        const projectAlreadyExists = errorData.app_project_id && errorData.app_project_id.some((msg) => msg.includes("already exists"));
        if (projectAlreadyExists) {
          // Only set existingProjectAppId and return; do not set a generic error message here.
          setExistingProjectAppId(formData.app_project_id);
          setLoading(false); // Ensure loading is reset if project exists
          return; // Exit early if project already exists
        } else {
          throw new Error(`Failed to create project: ${JSON.stringify(errorData)}`);
        }
      } else {
        createdProject = await projectResponse.json();
        setCreatedProjectId(createdProject.id);
        setCreatedProject(createdProject);
        setProgress(33);
        setProgressMessage("Project created successfully! Creating platform configurations...");
        setCompletedSteps((prev) => [...prev, 1]); // Mark Step 1 as completed

        // Step 2: Create Platform Configurations (if any)
        const platformsToCreate = Object.entries(localInputValues).filter(([platform, data]) => {
          const hasData = data && Object.values(data).some((value) => value);
          const isConfigured = existingPlatforms.some((p) => p.platform === platform);
          return hasData && !isConfigured;
        });

        if (platformsToCreate.length > 0) {
          for (const [platform, platformData] of platformsToCreate) {
            const platformSubmitData = {
              project: createdProject.id,
              platform: platform,
              app_name: platformData.app_name,
              app_id: platformData.app_id,
              app_bundle_id: platformData.app_bundle_id,
              app_bundle_id_v2: platformData.app_bundle_id_v2,
              firebase_app_id: platformData.firebase_app_id || null,
              app_network_ids: platformData.app_network_ids || null,
            };

            const platformResponse = await fetch(`${base_url}/api/game-list/project-platforms/`, {
              method: "POST",
              headers: {
                Authorization: `Token ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify(platformSubmitData),
            });

            if (!platformResponse.ok) {
              throw new Error(`Failed to create ${platform} platform configuration`);
            }
          }
        }
        setProgress(66);
        setProgressMessage("Platform configurations created! Creating DAG configurations...");
        setCompletedSteps((prev) => [...prev, 2]); // Mark Step 2 as completed

        // Step 3: Create DAG Configurations (if any)
        if (Object.keys(dagConfigData).length > 0) {
          const dagPromises = Object.entries(dagConfigData).map(([dagTypeId, config]) => {
            return fetch(`${base_url}/api/dag-configs/`, {
              method: "POST",
              headers: {
                Authorization: `Token ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                project_id: createdProject.id,
                dag_type_id: Number(dagTypeId),
                config: config || "{}",
              }),
            });
          });

          await Promise.all(dagPromises);
        }

        setProgress(100);
        setProgressMessage("All configurations created successfully!");
        showSuccessMessage("Project and configurations created successfully!");
        setCompletedSteps((prev) => [...prev, 3]); // Mark Step 3 as completed
        setProjectCreationComplete(true);

        // Show DAG trigger confirmation dialog
        setShowDagConfirmation(true);
      }
    } catch (error) {
      setError(error.message);
      setProgress(0);
      setProgressMessage("");
    } finally {
      setLoading(false);
    }
  };

  const showSuccessMessage = (message) => {
    toast.current.show({
      severity: "success",
      summary: "Success",
      detail: message,
      life: 3000,
    });
  };

  const handleDagTriggerConfirm = async () => {
    try {
      setLoading(true);

      const result = await triggerDag('dim_app_info_pipeline');

      if (result.success) {
        toast.current.show({
          severity: 'success',
          summary: 'DAG Triggered Successfully',
          detail: `The dim_app_info_pipeline DAG has been triggered successfully. Run ID: ${result.run_id || 'N/A'}`,
          life: 5000
        });
      } else {
        toast.current.show({
          severity: 'error',
          summary: 'DAG Trigger Failed',
          detail: `Failed to trigger dim_app_info_pipeline DAG: ${result.error || 'Unknown error'}`,
          life: 5000
        });
      }
    } catch (error) {
      toast.current.show({
        severity: 'error',
        summary: 'DAG Trigger Error',
        detail: `Error triggering dim_app_info_pipeline DAG: ${error.message}`,
        life: 5000
      });
    } finally {
      setLoading(false);
      setShowDagConfirmation(false);

      // Call onSuccess callback with created project data
      if (onSuccess && createdProject) {
        onSuccess(createdProject);
      }

      // Close the form after DAG trigger attempt
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  };

  const handleDagTriggerCancel = () => {
    setShowDagConfirmation(false);

    // Call onSuccess callback with created project data even if DAG is skipped
    if (onSuccess && createdProject) {
      onSuccess(createdProject);
    }

    // Close the form if user cancels
    setTimeout(() => {
      onClose();
    }, 500);
  };

  const fetchProjectIdByAppId = async (appProjectId) => {
    const token = localStorage.getItem("userToken");
    const base_url = window.env.API_URL;
    try {
      const response = await fetch(`${base_url}/api/game-list/projects/?app_project_id=${appProjectId}`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();

        // Handle both array and single object responses
        if (Array.isArray(data)) {
          const project = data.find(p => p.app_project_id === appProjectId);
          if (project) {
            return project.id;
          }
        } else if (data && data.id) {
          return data.id;
        }
      } else {
        console.error("Failed to fetch project ID by app ID, status:", response.status);
      }
    } catch (error) {
      console.error("Error fetching project ID by app ID:", error);
    }
    return null;
  };

  // Add useEffect for fetching DAG types
  useEffect(() => {
    fetchDagTypes();
  }, []);

  const fetchDagTypes = async () => {
    try {
      setDagLoading(true);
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
        showSuccessMessage("Failed to fetch DAG types", "error");
      }
    } catch (error) {
      console.error("Error fetching DAG types:", error);
      showSuccessMessage("Error fetching DAG types", "error");
    } finally {
      setDagLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1: return (
        <>
          <div className="col-span-2">
            <div className="mb-2">
              <h3 className="text-base font-semibold mb-2 text-gray-700 dark:text-gray-300">Project Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">                  <div className="p-field">
                <label htmlFor="app_project_id" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <i className="pi pi-id-card mr-1 text-indigo-500"></i>
                  Project ID <span className="text-red-500">*</span>
                </label>
                <InputText
                  id="app_project_id"
                  name="app_project_id"
                  value={formData.app_project_id}
                  onChange={handleChange}
                  placeholder="Enter unique project identifier"
                  className={`w-full ${errors.app_project_id ? 'p-invalid' : ''}`}
                  autoComplete="on"
                />
                {errors.app_project_id && (
                  <small className="p-error">{errors.app_project_id}</small>
                )}
              </div>                  <div className="p-field">
                  <label htmlFor="app_property_id" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <i className="pi pi-key mr-1 text-indigo-500"></i>
                    Property ID <span className="text-red-500">*</span>
                  </label>
                  <InputText
                    id="app_property_id"
                    name="app_property_id"
                    value={formData.app_property_id}
                    onChange={handleChange}
                    placeholder="Enter GA4 property ID"
                    className={`w-full ${errors.app_property_id ? 'p-invalid' : ''}`}
                    autoComplete="on"
                  />
                  {errors.app_property_id && (
                    <small className="p-error">{errors.app_property_id}</small>
                  )}
                </div>
                {/* --- Radio Button Field to Choose Input Type --- */}
                <div className="p-field mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Icon Source</label>
                  <div className="flex items-center space-x-4 px-2">
                    <div className="flex items-center">
                      <input
                        id="source_url"
                        name="icon_source"
                        type="radio"
                        checked={!isUploadingFile}
                        onChange={() => {
                          setIsUploadingFile(false);
                        }}
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <label htmlFor="source_url" className="ml-2 block text-sm text-gray-900">
                        Icon URL
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        id="source_upload"
                        name="icon_source"
                        type="radio"
                        checked={isUploadingFile}
                        onChange={() => {
                          setIsUploadingFile(true);
                        }}
                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <label htmlFor="source_upload" className="ml-2 block text-sm text-gray-900">
                        Upload Icon
                      </label>
                    </div>
                  </div>
                </div>

                {/* --- Conditionally Rendered Input Fields --- */}
                {isUploadingFile ? (
                  // ## Icon File Upload Field ##
                  <div className="p-field">
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                      <i className="pi pi-image mr-1 text-indigo-500"></i>
                      Icon File
                    </label>
                    <div className="flex items-center space-x-3 mt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current.click()}
                        className="w-[120px] px-4 py-2 bg-white text-sm font-medium text-gray-700 border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                      >
                        Choose File
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={e => setIconFile(e.target.files[0])}
                        className="hidden" // The actual input is hidden
                        accept="image/*" // Optional: restrict to image files
                      />
                      <span className="text-sm text-gray-500">
                        {iconFile ? iconFile.name : 'No file selected.'}
                      </span>
                    </div>
                  </div>
                ) : (
                  // ## Icon URL Field (Unchanged from your snippet) ##
                  <div className="p-field">
                    <label htmlFor="icon_url" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                      <i className="pi pi-image mr-1 text-indigo-500"></i>
                      Icon URL
                    </label>
                    <InputText
                      id="icon_url"
                      name="icon_url"
                      value={formData.icon_url}
                      onChange={handleChange}
                      placeholder="Enter URL to your application icon (optional)"
                      className="w-full"
                      autoComplete="on"
                    />
                  </div>
                )}
                <div className="p-field">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <i className="pi pi-file-edit mr-1 text-indigo-500"></i>
                    Description
                  </label>
                  <InputTextarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter project description"
                    rows={2}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Excluded Events Section */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <i className="pi pi-bolt mr-1 text-red-500"></i>
                  Excluded Events
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex gap-2 mb-3">
                    <InputText
                      value={excludedEventInput}
                      onChange={(e) => setExcludedEventInput(e.target.value)}
                      onKeyPress={handleExcludedEventKeyPress}
                      placeholder="Enter event name to exclude"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      label="Add"
                      icon="pi pi-plus"
                      onClick={() => addExcludedEvent(excludedEventInput)}
                      disabled={!excludedEventInput.trim() || formData.excluded_events.includes(excludedEventInput.trim())}
                      className="p-button-sm"
                    />
                  </div>

                  {formData.excluded_events.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {formData.excluded_events.slice(0, 10).map((event, index) => (
                          <Badge
                            key={index}
                            value={
                              <div className="flex items-center gap-1">
                                <span>{event}</span>
                                <button
                                  type="button"
                                  onClick={() => removeExcludedEvent(event)}
                                  className="ml-1 text-white hover:text-red-200 focus:outline-none"
                                  title="Remove event"
                                >
                                  <i className="pi pi-times text-xs"></i>
                                </button>
                              </div>
                            }
                            severity="warning"
                            className="text-sm"
                          />
                        ))}
                        {formData.excluded_events.length > 10 && (
                          <Badge
                            value={`+${formData.excluded_events.length - 10} more`}
                            severity="info"
                            className="text-sm"
                          />
                        )}
                      </div>
                      <small className="text-gray-500 block">
                        {formData.excluded_events.length} event{formData.excluded_events.length !== 1 ? 's' : ''} excluded from automated data pipelines
                      </small>
                    </div>
                  )}

                  {formData.excluded_events.length === 0 && (
                    <p className="text-gray-500 text-sm italic">No events excluded. All events will be included in automated data pipelines.</p>
                  )}
                </div>
              </div>
            </div>
          </div >
        </>
      );
      case 2:
        return (
          <div className="col-span-2">
            <div>
              <h3 className="text-base font-semibold mb-2 text-gray-700 dark:text-gray-300">Platform Configuration</h3>
              <p className="text-sm text-gray-500 mb-4">
                Configure platform settings for your project. This step is
                <span className="font-bold"> optional</span> and can be done later.
              </p>
              <div className="space-y-3">
                <PlatformRow
                  platform="ANDROID"
                  expandedPlatform={expandedPlatform}
                  setExpandedPlatform={setExpandedPlatform}
                  platformData={localInputValues.ANDROID || formData.platforms.ANDROID}
                  isPlatformConfigured={existingPlatforms.some((p) => p.platform === "ANDROID")}
                  errors={errors}
                  handleChange={handleChange}
                  appProjectId={formData.app_project_id} // Pass appProjectId
                />
                <PlatformRow
                  platform="IOS"
                  expandedPlatform={expandedPlatform}
                  setExpandedPlatform={setExpandedPlatform}
                  platformData={localInputValues.IOS || formData.platforms.IOS}
                  isPlatformConfigured={existingPlatforms.some((p) => p.platform === "IOS")}
                  errors={errors}
                  handleChange={handleChange}
                  appProjectId={formData.app_project_id} // Pass appProjectId
                />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="col-span-2">
            <div className="mb-2">
              <h3 className="text-base font-semibold mb-2 text-gray-700 dark:text-gray-300">DAG Configuration</h3>
              <p className="text-sm text-gray-500 mb-4">
                Configure DAG settings for your project. This step is
                <span className="font-bold">optional</span> and can be done later.
              </p>

              <div className="space-y-4">
                {dagTypes.length > 0 ? (
                  dagTypes.map((dagType) => (
                    <DagTypeRow
                      key={dagType.id}
                      dagType={dagType}
                      dagConfigData={dagConfigData}
                      expandedDagType={expandedDagType}
                      setExpandedDagType={handleDagTypeExpand}
                      handleChange={handleDagTypeChange}
                    />
                  ))
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No DAG types available.</p>
                )}
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const handleDagTypeChange = useCallback((dagTypeId, newConfigValue) => {
    setDagConfigData((prev) => ({
      ...prev,
      [dagTypeId]: newConfigValue,
    }));
  }, []);

  const handleDagTypeExpand = useCallback(
    (dagTypeId) => {
      setExpandedDagType(expandedDagType === dagTypeId ? null : dagTypeId);
    },
    [expandedDagType]
  );

  // Revert StepIndicator to use completedSteps
  const StepIndicator = ({ currentStep, steps, onStepClick, completedSteps }) => {
    return (
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isCompleted = completedSteps.includes(stepNumber); // Use completedSteps
            const isCurrentStep = currentStep === stepNumber;

            return (
              <React.Fragment key={step.id}>
                <div
                  className="flex flex-col items-center cursor-pointer"
                  onClick={() => onStepClick(stepNumber)}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200 ${isCompleted
                      ? "bg-green-600 text-white"
                      : isCurrentStep
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-200 text-gray-600"
                      } hover:bg-opacity-80`}
                  >
                    {isCompleted ? (
                      <i className="pi pi-check text-sm"></i>
                    ) : (
                      <span className="text-sm font-medium">{stepNumber}</span>
                    )}
                  </div>
                  <span
                    className={`mt-2 text-sm font-medium text-gray-600 hover:text-gray-900`}
                  >
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className="flex-1 h-1 mx-4">
                    <div
                      className={`h-full ${isCompleted ? "bg-green-600" : currentStep > stepNumber ? "bg-indigo-600" : "bg-gray-200"
                        }`}
                    ></div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  };
  return (
    <>
      <Toast ref={toast} position="top-right" className="z-[9999]" />

      <Dialog
        header="Create New Project"
        visible={visible}
        onHide={() => {
          // Prevent closing if DAG confirmation is shown
          if (showDagConfirmation) {
            return;
          }
          onClose();
        }}
        style={{ width: '90vw', maxWidth: '800px' }}
        maximizable
        modal
        footer={
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center space-x-2">
              {currentStep > 1 && (
                <Button
                  label="Previous"
                  icon="pi pi-chevron-left"
                  onClick={handlePreviousStep}
                  disabled={loading || showDagConfirmation}
                  outlined
                />
              )}
            </div>
            <div className="flex items-center space-x-2">
              {currentStep < 3 && (
                <Button
                  label="Next Step"
                  icon="pi pi-chevron-right"
                  iconPos="right"
                  onClick={handleNextStep}
                  disabled={loading || showDagConfirmation}
                  outlined
                />
              )}
              <Button
                label={loading ? "Creating..." : projectCreationComplete ? "Project Created" : "Create Project"}
                icon={loading ? "pi pi-spin pi-spinner" : projectCreationComplete ? "pi pi-check" : "pi pi-check"}
                onClick={handleSubmit}
                disabled={loading || showDagConfirmation || projectCreationComplete}
              />
            </div>
          </div>
        }
      >
        {existingProjectAppId && !loading && (
          <div className="text-center mb-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
            <div className="flex items-center justify-center mb-2">
              <i className="pi pi-exclamation-triangle text-amber-500 mr-2"></i>
              <span className="text-amber-800 font-medium">
                A project with ID <strong>{formData.app_project_id}</strong> already exists.
              </span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-sm text-amber-700">
              <span>👉</span>
              <Button
                label="Go to Project"
                link
                className="p-0 text-indigo-600 hover:text-indigo-800 font-medium"
                onClick={async () => {
                  const projectId = await fetchProjectIdByAppId(existingProjectAppId);
                  console.log("Project ID from fetchProjectIdByAppId:", projectId);
                  if (projectId) {
                    navigate(`/projects/${projectId}`);
                  } else {
                    setError("Could not retrieve project details.");
                  }
                }}
              />
              <span>or choose a different ID.</span>
            </div>
          </div>
        )}

        <StepIndicator
          currentStep={currentStep}
          steps={steps}
          onStepClick={handleStepClick}
          completedSteps={completedSteps}
        />

        {loading && (
          <div className="mb-4">
            <ProgressBar value={progress} showValue={false} className="h-2" />
            <p className="text-sm text-gray-600 mt-1 text-center">{progressMessage}</p>
          </div>
        )}

        {/* Inline DAG Confirmation Message */}
        {showDagConfirmation && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center mb-3">
              <i className="pi pi-info-circle text-blue-500 text-lg mr-2"></i>
              <h4 className="text-md font-semibold text-blue-900">Trigger Data Pipeline?</h4>
            </div>
            <p className="text-blue-800 mb-4">
              Would you like to trigger the <strong>dim_app_info_pipeline</strong> DAG to process the new project data?
            </p>
            <div className="flex justify-end space-x-4">
              <Button
                label="No, Skip"
                icon="pi pi-times"
                onClick={handleDagTriggerCancel}
                outlined
                disabled={loading || dagLoading}
                className="p-button-outlined p-button-sm mr-2"
              />
              <Button
                label={loading || dagLoading ? "Triggering..." : "Yes, Trigger"}
                icon={loading || dagLoading ? "pi pi-spin pi-spinner" : "pi pi-play"}
                onClick={handleDagTriggerConfirm}
                disabled={loading || dagLoading}
                className="p-button-primary p-button-sm"
              />
            </div>
          </div>
        )}

        <div className="max-h-[60vh] overflow-y-auto">
          {!showDagConfirmation && renderStepContent()}
        </div>
      </Dialog>
    </>
  );
};

ProjectCreateForm.propTypes = {
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  visible: PropTypes.bool,
  existingPlatforms: PropTypes.arrayOf(
    PropTypes.shape({
      platform: PropTypes.string.isRequired,
      app_name: PropTypes.string.isRequired,
      app_id: PropTypes.string.isRequired,
      app_bundle_id: PropTypes.string.isRequired,
      firebase_app_id: PropTypes.string.isRequired,
    })
  ),
};

// New DagTypeRow component
const DagTypeRow = memo(({ dagType, dagConfigData, expandedDagType, setExpandedDagType, handleChange }) => {
  const isExpanded = expandedDagType === dagType.id;

  return (
    <div
      className={`border rounded-lg overflow-hidden transition-all duration-300 ${isExpanded ? "border-gray-200" : "border-gray-200 hover:border-gray-300"
        }`}
    >
      <div
        className="flex items-center justify-between p-2 bg-white cursor-pointer dark:bg-gray-700 dark:text-gray-200"
        onClick={() => setExpandedDagType(dagType.id)}
      >
        <div className="flex items-center space-x-2">
          <span className="font-medium text-gray-900 dark:text-gray-100">{dagType.name}</span>
        </div>
        <div className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200">
          <svg
            className={`w-4 h-4 text-gray-500 transform transition-transform duration-200 ${isExpanded ? "rotate-180" : ""
              }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>      {isExpanded && (
        <div className="p-3 border-t border-gray-200 bg-white dark:bg-gray-800">
          <JsonBlock
            label="Configuration"
            value={dagConfigData[dagType.id] || "{}"}
            onChange={(newValue) => handleChange(dagType.id, newValue)}
            placeholder="Enter DAG configuration in JSON format"
            rows={10}
          />
        </div>
      )}
    </div>
  );
});

DagTypeRow.propTypes = {
  dagType: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
  }).isRequired,
  dagConfigData: PropTypes.object.isRequired,
  expandedDagType: PropTypes.number,
  setExpandedDagType: PropTypes.func.isRequired,
  handleChange: PropTypes.func.isRequired,
};

export default ProjectCreateForm;
