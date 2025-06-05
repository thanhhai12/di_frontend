import React, { useState, useEffect, memo } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import Form from "../../Common/Form";
import FormField from "../../Common/FormField";
import { ProgressBar } from 'primereact/progressbar';

const PlatformRow = memo(
  ({ platform, expandedPlatform, setExpandedPlatform, platformData, isPlatformConfigured, errors, handleChange }) => {
    const isExpanded = expandedPlatform === platform;

    return (
      <div
        className={`border rounded-lg overflow-hidden transition-all duration-300 ${
          isExpanded ? "border-gray-200" : "border-gray-200 hover:border-gray-300"
        }`}
      >
        <div className="flex items-center justify-between p-2 bg-white">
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
          <button
            type="button"
            onClick={() => setExpandedPlatform(isExpanded ? null : platform)}
            className="p-1.5 rounded-full hover:bg-gray-100 transition-colors duration-200"
          >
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
          </button>
        </div>

        {isExpanded && (
          <div className="p-3 border-t border-gray-200 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-2">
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
              />

              <FormField
                label="Firebase App ID"
                name={`platforms.${platform}.firebase_app_id`}
                value={platformData.firebase_app_id || ""}
                onChange={handleChange}
                disabled={isPlatformConfigured}
                placeholder="Enter Firebase application ID"
                icon="pi pi-fire"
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
              />

              <FormField
                label="Network IDs"
                name={`platforms.${platform}.app_network_ids`}
                value={platformData.app_network_ids || ""}
                onChange={handleChange}
                disabled={isPlatformConfigured}
                placeholder="Enter network IDs (e.g. {'network1': 'id1', 'network2': 'id2'})"
                description="Optional. Enter as JSON object."
                icon="pi pi-globe"
              />

              <FormField
                label="Adjust App Token"
                name={`platforms.${platform}.adjust_app_token`}
                value={platformData.adjust_app_token || ""}
                onChange={handleChange}
                disabled={isPlatformConfigured}
                placeholder="Enter Adjust application token"
                icon="pi pi-key"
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
    adjust_app_token: PropTypes.string,
  }).isRequired,
  isPlatformConfigured: PropTypes.bool.isRequired,
  errors: PropTypes.object.isRequired,
  handleChange: PropTypes.func.isRequired,
};

const ProjectCreate = ({ onClose, existingPlatforms = [] }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedPlatform, setExpandedPlatform] = useState(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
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
        adjust_app_token: "",
      },
      IOS: {
        app_name: "",
        app_id: "",
        app_bundle_id: "",
        app_bundle_id_v2: "",
        app_network_ids: "",
        firebase_app_id: "",
        adjust_app_token: "",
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
          adjust_app_token: platform.adjust_app_token,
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

  const validateForm = () => {
    const newErrors = {};

    // Validate project fields
    if (!formData.app_project_id) {
      newErrors.app_project_id = "Project ID is required";
    }
    if (!formData.app_property_id) {
      newErrors.app_property_id = "Property ID is required";
    }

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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);
    setProgress(0);
    setProgressMessage('Creating project...');

    try {
      const token = localStorage.getItem("userToken");
      if (!token) {
        navigate("/login");
        return;
      }

      const base_url = window.env.API_URL;

      // Step 1: Create Project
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

      // Update progress after project creation
      setProgress(50);
      setProgressMessage('Project created successfully. Creating platform configurations...');

      // Step 2: Create Platform Configurations
      const platformsToCreate = Object.entries(localInputValues).filter(([platform, data]) => {
        const hasData = data && Object.values(data).some((value) => value);
        const isConfigured = existingPlatforms.some((p) => p.platform === platform);
        return hasData && !isConfigured;
      });

      if (platformsToCreate.length > 0) {
        // Create platforms sequentially
        for (const [platform, platformData] of platformsToCreate) {
          const platformSubmitData = {
            project: createdProject.id,
            platform: platform,
            app_name: platformData.app_name,
            app_id: platformData.app_id,
            app_bundle_id: platformData.app_bundle_id,
            app_bundle_id_v2: platformData.app_bundle_id_v2,
            firebase_app_id: platformData.firebase_app_id || null,
            adjust_app_token: platformData.adjust_app_token || null,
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

      // Update progress to 100% after all operations complete
      setProgress(100);
      setProgressMessage('Project and platform configurations created successfully!');

      // Navigate after a short delay to show completion
      setTimeout(() => {
        navigate(`/projects/${createdProject.id}`);
      }, 1000);

    } catch (error) {
      setError(error.message);
      setProgress(0);
      setProgressMessage('');
    } finally {
      setLoading(false);
    }
  };

  const handlePlatformExpand = (platform) => {
    setExpandedPlatform(expandedPlatform === platform ? null : platform);
  };

  return (
    <Form
      title="Create New Project"
      onSubmit={handleSubmit}
      onClose={onClose}
      loading={loading}
      error={error}
      submitLabel="Create Project"
      className="max-w-3xl mx-auto p-2 bg-white rounded-lg shadow-md dark:bg-gray-800"
    >
      {loading && (
        <div className="col-span-2 mb-4">
          <ProgressBar 
            value={progress} 
            showValue={false}
            className="h-2"
          />
          <p className="text-sm text-gray-600 mt-1 text-center">{progressMessage}</p>
        </div>
      )}

      {/* Project Information Section */}
      <div className="col-span-2">
        <div className="mb-2">
          <h3 className="text-base font-semibold mb-2 text-gray-700 dark:text-gray-300">Project Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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

      {/* Platform Configuration Section */}
      <div className="col-span-2">
        <div>
          <h3 className="text-base font-semibold mb-2 text-gray-700 dark:text-gray-300">Platform Configuration</h3>
          <div className="space-y-3">
            <PlatformRow
              platform="ANDROID"
              expandedPlatform={expandedPlatform}
              setExpandedPlatform={handlePlatformExpand}
              platformData={localInputValues.ANDROID || formData.platforms.ANDROID}
              isPlatformConfigured={existingPlatforms.some((p) => p.platform === "ANDROID")}
              errors={errors}
              handleChange={handleChange}
            />
            <PlatformRow
              platform="IOS"
              expandedPlatform={expandedPlatform}
              setExpandedPlatform={handlePlatformExpand}
              platformData={localInputValues.IOS || formData.platforms.IOS}
              isPlatformConfigured={existingPlatforms.some((p) => p.platform === "IOS")}
              errors={errors}
              handleChange={handleChange}
            />
          </div>
        </div>
      </div>
    </Form>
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
      adjust_app_token: PropTypes.string,
    })
  ),
};

export default ProjectCreate;
