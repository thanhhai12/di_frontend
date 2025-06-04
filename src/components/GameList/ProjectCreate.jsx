import React, { useState, useEffect, memo } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";

const PlatformRow = memo(
  ({ platform, expandedPlatform, setExpandedPlatform, platformData, isPlatformConfigured, errors, handleChange }) => {
    const isExpanded = expandedPlatform === platform;

    return (
      <div
        className={`border rounded-lg overflow-hidden transition-all duration-200 ${
          isExpanded ? "border-indigo-200 bg-indigo-50" : "border-gray-200"
        }`}
      >
        <button
          type="button"
          onClick={() => setExpandedPlatform(isExpanded ? null : platform)}
          className={`w-full px-4 py-3 flex items-center justify-between ${
            isExpanded ? "bg-indigo-100" : "bg-white hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center space-x-3">
            {platform === "ANDROID" ? (
              <svg
                className="w-5 h-5 text-blue-600"
                xmlns="http://www.w3.org/2000/svg"
                x="0px"
                y="0px"
                width="100"
                height="100"
                viewBox="0 0 48 48"
              >
                <path
                  fill="#7cb342"
                  d="M12 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM40 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM22 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40zM30 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40z"
                ></path>
                <path
                  fill="#7cb342"
                  d="M14 18v15c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V18H14zM24 8c-6 0-9.7 3.6-10 8h20C33.7 11.6 30 8 24 8zM20 13.6c-.6 0-1-.4-1-1 0-.6.4-1 1-1s1 .4 1 1C21 13.1 20.6 13.6 20 13.6zM28 13.6c-.6 0-1-.4-1-1 0-.6.4-1 1-1s1 .4 1 1C29 13.1 28.6 13.6 28 13.6z"
                ></path>
                <path
                  fill="#7cb342"
                  d="M28.3 10.5c-.2 0-.4-.1-.6-.2-.5-.3-.6-.9-.3-1.4l1.7-2.5c.3-.5.9-.6 1.4-.3.5.3.6.9.3 1.4l-1.7 2.5C29 10.3 28.7 10.5 28.3 10.5zM19.3 10.1c-.3 0-.7-.2-.8-.5l-1.3-2.1c-.3-.5-.2-1.1.3-1.4.5-.3 1.1-.2 1.4.3l1.3 2.1c.3.5.2 1.1-.3 1.4C19.7 10 19.5 10.1 19.3 10.1z"
                ></path>
              </svg>
            ) : (
              <svg
                className="w-5 h-5 text-blue-600"
                xmlns="http://www.w3.org/2000/svg"
                x="0px"
                y="0px"
                width="100"
                height="100"
                viewBox="0 0 48 48"
              >
                <path
                  fill="#42A5F5"
                  d="M40.084,32.613c-0.848,1.835-1.254,2.655-2.342,4.274c-1.521,2.264-3.67,5.089-6.326,5.109c-2.361,0.018-2.971-1.507-6.176-1.482c-3.204,0.016-3.872,1.51-6.237,1.484c-2.654-0.022-4.688-2.568-6.21-4.826c-4.259-6.34-4.707-13.768-2.076-17.721c1.861-2.803,4.807-4.449,7.572-4.449c2.817,0,4.588,1.514,6.916,1.514c2.262,0,3.638-1.517,6.896-1.517c2.464,0,5.07,1.313,6.931,3.575C32.942,21.836,33.931,30.337,40.084,32.613z"
                ></path>
                <path
                  fill="#42A5F5"
                  d="M30.046,12.072c1.269-1.577,2.232-3.804,1.882-6.072c-2.069,0.138-4.491,1.418-5.905,3.075c-1.282,1.51-2.345,3.752-1.931,5.922C26.351,15.066,28.689,13.764,30.046,12.072z"
                ></path>
                <path
                  fill="#1E88E5"
                  d="M36.736,20.421C28,30.001,20,21.001,9.228,27.842c0.375,3.027,1.53,6.303,3.565,9.331c1.521,2.258,3.556,4.804,6.21,4.826c2.365,0.025,3.033-1.469,6.237-1.484c3.205-0.024,3.814,1.5,6.176,1.482c2.656-0.021,4.805-2.846,6.326-5.109c1.088-1.619,1.494-2.439,2.342-4.274C34.878,30.688,33.389,24.314,36.736,20.421z"
                ></path>
              </svg>
            )}
            <span className="font-medium text-gray-900">{platform}</span>
            {isPlatformConfigured && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Configured
              </span>
            )}
          </div>
          <svg
            className={`w-5 h-5 text-gray-500 transform transition-transform duration-200 ${
              isExpanded ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isExpanded && (
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  App Name
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  name={`platforms.${platform}.app_name`}
                  value={platformData.app_name || ""}
                  onChange={handleChange}
                  required
                  disabled={isPlatformConfigured}
                  placeholder="Enter application display name"
                  className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                    errors[`platforms.${platform}.app_name`] ? "border-red-300" : "border-gray-300"
                  } ${isPlatformConfigured ? "bg-gray-50 cursor-not-allowed" : ""}`}
                />
                {errors[`platforms.${platform}.app_name`] && (
                  <p className="mt-1 text-sm text-red-600">{errors[`platforms.${platform}.app_name`]}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  App ID
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  name={`platforms.${platform}.app_id`}
                  value={platformData.app_id || ""}
                  onChange={handleChange}
                  required
                  disabled={isPlatformConfigured}
                  placeholder="Enter custom application ID"
                  className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                    errors[`platforms.${platform}.app_id`] ? "border-red-300" : "border-gray-300"
                  } ${isPlatformConfigured ? "bg-gray-50 cursor-not-allowed" : ""}`}
                />
                {errors[`platforms.${platform}.app_id`] && (
                  <p className="mt-1 text-sm text-red-600">{errors[`platforms.${platform}.app_id`]}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Bundle ID
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  name={`platforms.${platform}.app_bundle_id`}
                  value={platformData.app_bundle_id || ""}
                  onChange={handleChange}
                  required
                  disabled={isPlatformConfigured}
                  placeholder="Enter application bundle ID"
                  className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                    errors[`platforms.${platform}.app_bundle_id`] ? "border-red-300" : "border-gray-300"
                  } ${isPlatformConfigured ? "bg-gray-50 cursor-not-allowed" : ""}`}
                />
                {errors[`platforms.${platform}.app_bundle_id`] && (
                  <p className="mt-1 text-sm text-red-600">{errors[`platforms.${platform}.app_bundle_id`]}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Firebase App ID</label>
                <input
                  type="text"
                  name={`platforms.${platform}.firebase_app_id`}
                  value={platformData.firebase_app_id || ""}
                  onChange={handleChange}
                  disabled={isPlatformConfigured}
                  placeholder="Enter Firebase application ID"
                  className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300 ${
                    isPlatformConfigured ? "bg-gray-50 cursor-not-allowed" : ""
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Bundle ID V2
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  name={`platforms.${platform}.app_bundle_id_v2`}
                  value={platformData.app_bundle_id_v2 || ""}
                  onChange={handleChange}
                  required
                  disabled={isPlatformConfigured}
                  placeholder="Enter application bundle ID V2"
                  className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                    errors[`platforms.${platform}.app_bundle_id_v2`] ? "border-red-300" : "border-gray-300"
                  } ${isPlatformConfigured ? "bg-gray-50 cursor-not-allowed" : ""}`}
                />
                {errors[`platforms.${platform}.app_bundle_id_v2`] && (
                  <p className="mt-1 text-sm text-red-600">{errors[`platforms.${platform}.app_bundle_id_v2`]}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Network IDs</label>
                <input
                  type="text"
                  name={`platforms.${platform}.app_network_ids`}
                  value={platformData.app_network_ids || ""}
                  onChange={handleChange}
                  disabled={isPlatformConfigured}
                  placeholder="Enter network IDs (e.g. {'network1': 'id1', 'network2': 'id2'})"
                  className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300 ${
                    isPlatformConfigured ? "bg-gray-50 cursor-not-allowed" : ""
                  }`}
                />
                <p className="mt-1 text-sm text-gray-500">Optional. Enter as JSON object.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Adjust App Token</label>
                <input
                  type="text"
                  name={`platforms.${platform}.adjust_app_token`}
                  value={platformData.adjust_app_token || ""}
                  onChange={handleChange}
                  disabled={isPlatformConfigured}
                  placeholder="Enter Adjust application token"
                  className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300 ${
                    isPlatformConfigured ? "bg-gray-50 cursor-not-allowed" : ""
                  }`}
                />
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
        description: formData.description,
        icon_url: formData.icon_url,
      };

      const projectResponse = await fetch(`${base_url}/api/game-list/projects/`, {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(projectSubmitData),
      });

      const responseText = await projectResponse.text();

      if (!projectResponse.ok) {
        let errorData;
        try {
          errorData = JSON.parse(responseText);
        } catch (e) {
          throw new Error("Failed to create project: Invalid server response");
        }

        if (errorData.error === "ValidationError" && errorData.message) {
          const validationErrors = {};
          Object.entries(errorData.message).forEach(([field, messages]) => {
            validationErrors[field] = Array.isArray(messages) ? messages[0] : messages;
          });
          setErrors(validationErrors);
          throw new Error("Please correct the errors in the form");
        }

        throw new Error(errorData.detail || errorData.message || "Failed to create project");
      }

      let createdProject;
      try {
        createdProject = JSON.parse(responseText);
      } catch (e) {
        throw new Error("Failed to create project: Invalid server response");
      }

      if (!createdProject || !createdProject.id) {
        throw new Error("Invalid project response: missing project ID");
      }

      // Navigate to project page immediately after project creation
      navigate(`/projects/${createdProject.id}`);

      // Step 2: Create Platform Configuration if platform data exists
      if (expandedPlatform) {
        const platformData = localInputValues[expandedPlatform] || {};
        const isPlatformConfigured = existingPlatforms.some((p) => p.platform === expandedPlatform);

        if (!isPlatformConfigured) {
          const platformSubmitData = {
            project: createdProject.id,
            platform: expandedPlatform,
            app_name: platformData.app_name,
            app_id: platformData.app_id,
            app_bundle_id: platformData.app_bundle_id,
            app_bundle_id_v2: platformData.app_bundle_id_v2,
            firebase_app_id: platformData.firebase_app_id || null,
            adjust_app_token: platformData.adjust_app_token || null,
            app_network_ids: platformData.app_network_ids || {},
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
            // Just log the error for debugging
            console.error("Failed to create platform configuration:", errorData.detail || errorData.message);
          }
        }
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePlatformExpand = (platform) => {
    setExpandedPlatform(expandedPlatform === platform ? null : platform);
  };

  return (
    <div
      className="fixed inset-0 bg-gray-500/50 backdrop-blur-sm flex items-center justify-center p-4 z-40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-project-title"
    >
      <div className="fixed inset-0 bg-gray-500/50 backdrop-blur-sm flex items-center justify-center p-4 z-40">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-bold text-gray-900">Create New Project</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500 focus:outline-none">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">There were errors with your submission</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <ul className="list-disc pl-5 space-y-1">
                        {Object.entries(errors).map(([field, message]) => (
                          <li key={field}>
                            <span className="font-medium">
                              {field.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}:
                            </span>{" "}
                            {message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Project Information Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Project Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Project ID
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="app_project_id"
                      value={formData.app_project_id}
                      onChange={handleChange}
                      required
                      placeholder="Enter unique project identifier"
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                        errors.app_project_id ? "border-red-300" : "border-gray-300"
                      }`}
                    />
                    {errors.app_project_id && <p className="mt-1 text-sm text-red-600">{errors.app_project_id}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Property ID
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      name="app_property_id"
                      value={formData.app_property_id}
                      onChange={handleChange}
                      required
                      placeholder="Enter GA4 property ID"
                      className={`mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                        errors.app_property_id ? "border-red-300" : "border-gray-300"
                      }`}
                    />
                    {errors.app_property_id && <p className="mt-1 text-sm text-red-600">{errors.app_property_id}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Icon URL</label>
                    <input
                      type="url"
                      name="icon_url"
                      value={formData.icon_url}
                      onChange={handleChange}
                      placeholder="Enter URL to your application icon"
                      className="mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Enter project description"
                      className="mt-1 block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300"
                    />
                  </div>
                </div>
              </div>

              {/* Platform Configuration Section */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Platform Configuration</h3>
                <div className="space-y-4">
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

              {/* Form Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Creating...
                    </>
                  ) : (
                    "Create Project"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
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
