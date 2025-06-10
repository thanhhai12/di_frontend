import React, { useState, useEffect, memo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import Form from "../../Common/Form";
import FormField from "../../Common/FormField";
import { ProgressBar } from "primereact/progressbar";
import { Dropdown } from "primereact/dropdown";
import JsonInput from "../../Common/JsonInput";
import { Toast } from "primereact/toast";

// Add custom scrollbar styles
const customScrollbarStyles = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #555;
  }

  /* Add styles for Toast positioning */
  .p-toast {
    z-index: 9999 !important;
  }
  .p-toast-message {
    z-index: 9999 !important;
  }
`;

const StepIndicator = ({ currentStep, steps, completedSteps, onStepClick }) => {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = completedSteps.includes(stepNumber);
          const isCurrentStep = currentStep === stepNumber;
          const isNextStep = stepNumber === currentStep + 1;
          const isCurrentStepCompleted = completedSteps.includes(currentStep);

          // Step is clickable if:
          // 1. It's the first step
          // 2. It's the current step
          // 3. It's a completed step
          // 4. It's the next step and current step is completed
          const isClickable =
            stepNumber === 1 || isCurrentStep || isCompleted || (isNextStep && isCurrentStepCompleted);

          return (
            <React.Fragment key={step.id}>
              <div
                className={`flex flex-col items-center ${isClickable ? "cursor-pointer" : "cursor-not-allowed"}`}
                onClick={() => isClickable && onStepClick(stepNumber)}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200 ${
                    isCompleted
                      ? "bg-green-600 text-white"
                      : isCurrentStep
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-200 text-gray-600"
                  } ${isClickable ? "hover:bg-opacity-80" : ""}`}
                >
                  {isCompleted ? (
                    <i className="pi pi-check text-sm"></i>
                  ) : (
                    <span className="text-sm font-medium">{stepNumber}</span>
                  )}
                </div>
                <span
                  className={`mt-2 text-sm font-medium ${
                    isClickable ? "text-gray-600 hover:text-gray-900" : "text-gray-400"
                  }`}
                >
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 h-1 mx-4">
                  <div
                    className={`h-full ${
                      isCompleted ? "bg-green-600" : currentStep > stepNumber ? "bg-indigo-600" : "bg-gray-200"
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

StepIndicator.propTypes = {
  currentStep: PropTypes.number.isRequired,
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
    })
  ).isRequired,
  completedSteps: PropTypes.arrayOf(PropTypes.number).isRequired,
  onStepClick: PropTypes.func.isRequired,
};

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
        className={`border rounded-lg overflow-hidden transition-all duration-300 ${
          isExpanded ? "border-gray-200" : "border-gray-200 hover:border-gray-300"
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
            )}
            <span className="font-medium text-gray-900">{platform}</span>
            {isPlatformConfigured && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Configured
              </span>
            )}
          </div>
          <div className="p-1.5 rounded-full hover:bg-gray-100 transition-colors duration-200">
            <svg
              className={`w-4 h-4 text-gray-500 transform transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {isExpanded && (
          <div className="p-3 border-t border-gray-200 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              <FormField
                label="App Name"
                name={`platforms.${platform}.app_name`}
                value={platformData.app_name || ""}
                onChange={handleChange}
                required
                disabled={isPlatformConfigured}
                error={errors[`platforms.${platform}.app_name`]}
                placeholder="Enter application display name"
                icon="pi pi-mobile"
                autocomplete="on"
                id={`${platform}-app-name`}
              />

              <FormField
                label="App ID"
                name={`platforms.${platform}.app_id`}
                value={platformData.app_id || ""}
                onChange={handleChange}
                required
                disabled={isPlatformConfigured}
                error={errors[`platforms.${platform}.app_id`]}
                placeholder="Enter custom application ID"
                icon="pi pi-hashtag"
                autocomplete="on"
                id={`${platform}-app-id`}
              />

              <FormField
                label="Bundle ID"
                name={`platforms.${platform}.app_bundle_id`}
                value={platformData.app_bundle_id || ""}
                onChange={handleChange}
                required
                disabled={isPlatformConfigured}
                error={errors[`platforms.${platform}.app_bundle_id`]}
                placeholder="Enter application bundle ID"
                icon="pi pi-box"
                autocomplete="on"
                id={`${platform}-bundle-id`}
              />

              <FormField
                label="Firebase App ID"
                name={`platforms.${platform}.firebase_app_id`}
                value={platformData.firebase_app_id || ""}
                onChange={handleChange}
                disabled={isPlatformConfigured}
                placeholder="Enter Firebase application ID"
                icon="pi pi-fire"
                autocomplete="on"
                id={`${platform}-firebase-id`}
              />

              <FormField
                label="Bundle ID V2"
                name={`platforms.${platform}.app_bundle_id_v2`}
                value={platformData.app_bundle_id_v2 || ""}
                onChange={handleChange}
                required
                disabled={isPlatformConfigured}
                error={errors[`platforms.${platform}.app_bundle_id_v2`]}
                placeholder="Enter application bundle ID V2"
                icon="pi pi-box"
                autocomplete="on"
                id={`${platform}-bundle-id-v2`}
              />

              <FormField
                label="Network IDs"
                name={`platforms.${platform}.app_network_ids`}
                value={platformData.app_network_ids || "{}"}
                onChange={handleChange}
                disabled={isPlatformConfigured}
                placeholder="Enter network IDs (e.g. {'network1': 'id1', 'network2': 'id2'})"
                description="Optional. Enter as JSON object."
                icon="pi pi-globe"
                autocomplete="off"
                id={`${platform}-network-ids`}
              />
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

const ProjectCreate = ({ onClose, existingPlatforms = [] }) => {
  const navigate = useNavigate();
  const toast = React.useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedPlatform, setExpandedPlatform] = useState(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [createdProjectId, setCreatedProjectId] = useState(null);
  const [dagTypes, setDagTypes] = useState([]);
  const [dagConfigData, setDagConfigData] = useState({});
  const [expandedDagType, setExpandedDagType] = useState(null);

  const steps = [
    { id: 1, title: "Project Info", required: true },
    { id: 2, title: "Platform Config", required: false },
    { id: 3, title: "DAG Config", required: false },
  ];

  // Add styles to document head
  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.textContent = customScrollbarStyles;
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

  const validateForm = (step) => {
    const newErrors = {};

    if (step === 1) {
      // Validate project fields
      if (!formData.app_project_id) {
        newErrors.app_project_id = "Project ID is required";
      }
      if (!formData.app_property_id) {
        newErrors.app_property_id = "Property ID is required";
      }
    }

    if (step === 2) {
      // Validate platform fields only for the expanded platform
      if (expandedPlatform) {
        const platformData = localInputValues[expandedPlatform] || {};
        if (!platformData.app_name) {
          newErrors[`platforms.${expandedPlatform}.app_name`] = "App name is required";
        }
        if (!platformData.app_id) {
          newErrors[`platforms.${expandedPlatform}.app_id`] = "App ID is required";
        }
        if (!platformData.app_bundle_id) {
          newErrors[`platforms.${expandedPlatform}.app_bundle_id`] = "Bundle ID is required";
        }
        if (!platformData.app_bundle_id_v2) {
          newErrors[`platforms.${expandedPlatform}.app_bundle_id_v2`] = "Bundle ID V2 is required";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const showSuccessMessage = (message) => {
    toast.current.show({
      severity: "success",
      summary: "Success",
      detail: message,
      life: 3000,
    });
  };

  const handleProjectSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    if (!validateForm(1)) {
      setError("Please correct the errors in Project Information.");
      return;
    }

    setLoading(true);
    setError(null);
    setProgress(0);
    setProgressMessage("Creating project...");

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;
      const projectSubmitData = {
        app_project_id: formData.app_project_id,
        app_property_id: formData.app_property_id,
        description: formData.description || "",
      };

      if (formData.icon_url) {
        projectSubmitData.icon_url = formData.icon_url;
      }

      const projectResponse = await fetch(`${base_url}/api/game-list/projects/`, {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(projectSubmitData),
      });

      if (!projectResponse.ok) {
        const errorData = await projectResponse.json();
        if (errorData.error === "ValidationError" && errorData.message) {
          const validationErrors = {};
          Object.entries(errorData.message).forEach(([field, messages]) => {
            validationErrors[field] = Array.isArray(messages) ? messages[0] : messages;
          });
          setErrors(validationErrors);
          throw new Error(`Validation Error: ${JSON.stringify(errorData.message)}`);
        }
        throw new Error(`Failed to create project: ${JSON.stringify(errorData, null, 2)}`);
      }

      const createdProject = await projectResponse.json();
      if (!createdProject || !createdProject.id) {
        throw new Error("Invalid project response: missing project ID");
      }

      setCreatedProjectId(createdProject.id);
      setProgress(100);
      setProgressMessage("Project created successfully!");
      setCompletedSteps([...completedSteps, 1]);

      // Show success message and wait before moving to next step
      showSuccessMessage("Project created successfully! Moving to platform configuration...");
      setTimeout(() => {
        setCurrentStep(2); // Move to next step after showing notification
      }, 1500);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePlatformSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    if (!createdProjectId) {
      setError("Project must be created before configuring platforms.");
      return;
    }

    if (!validateForm(2)) {
      setError("Please correct the errors in Platform Configuration.");
      return;
    }

    setLoading(true);
    setError(null);
    setProgress(0);
    setProgressMessage("Saving platform configurations...");

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;
      const platformsToCreate = Object.entries(localInputValues).filter(([platform, data]) => {
        const hasData = data && Object.values(data).some((value) => value);
        const isConfigured = existingPlatforms.some((p) => p.platform === platform);
        return hasData && !isConfigured;
      });

      if (platformsToCreate.length > 0) {
        for (const [platform, platformData] of platformsToCreate) {
          const platformSubmitData = {
            project: createdProjectId,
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
            const errorData = await platformResponse.json();
            throw new Error(
              `Failed to create ${platform} platform configuration: ${errorData.detail || errorData.message}`
            );
          }
        }
      }

      setProgress(100);
      setProgressMessage("Platform configurations saved successfully!");
      setCompletedSteps([...completedSteps, 2]);

      // Show success message and wait before moving to next step
      showSuccessMessage("Platform configurations saved successfully! Moving to DAG configuration...");
      setTimeout(() => {
        setCurrentStep(3); // Move to next step after showing notification
      }, 1500);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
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

  const handleDagConfigSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    if (!createdProjectId) {
      setError("Project must be created before configuring DAGs.");
      return;
    }

    setLoading(true);
    setError(null);
    setProgress(0);
    setProgressMessage("Saving DAG configurations...");

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;

      const submitPromises = Object.entries(dagConfigData).map(([dagTypeId, config]) => {
        return fetch(`${base_url}/api/dag-configs/`, {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            project_id: createdProjectId,
            dag_type_id: Number(dagTypeId),
            config: config || "{}",
          }),
        }).then((response) => {
          if (!response.ok) {
            return response.json().then((errorData) => {
              let errorMessage = errorData.detail || `Failed to create DAG configuration for type ${dagTypeId}`;
              if (errorData.error === "ValidationError" && errorData.message) {
                const validationErrors = {};
                Object.entries(errorData.message).forEach(([field, messages]) => {
                  validationErrors[field] = Array.isArray(messages) ? messages[0] : messages;
                });
                throw new Error(`Validation Error for DAG type ${dagTypeId}: ${JSON.stringify(validationErrors)}`);
              }
              throw new Error(errorMessage);
            });
          }
          return response.json();
        });
      });

      await Promise.all(submitPromises);

      setProgress(100);
      setProgressMessage("DAG configurations saved successfully!");
      setCompletedSteps([...completedSteps, 3]);

      // Show success message and wait before closing
      showSuccessMessage("DAG configurations saved successfully!");
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      setError(error.message);
      setProgress(0);
      setProgressMessage("");
    } finally {
      setLoading(false);
    }
  };

  const handleStepClick = (stepNumber) => {
    // Allow navigation to:
    // 1. First step (always)
    // 2. Current step
    // 3. Steps that have been completed
    // 4. Next step if current step is completed
    const isStepCompleted = completedSteps.includes(stepNumber);
    const isNextStep = stepNumber === currentStep + 1;
    const isCurrentStepCompleted = completedSteps.includes(currentStep);

    if (stepNumber === 1 || stepNumber === currentStep || isStepCompleted || (isNextStep && isCurrentStepCompleted)) {
      setCurrentStep(stepNumber);
      setError(null); // Clear errors when navigating
    }
  };

  // Add useEffect for fetching DAG types
  useEffect(() => {
    fetchDagTypes();
  }, []);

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
        showSuccessMessage("Failed to fetch DAG types", "error");
      }
    } catch (error) {
      console.error("Error fetching DAG types:", error);
      showSuccessMessage("Error fetching DAG types", "error");
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <>
            <div className="col-span-2">
              <div className="mb-2">
                <h3 className="text-base font-semibold mb-2 text-gray-700 dark:text-gray-300">Project Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <FormField
                    label="Project ID"
                    name="app_project_id"
                    value={formData.app_project_id}
                    onChange={handleChange}
                    required
                    error={errors.app_project_id}
                    placeholder="Enter unique project identifier"
                    icon="pi pi-folder"
                  />

                  <FormField
                    label="Property ID"
                    name="app_property_id"
                    value={formData.app_property_id}
                    onChange={handleChange}
                    required
                    error={errors.app_property_id}
                    placeholder="Enter GA4 property ID"
                    icon="pi pi-tag"
                  />

                  <FormField
                    label="Icon URL"
                    name="icon_url"
                    type="url"
                    value={formData.icon_url}
                    onChange={handleChange}
                    placeholder="Enter URL to your application icon"
                    icon="pi pi-image"
                  />

                  <FormField
                    label="Description"
                    name="description"
                    type="textarea"
                    value={formData.description}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Enter project description"
                    icon="pi pi-pencil"
                  />
                </div>
              </div>
            </div>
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

  return (
    <>
      <Toast ref={toast} position="top-right" className="z-[9999]" />
      <Form
        title="Create New Project"
        onSubmit={
          currentStep === 1 ? handleProjectSubmit : currentStep === 2 ? handlePlatformSubmit : handleDagConfigSubmit
        }
        onClose={onClose}
        loading={loading}
        error={error}
        submitLabel={""}
        className="max-w-3xl mx-auto bg-white rounded-lg shadow-md dark:bg-gray-800"
        childrenClassName="max-h-[calc(100vh-200px)] overflow-y-auto"
        footer={
          <div className="flex justify-between items-center w-full px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <div className="flex-grow"></div>
            <div className="flex items-center space-x-2">
              <button
                type="submit"
                disabled={
                  loading || (currentStep === 2 && !createdProjectId) || (currentStep === 3 && !createdProjectId)
                }
                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-md text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 ${
                  currentStep === 1
                    ? "bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500"
                    : "bg-green-600 hover:bg-green-700 focus:ring-green-500"
                }`}
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    {currentStep === 1 ? "Creating Project..." : "Saving Configurations..."}
                  </span>
                ) : (
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {currentStep === 1
                      ? "Create Project"
                      : currentStep === 2
                      ? "Save Platform Config"
                      : "Save DAG Config"}
                  </span>
                )}
              </button>
            </div>
          </div>
        }
      >
        <StepIndicator
          currentStep={currentStep}
          steps={steps}
          completedSteps={completedSteps}
          onStepClick={handleStepClick}
        />

        {loading && (
          <div className="col-span-2 mb-4 sticky top-0 bg-white z-10">
            <ProgressBar value={progress} showValue={false} className="h-2" />
            <p className="text-sm text-gray-600 mt-1 text-center">{progressMessage}</p>
          </div>
        )}

        {renderStepContent()}
      </Form>
    </>
  );
};

ProjectCreate.propTypes = {
  onClose: PropTypes.func.isRequired,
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
      className={`border rounded-lg overflow-hidden transition-all duration-300 ${
        isExpanded ? "border-gray-200" : "border-gray-200 hover:border-gray-300"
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
            className={`w-4 h-4 text-gray-500 transform transition-transform duration-200 ${
              isExpanded ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {isExpanded && (
        <div className="p-3 border-t border-gray-200 bg-white dark:bg-gray-800">
          <JsonInput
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

export default ProjectCreate;
